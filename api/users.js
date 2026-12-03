// Tiny user store: data/users.json. Passwords hashed with scrypt. Tokens are random per login.
import { readFileSync, writeFileSync, existsSync, mkdirSync, renameSync } from 'node:fs';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

let file, db = { users: {} };

export function initStore(dir) {
  const d = process.env.DATA_DIR || path.join(dir, 'data');   // DATA_DIR: point at a persistent disk in the cloud
  if (!existsSync(d)) mkdirSync(d, { recursive: true });
  file = path.join(d, 'users.json');
  if (existsSync(file)) {
    try { db = JSON.parse(readFileSync(file, 'utf8')); } catch { db = { users: {} }; }
  }
}

let timer;
function save() {                       // batch writes, write atomically
  clearTimeout(timer);
  timer = setTimeout(() => {
    const tmp = file + '.tmp';
    writeFileSync(tmp, JSON.stringify(db, null, 1));
    renameSync(tmp, file);
  }, 200);
}

const hash = (pw, salt) => scryptSync(pw, salt, 32).toString('hex');
const clean = u => (u || '').trim().toLowerCase();

export function register(username, password, name) {
  const u = clean(username);
  if (!/^[a-z0-9_.]{3,24}$/.test(u)) return { error: 'Username: 3-24 letters, numbers, _ or .' };
  if (!password || password.length < 4) return { error: 'Password must be at least 4 characters' };
  if (db.users[u]) return { error: 'That username is taken' };
  const salt = randomBytes(16).toString('hex');
  const token = randomBytes(24).toString('hex');
  db.users[u] = { username: u, name: (name || username).trim().slice(0, 40), salt, pw: hash(password, salt), tokens: [token], state: null, created: Date.now() };
  save();
  return { token, user: publicUser(db.users[u]) };
}

export function login(username, password) {
  const rec = db.users[clean(username)];
  if (!rec) return { error: 'Wrong username or password' };
  const a = Buffer.from(hash(password || '', rec.salt), 'hex'), b = Buffer.from(rec.pw, 'hex');
  if (!timingSafeEqual(a, b)) return { error: 'Wrong username or password' };
  const token = randomBytes(24).toString('hex');
  rec.tokens = [...(rec.tokens || []), token].slice(-5);
  save();
  return { token, user: publicUser(rec) };
}

export function byToken(token) {
  if (!token) return null;
  return Object.values(db.users).find(u => u.tokens?.includes(token)) || null;
}

export function logout(rec, token) { rec.tokens = rec.tokens.filter(t => t !== token); save(); }

export function setState(rec, state) {
  const s = JSON.stringify(state || {});
  if (s.length > 400000) return { error: 'State too large' };
  rec.state = JSON.parse(s);
  save();
  return { ok: true };
}

export function publicUser(rec) { return { username: rec.username, name: rec.name, state: rec.state }; }

export function leaderboard() {
  return Object.values(db.users)
    .map(u => ({ name: u.name, username: u.username, xp: u.state?.xp || 0 }))
    .sort((a, b) => b.xp - a.xp).slice(0, 30);
}

// Shared demo account: created on first use with a seeded course. No password needed.
export function demoLogin() {
  let rec = db.users.demo;
  if (!rec) {
    const salt = randomBytes(16).toString('hex');
    const seed = JSON.parse(readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'demo-seed.json'), 'utf8'));
    rec = db.users.demo = { username: 'demo', name: 'Demo Learner', salt, pw: hash(randomBytes(18).toString('hex'), salt), tokens: [], state: seed, created: Date.now() };
  }
  const token = randomBytes(24).toString('hex');
  rec.tokens = [...(rec.tokens || []), token].slice(-50);
  save();
  return { token, user: publicUser(rec) };
}
