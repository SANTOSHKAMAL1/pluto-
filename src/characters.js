import { useEffect as _ue, useState as _us } from 'react';
import { getToken } from './api.js';
// Build 12: the cast. The learner picks ONE good teacher and ONE evil rival.
// Internally the teacher always plays the 'goat' role and the rival the 'fox' role,
// so every screen and prompt keeps working; only names, looks, voices and personalities change.
// To use your own artwork, replace the files in public/mascots/ (same names).

export const CHARACTERS = {
  goat: {
    id: 'goat', side: 'good', name: 'Guru Goat', short: 'Goat', img: '/mascots/goat.png', color: '#4f9a2c',
    tag: 'The gentle explorer-teacher',
    vibe: 'Patient, warm and curious. Explains with tiny everyday stories.',
    persona: 'Guru Goat: a gentle, warm explorer-teacher. Patient, encouraging, simple words, small everyday analogies, celebrates effort.',
    voice: { tts: 'daniel', mood: 'warm', pitch: 1.05, rate: 0.95, prefer: 'male' },
    hello: n => `Hey ${n}! I'm Guru Goat. Small steps, big brain — I'll walk every trail with you.`,
  },
  sheep: {
    id: 'sheep', side: 'good', name: 'Coffee Sheep', short: 'Sheep', img: '/mascots/sheep.png', color: '#2a9d9f',
    tag: 'The chill hype-sheep',
    vibe: 'Laid-back, funny, hypes every win. Teaches with memes and coffee breaks.',
    persona: 'Coffee Sheep: a laid-back, cool hype-sheep in sunglasses who loves coffee. Relaxed, funny, uses light slang, hypes every small win, explains with relatable modern examples and keeps things stress-free.',
    voice: { tts: 'troy', mood: 'casual', pitch: 0.85, rate: 1.0, prefer: 'male' },
    hello: n => `Yo ${n}! Coffee Sheep here. Grab a cup — we're gonna make learning feel easy.`,
  },
  cow: {
    id: 'cow', side: 'good', name: 'Professor Moo', short: 'Moo', img: '/mascots/cow.svg', color: '#c2672e',
    tag: 'The kind, wise professor',
    vibe: 'Motherly and wise. Clear step-by-step notes and lots of praise.',
    persona: 'Professor Moo: a kind, motherly cow professor with round glasses. Clear, structured, step-by-step explanations, lots of praise, occasional gentle cow puns ("udderly brilliant").',
    voice: { tts: 'diana', mood: 'warm', pitch: 1.2, rate: 0.92, prefer: 'female' },
    hello: n => `Hello ${n}, dear! I'm Professor Moo. We'll take it one step at a time — you'll be udderly brilliant.`,
  },
  owl: {
    id: 'owl', side: 'good', name: 'Sage Hoot', short: 'Hoot', img: '/mascots/owl.svg', color: '#8a5a33',
    tag: 'The midnight scholar', unlockDay: 3,
    vibe: 'Deep thinker. Gives the "why" behind everything, loves clever tricks.',
    persona: 'Sage Hoot: a wise, calm owl scholar in a graduation cap. Explains the deeper "why", shares memory tricks and mnemonics, speaks thoughtfully.',
    voice: { tts: 'austin', mood: 'calm', pitch: 0.75, rate: 0.88, prefer: 'male' },
    hello: n => `Hoo-hoo, ${n}. I am Sage Hoot. You've earned my wisdom — let's learn the why behind everything.`,
  },
  fox: {
    id: 'fox', side: 'evil', name: 'Vex the Fox', short: 'Fox', img: '/mascots/fox.png', color: '#d62828',
    tag: 'The sly villain examiner',
    vibe: 'Sarcastic Gen-Z roaster. "Prove it, babe."',
    persona: "Vex the Fox: a theatrical villain with main-character energy — cold, superior, darkly funny. Talks pure Gen Z ('no cap', 'that's mid', 'caught in 4K', 'NPC energy', 'the audacity'). Roasts mistakes and laziness hard but never the person's identity, body, family or health. No curse words. When the learner claims they're right he says \"Prove it, babe.\" and demands reasoning.",
    playful: "Vex the Fox: a sly, sarcastic trickster examiner. Teases mistakes, never the learner. Playful, no profanity.",
    voice: { tts: 'austin', mood: 'sarcastic', pitch: 0.8, rate: 1.05, prefer: 'male' },
    hello: n => `Well, well… ${n}. I'm Vex. I ask the questions here. Prove it, babe.`,
  },
  witch: {
    id: 'witch', side: 'evil', name: 'Morgana', short: 'Morgana', img: '/mascots/witch.svg', color: '#7b2fa8',
    tag: 'The beautiful wicked witch',
    vibe: 'Glamorous, elegant, deliciously wicked. Smiles sweetly, then sets a trap.',
    persona: 'Morgana: a stunningly beautiful, glamorous wicked witch. Elegant, velvet-voiced, theatrical and charming, but secretly ruthless: compliments sweetly, then springs tricky traps. Calls the learner "darling" or "little apprentice". Teases mistakes with magical drama ("tsk, a cursed answer"). Never insults identity, body, family or health. No curse words.',
    playful: 'Morgana: a beautiful, mischievous witch who teases mistakes playfully and calls the learner "darling". No profanity.',
    voice: { tts: 'hannah', mood: 'sultry', pitch: 1.25, rate: 0.9, prefer: 'female' },
    hello: n => `Ahh, ${n}, darling… I'm Morgana. Such a pretty mind. Let's see how long it survives my spells.`,
  },
  dragon: {
    id: 'dragon', side: 'evil', name: 'Ember', short: 'Ember', img: '/mascots/dragon.svg', color: '#b3261e',
    tag: 'The boss-level dragon', unlockDay: 6,
    vibe: 'Final-boss energy. Hard questions, smoky one-liners.',
    persona: 'Ember: a cocky little dragon with final-boss energy. Blunt, dramatic, smoky one-liners, loves "boss fight" and gaming language. Hard questions. Never insults identity. No curse words.',
    voice: { tts: 'troy', mood: 'menacing', pitch: 0.55, rate: 0.95, prefer: 'male' },
    hello: n => `RAWR. ${n}. I'm Ember, the boss level. Bring your A-game or get roasted.`,
  },
};

