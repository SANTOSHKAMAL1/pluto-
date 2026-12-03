// Per-user state, saved to the server (debounced) after every change.
import { useEffect, useRef, useState } from 'react';
import { api } from './api.js';

const today = () => new Date().toISOString().slice(0, 10);

export const DEFAULT = {
  current: '',           // key of the active course
  courses: {},           // { key: { subject, goal, isLanguage, tts, skills:[{name,desc,kanji,mastery,sessions}], placed, history:[] } }
  chats: {},             // { key: [{ who, text }] }
  model: 'openai/gpt-oss-120b',
  foxMode: 'savage',     // 'savage' (villain, swears) | 'playful'
  sound: true,
  streak: 1, gems: 500, hearts: 5, xp: 0,
  mistakes: [],          // [{ course, skill, prompt, answer, given }]
  day: today(), dayXp: 0, dayLessons: 0, dayMinutes: 0, lastActive: '',
  following: [],
};

export const courseKey = s => s.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40) || 'course';

export function hydrate(saved) {
  const s = { ...DEFAULT, ...(saved || {}) };
  if (!['openai/gpt-oss-120b', 'openai/gpt-oss-20b', 'qwen/qwen3.8-27b'].includes(s.model)) s.model = DEFAULT.model;
  if (s.day !== today()) {
    const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    s.streak = s.lastActive === y || s.lastActive === today() ? s.streak : (s.lastActive ? 0 : s.streak);
    Object.assign(s, { day: today(), dayXp: 0, dayLessons: 0, dayMinutes: 0, hearts: 5 });
  }
  return s;
}

export function useUserState(initial, onAuthLost) {
  const [state, setState] = useState(() => hydrate(initial));
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const t = setTimeout(() => {
      api('me', { method: 'PUT', body: { state } }).catch(e => { if (e.status === 401) onAuthLost(); });
    }, 700);
    return () => clearTimeout(t);
  }, [state]);   // eslint-disable-line
  const update = patch => setState(s => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) }));
  return [state, update];
}
