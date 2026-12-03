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

const auth = (req, res, next) => {
  const token = (req.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const rec = users.byToken(token);
  if (!rec) return res.status(401).json({ error: 'Please log in again' });
  req.user = rec; req.token = token; next();
};
const send = (res, out) => res.status(out.error ? 400 : 200).json(out);

app.get('/api/health', (req, res) => res.json({ ok: true, ai: !!process.env.GROQ_API_KEY }));
app.post('/api/register', (req, res) => send(res, users.register(req.body.username, req.body.password, req.body.name)));
app.post('/api/login', (req, res) => send(res, users.login(req.body.username, req.body.password)));
app.post('/api/demo', (req, res) => send(res, users.demoLogin()));
app.post('/api/logout', auth, (req, res) => { users.logout(req.user, req.token); res.json({ ok: true }); });
app.get('/api/me', auth, (req, res) => res.json(users.publicUser(req.user)));
app.put('/api/me', auth, (req, res) => send(res, users.setState(req.user, req.body.state)));
app.get('/api/leaderboard', auth, (req, res) => res.json(users.leaderboard()));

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
  app.use(express.static(path.join(dir, 'dist')));
  app.use((req, res) => res.sendFile(path.join(dir, 'dist', 'index.html')));
}

const port = process.env.PORT || 8097;
app.listen(port, '0.0.0.0', () => {
  console.log(`\n  Build 12 running:  http://localhost:${port}\n`);
  if (!process.env.GROQ_API_KEY) console.log('  WARNING: GROQ_API_KEY missing in .env - AI features will fail\n');
});
