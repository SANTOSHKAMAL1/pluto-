// Natural character voices via Groq Orpheus TTS. Audio is cached on disk, so a line is only paid for once.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const URL = 'https://api.groq.com/openai/v1/audio/speech';
const MODEL = 'canopylabs/orpheus-v1-english';
export const VOICES = ['autumn', 'diana', 'hannah', 'austin', 'daniel', 'troy'];
let dir;
export const initTts = base => { dir = path.join(base, 'tts'); if (!existsSync(dir)) mkdirSync(dir, { recursive: true }); };

export async function tts({ text, voice, style }, env) {
  const key = env.GROQ_API_KEY;
  if (!key) return { status: 500, error: 'GROQ_API_KEY missing' };
  const v = VOICES.includes(voice) ? voice : 'troy';
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  const dirn = /^[a-z ]{2,30}$/i.test(style || '') ? `[${style}] ` : '';
  const input = (dirn + clean).slice(0, 200);
  if (!clean) return { status: 400, error: 'empty text' };
  const file = path.join(dir, createHash('sha1').update(v + '|' + input).digest('hex') + '.wav');
  if (existsSync(file)) return { status: 200, audio: fixWav(readFileSync(file)) };
  const r = await fetch(URL, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: MODEL, input, voice: v, response_format: 'wav' }),
    signal: AbortSignal.timeout(30000),
  });
  if (!r.ok) {
    let msg = await r.text();
    try { msg = JSON.parse(msg).error?.message || msg; } catch {}
    return { status: r.status, error: msg.slice(0, 300) };
  }
  const audio = fixWav(Buffer.from(await r.arrayBuffer()));
  try { writeFileSync(file, audio); } catch {}
  return { status: 200, audio };
}

// Groq streams WAV with placeholder sizes (0xFFFFFFFF); write the real sizes so every browser knows the length
function fixWav(buf) {
  if (buf.length < 44 || buf.toString('ascii', 0, 4) !== 'RIFF') return buf;
  buf.writeUInt32LE(buf.length - 8, 4);
  let i = 12;
  while (i + 8 <= buf.length) {
    const id = buf.toString('ascii', i, i + 4);
    if (id === 'data') { buf.writeUInt32LE(buf.length - i - 8, i + 4); break; }
    const size = buf.readUInt32LE(i + 4);
    i += 8 + size + (size % 2);
  }
  return buf;
}
