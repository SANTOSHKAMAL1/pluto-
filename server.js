// Build 10 server: login + saved progress + Groq proxy.
//   npm run dev   -> node server.js --dev   (Vite live reload, http://localhost:8097)
//   npm start     -> serves dist/ (run npm run build first)
import express from 'express';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { handleGroq } from './api/groqProxy.js';
import * as users from './api/users.js';
import { tts, initTts } from './api/tts.js';
import * as supa from './api/supa.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
const dev = process.argv.includes('--dev');

// tiny .env loader
const envFile = path.join(dir, '.env');
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

users.initStore(dir);
initTts(process.env.DATA_DIR || path.join(dir, 'data'));
const app = express();
app.use(express.json({ limit: '500kb' }));

// accepts a Supabase session token (Google / email) or a legacy Pluto token (username, demo)
const auth = async (req, res, next) => {
  const token = (req.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const rec = users.byToken(token);
  if (rec) { req.user = rec; req.token = token; return next(); }
  try {
    const su = await supa.userFromToken(token);
    if (su) { req.supa = su; req.token = token; return next(); }
  } catch {}
  res.status(401).json({ error: 'Please log in again' });
};
const send = (res, out) => res.status(out.error ? 400 : 200).json(out);

app.get('/api/health', (req, res) => res.json({ ok: true, ai: !!process.env.GROQ_API_KEY }));
app.post('/api/register', (req, res) => send(res, users.register(req.body.username, req.body.password, req.body.name)));
app.post('/api/login', (req, res) => send(res, users.login(req.body.username, req.body.password)));
app.post('/api/demo', (req, res) => send(res, users.demoLogin()));
app.get('/api/config', (req, res) => res.json({ supabase: supa.config() }));
app.post('/api/logout', auth, (req, res) => { if (req.user) users.logout(req.user, req.token); res.json({ ok: true }); });
app.get('/api/me', auth, async (req, res) => {
  if (req.user) return res.json(users.publicUser(req.user));
  try { res.json(await supa.getProfile(req.supa, req.token)); } catch (e) { res.status(502).json({ error: e.message }); }
});
app.put('/api/me', auth, async (req, res) => {
  if (req.user) return send(res, users.setState(req.user, req.body.state));
  try { send(res, await supa.saveState(req.supa, req.token, req.body.state)); } catch (e) { res.status(502).json({ error: e.message }); }
});
app.get('/api/leaderboard', auth, async (req, res) => {
  const local = users.leaderboard();
  const cloud = await supa.leaderboard(req.supa ? req.token : null).catch(() => []);
  res.json([...local, ...cloud].sort((a, b) => b.xp - a.xp).slice(0, 30));
});

app.post('/api/tts', auth, async (req, res) => {
  try {
    const out = await tts(req.body || {}, process.env);
    if (out.error) return res.status(out.status >= 400 ? out.status : 502).json({ error: out.error });
    res.set({ 'Content-Type': 'audio/wav', 'Cache-Control': 'private, max-age=86400' }).send(out.audio);
  } catch (e) { res.status(502).json({ error: 'Voice failed: ' + e.message }); }
});

app.post('/api/groq', auth, async (req, res) => {
  try {
    const out = await handleGroq(req.body, process.env);
    res.status(out.status).json(out.json);
  } catch (e) {
    res.status(502).json({ error: { message: 'Could not reach Groq: ' + e.message } });
  }
});

app.use('/api', (req, res) => res.status(404).json({ error: 'Unknown API route' }));

if (dev) {
  const { createServer } = await import('vite');
  const vite = await createServer({ root: dir, server: { middlewareMode: true, allowedHosts: true }, appType: 'spa' });
  app.use(vite.middlewares);
} else {
  app.use('/assets', express.static(path.join(dir, 'dist', 'assets'), { immutable: true, maxAge: '1y' }));
  // the service worker and manifest must never be stale, or app updates get stuck
  app.get(['/sw.js', '/manifest.webmanifest'], (req, res, next) => { res.set('Cache-Control', 'no-cache'); next(); });
  app.use(express.static(path.join(dir, 'dist')));
  app.use((req, res) => res.sendFile(path.join(dir, 'dist', 'index.html')));
}

const port = process.env.PORT || 8097;
app.listen(port, '0.0.0.0', () => {
  console.log(`\n  Build 12 running:  http://localhost:${port}\n`);
  if (!process.env.GROQ_API_KEY) console.log('  WARNING: GROQ_API_KEY missing in .env - AI features will fail\n');
});