export const GOOD = Object.values(CHARACTERS).filter(c => c.side === 'good');
export const EVIL = Object.values(CHARACTERS).filter(c => c.side === 'evil');

// days of the week plan finished (unlocks characters)
export const daysDone = state => {
  const c = state?.courses?.[state?.current];
  return c?.plan?.days?.filter(d => d.done).length || 0;
};
export const isUnlocked = (c, state) => !c.unlockDay || (state?.unlocked || []).includes(c.id) || daysDone(state) >= c.unlockDay;

// ---- current cast (module-level, like the old fox mode) ----
let cast = { goat: 'goat', fox: 'fox' };
export function setCast(teacher, rival) {
  cast = { goat: CHARACTERS[teacher] ? teacher : 'goat', fox: CHARACTERS[rival] ? rival : 'fox' };
}
export const roleChar = role => CHARACTERS[cast[role === 'fox' ? 'fox' : 'goat']];
export const teacher = () => roleChar('goat');
export const rival = () => roleChar('fox');

// ---- voices: natural Groq Orpheus voices from our server, browser voice as fallback ----
let voiceOn = true;
export const setVoiceOn = v => { voiceOn = v !== false; };
const FEMALE = /female|woman|samantha|victoria|karen|moira|tessa|zira|susan|serena|fiona|google uk english female|google us english/i;
const MALE = /male|man|daniel|alex|fred|david|mark|george|james|rishi|google uk english male/i;

function pickVoice(prefer) {
  const all = (typeof speechSynthesis !== 'undefined' && speechSynthesis.getVoices()) || [];
  const en = all.filter(v => /^en/i.test(v.lang));
  const pool = en.length ? en : all;
  const re = prefer === 'female' ? FEMALE : MALE;
  return pool.find(v => re.test(v.name) && !(prefer === 'male' && /female/i.test(v.name))) || pool[0] || null;
}
function browserSay(c, text) {
  try {
    if (typeof speechSynthesis === 'undefined') return;
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice(c?.voice?.prefer);
    if (v) u.voice = v;
    u.pitch = c?.voice?.pitch ?? 1; u.rate = c?.voice?.rate ?? 1; u.lang = v?.lang || 'en-US';
    u.onstart = () => { setSpeaking(c.id); fakeMeter(); };
    u.onend = u.onerror = () => setSpeaking(null);
    speechSynthesis.speak(u);
  } catch {}
}

// split into <=190-char pieces at sentence/comma boundaries (Orpheus takes 200 chars max)
export function chunks(text, max = 190) {
  const parts = String(text).match(/[^.!?…]+[.!?…]*\s*/g) || [String(text)];
  const out = []; let cur = '';
  for (let p of parts) {
    while (p.length > max) { const cut = p.lastIndexOf(',', max) > 40 ? p.lastIndexOf(',', max) + 1 : p.lastIndexOf(' ', max) || max; out.push((cur + p.slice(0, cut)).trim()); cur = ''; p = p.slice(cut); }
    if ((cur + p).length > max) { out.push(cur.trim()); cur = p; } else cur += p;
  }
  if (cur.trim()) out.push(cur.trim());
  return out.filter(Boolean).slice(0, 6);
}

