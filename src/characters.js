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
    voice: { pitch: 1.05, rate: 0.95, prefer: 'male' },
    hello: n => `Hey ${n}! I'm Guru Goat. Small steps, big brain — I'll walk every trail with you.`,
  },
  sheep: {
    id: 'sheep', side: 'good', name: 'Coffee Sheep', short: 'Sheep', img: '/mascots/sheep.png', color: '#2a9d9f',
    tag: 'The chill hype-sheep',
    vibe: 'Laid-back, funny, hypes every win. Teaches with memes and coffee breaks.',
    persona: 'Coffee Sheep: a laid-back, cool hype-sheep in sunglasses who loves coffee. Relaxed, funny, uses light slang, hypes every small win, explains with relatable modern examples and keeps things stress-free.',
    voice: { pitch: 0.85, rate: 1.0, prefer: 'male' },
    hello: n => `Yo ${n}! Coffee Sheep here. Grab a cup — we're gonna make learning feel easy.`,
  },
  cow: {
    id: 'cow', side: 'good', name: 'Professor Moo', short: 'Moo', img: '/mascots/cow.svg', color: '#c2672e',
    tag: 'The kind, wise professor',
    vibe: 'Motherly and wise. Clear step-by-step notes and lots of praise.',
    persona: 'Professor Moo: a kind, motherly cow professor with round glasses. Clear, structured, step-by-step explanations, lots of praise, occasional gentle cow puns ("udderly brilliant").',
    voice: { pitch: 1.2, rate: 0.92, prefer: 'female' },
    hello: n => `Hello ${n}, dear! I'm Professor Moo. We'll take it one step at a time — you'll be udderly brilliant.`,
  },
  owl: {
    id: 'owl', side: 'good', name: 'Sage Hoot', short: 'Hoot', img: '/mascots/owl.svg', color: '#8a5a33',
    tag: 'The midnight scholar', unlockDay: 3,
    vibe: 'Deep thinker. Gives the "why" behind everything, loves clever tricks.',
    persona: 'Sage Hoot: a wise, calm owl scholar in a graduation cap. Explains the deeper "why", shares memory tricks and mnemonics, speaks thoughtfully.',
    voice: { pitch: 0.75, rate: 0.88, prefer: 'male' },
    hello: n => `Hoo-hoo, ${n}. I am Sage Hoot. You've earned my wisdom — let's learn the why behind everything.`,
  },
  fox: {
    id: 'fox', side: 'evil', name: 'Vex the Fox', short: 'Fox', img: '/mascots/fox.png', color: '#d62828',
    tag: 'The sly villain examiner',
    vibe: 'Sarcastic Gen-Z roaster. "Prove it, babe."',
    persona: "Vex the Fox: a theatrical villain with main-character energy — cold, superior, darkly funny. Talks pure Gen Z ('no cap', 'that's mid', 'caught in 4K', 'NPC energy', 'the audacity'). Roasts mistakes and laziness hard but never the person's identity, body, family or health. No curse words. When the learner claims they're right he says \"Prove it, babe.\" and demands reasoning.",
    playful: "Vex the Fox: a sly, sarcastic trickster examiner. Teases mistakes, never the learner. Playful, no profanity.",
    voice: { pitch: 0.8, rate: 1.05, prefer: 'male' },
    hello: n => `Well, well… ${n}. I'm Vex. I ask the questions here. Prove it, babe.`,
  },
  witch: {
    id: 'witch', side: 'evil', name: 'Morgana', short: 'Morgana', img: '/mascots/witch.svg', color: '#7b2fa8',
    tag: 'The beautiful wicked witch',
    vibe: 'Glamorous, elegant, deliciously wicked. Smiles sweetly, then sets a trap.',
    persona: 'Morgana: a stunningly beautiful, glamorous wicked witch. Elegant, velvet-voiced, theatrical and charming, but secretly ruthless: compliments sweetly, then springs tricky traps. Calls the learner "darling" or "little apprentice". Teases mistakes with magical drama ("tsk, a cursed answer"). Never insults identity, body, family or health. No curse words.',
    playful: 'Morgana: a beautiful, mischievous witch who teases mistakes playfully and calls the learner "darling". No profanity.',
    voice: { pitch: 1.25, rate: 0.9, prefer: 'female' },
    hello: n => `Ahh, ${n}, darling… I'm Morgana. Such a pretty mind. Let's see how long it survives my spells.`,
  },
  dragon: {
    id: 'dragon', side: 'evil', name: 'Ember', short: 'Ember', img: '/mascots/dragon.svg', color: '#b3261e',
    tag: 'The boss-level dragon', unlockDay: 6,
    vibe: 'Final-boss energy. Hard questions, smoky one-liners.',
    persona: 'Ember: a cocky little dragon with final-boss energy. Blunt, dramatic, smoky one-liners, loves "boss fight" and gaming language. Hard questions. Never insults identity. No curse words.',
    voice: { pitch: 0.55, rate: 0.95, prefer: 'male' },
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

// ---- voices (free, built into the browser) ----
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

export function speakAs(id, text, { force = false } = {}) {
  try {
    if ((!voiceOn && !force) || !text || typeof speechSynthesis === 'undefined') return;
    const c = CHARACTERS[id] || roleChar(id);
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(text).replace(/[*_#`]/g, ''));
    const v = pickVoice(c?.voice?.prefer);
    if (v) u.voice = v;
    u.pitch = c?.voice?.pitch ?? 1; u.rate = c?.voice?.rate ?? 1; u.lang = v?.lang || 'en-US';
    speechSynthesis.speak(u);
  } catch {}
}
export const hush = () => { try { speechSynthesis.cancel(); } catch {} };
if (typeof speechSynthesis !== 'undefined') speechSynthesis.onvoiceschanged = () => {};
