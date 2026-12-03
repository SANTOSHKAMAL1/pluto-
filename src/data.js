// Static content: personas, subject ideas, league bots, badges, feed.
import { roleChar } from './characters.js';
// 'goat' = the teacher the learner picked, 'fox' = the rival they picked (see characters.js)
export const PERSONAS = {
  get goat() { const c = roleChar('goat'); return { ...c, role: 'Teacher' }; },
  get fox() { const c = roleChar('fox'); return { ...c, role: 'Examiner' }; },
};

export const SUBJECTS = ['Python programming', 'Mathematics', 'Physics', 'SQL & databases', 'Spanish',
  'World history', 'Machine learning', 'Financial accounting', 'English grammar', 'Public speaking'];

export const BOTS = [
  { name: 'Mana', xp: 2563, color: '#21464b' }, { name: 'Jamica', xp: 1466, color: '#7c1d25' },
  { name: 'Dubia', xp: 1253, color: '#a13d27' }, { name: 'Parrot', xp: 754, color: '#6f342d' },
  { name: 'Haruto', xp: 612, color: '#4a4144' }, { name: 'Ines', xp: 540, color: '#21464b' },
  { name: 'Kenji', xp: 388, color: '#9d262c' },
];

export const BADGES = [
  { name: 'First Steps', mark: 'FS', test: s => Object.values(s.courses).some(c => c.placed) },
  { name: 'Fox Survivor', mark: 'FX', test: s => s.dayLessons > 0 || s.xp >= 25 },
  { name: 'Goat’s Pupil', mark: 'GP', test: s => s.xp >= 150 },
  { name: 'Week Streak', mark: '7D', test: s => s.streak >= 7 },
  { name: 'Skilled', mark: 'SK', test: s => Object.values(s.courses).some(c => c.skills?.some(k => k.mastery >= 75)) },
  { name: 'Expert', mark: 'EX', test: s => Object.values(s.courses).some(c => c.skills?.length && c.skills.every(k => k.mastery >= 85)) },
];

export const FRIENDS = [
  ['Romeo', 'You may know each other'], ['Pushpa Rai', 'You may know each other'], ['Dishi', 'Followed by 2 friends'],
  ['Anubava', 'Followed by Sam'], ['Safa', 'Followed by Janvi'], ['Jenisha', 'You may know each other'], ['Sushurutha', 'Followed by 2 friends'],
];

export const FEED = [
  { tag: 'Goat', age: 'today', text: 'Little and often beats long and rare. One 5-minute session a day keeps your skills climbing.', cta: 'Train now', train: true },
  { tag: 'Fox', age: 'today', text: 'Skipped yesterday? Mastery fades when you don’t practise. Come prove me wrong.', cta: 'Enter the arena', arena: true },
  { tag: 'Tip', age: '1 day', text: 'You’re 5.6× more likely to finish when you follow friends.', cta: 'Add friends' },
  { tag: 'Learning', age: '16 days', text: 'Struggling a little is how memory gets built. Wrong answers you fix stick better than easy right ones.', cta: 'Read more' },
];