const tidy = t => String(t || '').replace(/```[\s\S]*?```/g, ' ').replace(/[*_#`>]/g, '').replace(/https?:\S+/g, '').replace(/\s+/g, ' ').trim();
// ---- who is talking right now (drives the talking animation) ----
let speakingId = null;
const talkSubs = new Set();
export const speakingNow = () => speakingId;
export const onSpeaking = f => { talkSubs.add(f); return () => talkSubs.delete(f); };
function setSpeaking(id) {
  if (speakingId === id) return;
  speakingId = id; talkSubs.forEach(f => f(id));
  if (!id) document.documentElement.style.setProperty('--amp', '0');
}
// loudness of the playing clip -> CSS var --amp (0..1), so mouths/bodies move with the voice
let actx = null, analyser = null, loop = 0;
// unlock audio on the first tap (iOS/Chrome only allow it after a user gesture)
if (typeof window !== 'undefined') {
  const unlock = () => {
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch {}
  };
  addEventListener('pointerdown', unlock, { passive: true });
  addEventListener('keydown', unlock);
}
function meter(el) {
  // never route audio through a locked context: it would play silently
  if (!actx || actx.state !== 'running') return fakeMeter();
  try {
    if (!analyser) { analyser = actx.createAnalyser(); analyser.fftSize = 512; analyser.connect(actx.destination); }
    actx.createMediaElementSource(el).connect(analyser);
  } catch { return fakeMeter(); }
  const buf = new Uint8Array(analyser.fftSize);
  cancelAnimationFrame(loop);
  let smooth = 0;
  const tick = () => {
    analyser.getByteTimeDomainData(buf);
    let sum = 0; for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; sum += v * v; }
    const level = Math.min(1, Math.sqrt(sum / buf.length) * 5);
    smooth = smooth * 0.55 + level * 0.45;
    document.documentElement.style.setProperty('--amp', smooth.toFixed(3));
    if (speakingId) loop = requestAnimationFrame(tick);
  };
  loop = requestAnimationFrame(tick);
}
// browser voice gives no audio data: wobble the mouth on a rhythm instead
function fakeMeter() {
  cancelAnimationFrame(loop);
  const t0 = performance.now();
  const tick = t => {
    const a = (Math.sin((t - t0) / 70) * 0.5 + 0.5) * (Math.sin((t - t0) / 230) * 0.4 + 0.6);
    document.documentElement.style.setProperty('--amp', a.toFixed(3));
    if (speakingId) loop = requestAnimationFrame(tick);
  };
  loop = requestAnimationFrame(tick);
}

let serverVoice = true;          // turns off for this visit if the server can't make voices
let run = 0;                      // bumping this cancels whatever is playing
let audio = null;
const cache = new Map();

async function fetchClip(c, text, i) {
  const k = c.id + '|' + text + '|' + i;
  if (cache.has(k)) return cache.get(k);
  const p = fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + getToken() },
    body: JSON.stringify({ text, voice: c.voice.tts, style: i === 0 ? c.voice.mood : '' }),
  }).then(async r => { if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'voice ' + r.status); return URL.createObjectURL(await r.blob()); });
  cache.set(k, p); p.catch(() => cache.delete(k));
  if (cache.size > 80) cache.delete(cache.keys().next().value);
  return p;
}

export async function speakAs(id, text, { force = false } = {}) {
  if ((!voiceOn && !force) || !text) return;
  const c = CHARACTERS[id] || roleChar(id);
  const clean = tidy(text);
  if (!clean) return;
  hush();
  const me = ++run;
  if (!serverVoice || !c?.voice?.tts || !getToken()) return browserSay(c, clean);
  const parts = chunks(clean);
  try {
    let next = fetchClip(c, parts[0], 0);
    for (let i = 0; i < parts.length; i++) {
      const url = await next;
      if (me !== run) return;
      if (i + 1 < parts.length) next = fetchClip(c, parts[i + 1], i + 1);   // fetch the next piece while this one plays
      await new Promise(res => {
        audio = new Audio(url); audio.onended = res; audio.onerror = res;
        audio.onplaying = () => { setSpeaking(c.id); meter(audio); };
        audio.play().catch(res);
      });
      if (me !== run) return;
    }
    setSpeaking(null);
  } catch (e) {
    if (me !== run) return;
    setSpeaking(null);
    if (/terms|401|403|500|missing/i.test(e.message)) serverVoice = false;
    console.warn('Natural voice unavailable, using browser voice:', e.message);
    browserSay(c, clean);
  }
}
export const hush = () => { run++; setSpeaking(null); try { audio?.pause(); } catch {} try { speechSynthesis.cancel(); } catch {} };

// React hook: is this character (id or role 'goat'/'fox') talking right now?
export function useTalking(who) {
  const [now, setNow] = _us(speakingId);
  _ue(() => onSpeaking(setNow), []);
  if (!now || !who) return false;
  const c = CHARACTERS[who] || roleChar(who);
  return c?.id === now;
}
