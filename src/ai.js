// All AI prompts. Two personas: Guru Goat (gentle teacher) and Vex the Fox (sly examiner).
import { groq } from './api.js';

import { teacher, rival } from './characters.js';
// The learner's chosen teacher plays the "Goat" role and their chosen rival the "Fox" role.
const goat = () => `${teacher().persona} (Teacher role — called "Goat" in JSON keys below; always speak as ${teacher().name}.)`;
let foxMode = 'savage';
export const setFoxMode = m => { foxMode = m === 'playful' ? 'playful' : 'savage'; };
const fox = () => `${foxMode === 'playful' && rival().playful ? rival().playful : rival().persona} (Rival/examiner role — called "Fox" in JSON keys below; always speak as ${rival().name}.)`;
export const GOAT_NAME = () => teacher().name;

const QTYPES = (lang) => `Question types (JSON):
{"type":"mcq","prompt":"...","options":["4 distinct options"],"answer":"exact text of correct option","explain":"Goat's gentle 1-2 sentence explanation","fox":"Fox's short teasing remark if the learner gets it wrong"}
{"type":"short","prompt":"question needing a short typed answer (a word, number or short phrase)","answers":["1-3 accepted answers"],"explain":"...","fox":"..."}
{"type":"order","prompt":"Arrange ... in the correct order","tokens":["items","in","correct","order"],"distractors":["0-2 wrong items"],"joiner":" ","explain":"...","fox":"..."}${lang ? `
{"type":"listen","say":"short phrase in the target language","options":["4 English meanings"],"answer":"exact correct option","explain":"...","fox":"..."}
For a language course you may add "say" (target-language text to speak aloud) to mcq too, and "hint" (romanization) to any question.` : ''}
Use "joiner":"" for languages written without spaces (Japanese, Chinese).`;

const dlevel = m => (m < 40 ? 'easy (foundations)' : m < 70 ? 'medium (applied)' : 'hard (tricky, expert-level edge cases)');

// 1. Placement: split the subject into 5 skills + 5 questions (one per skill)
export async function placement(model, subject, goal) {
  const sys = `You design adaptive courses. Break the subject into exactly 5 core skills a learner must master to become an expert, then write a 5-question placement test: one question per skill (question i tests skill i), rising difficulty.
Questions are asked by ${fox()}
Return JSON: {"subject":"clean subject name","isLanguage":true|false,"tts":"BCP-47 code if a spoken language else empty","foxIntro":"Fox's 1-2 sentence warning before the test","skills":[{"name":"2-4 words","desc":"one line"}],"questions":[...5 questions...]}
${QTYPES(true)}
Prefer mcq and short. Mix angles: one definition at most, the rest scenarios, predict-the-result, spot-the-mistake and applied problems. Keep each question answerable in under a minute.`;
  const out = await groq(model, [{ role: 'system', content: sys }, { role: 'user', content: `Subject: ${subject}\nLearner goal: ${goal || 'become an expert'}` }], { json: true, temperature: 0.7 });
  if (!Array.isArray(out.skills) || out.skills.length < 3) throw new Error('Could not build a course for that subject. Try wording it differently.');
  out.skills = out.skills.slice(0, 5);
  out.questions = (out.questions || []).filter(validQ).slice(0, 5);
  if (out.questions.length < 3) throw new Error('The placement test came back incomplete. Try again.');
  return out;
}

// 2. Assess placement answers -> mastery per skill + Goat/Fox dialogue
export async function assess(model, course, results) {
  const sys = `You assess a placement test. For each skill give mastery 0-100 (wrong answer: 5-30, right on easy: 40-60, right on hard: 60-80). Judge typed "short" answers generously on meaning.
Then write a short dialogue reacting to the result: 4 lines alternating Fox then Goat. ${fox()} ${goat()} Fox warns about the weakest skills; Goat reassures and states the plan (train weakest first). They may talk to each other.
Return JSON: {"mastery":[5 numbers in skill order],"correct":[true/false per question],"dialog":[{"who":"fox"|"goat","text":"..."}]}`;
  const body = `Subject: ${course.subject}\nSkills: ${course.skills.map((s, i) => `${i}. ${s.name}`).join('; ')}\n` +
    results.map((r, i) => `Q${i} (skill ${r.skill}): ${r.prompt}\nExpected: ${r.expected}\nLearner: ${r.given || '(blank)'}${r.auto != null ? ` [auto-checked: ${r.auto ? 'correct' : 'wrong'}]` : ''}`).join('\n');
  return groq(model, [{ role: 'system', content: sys }, { role: 'user', content: body }], { json: true, temperature: 0.4 });
}

// 3. Goat teaches a mini lesson on one skill
export async function teach(model, course, skill, mistakes, profile, { cards = 3, focus = '' } = {}) {
  const sys = `${goat()} You teach one skill in ${cards} short cards${focus ? ` focused on today's topic: "${focus}"` : ''} for a learner at ${skill.mastery}/100 mastery (${dlevel(skill.mastery)}).
Each card: a title, a 2-4 sentence explanation, and one concrete example. Build on the learner's recent mistakes if any. Use examples from their interests and match their learning style when you can.
Also add a one-line interruption from ${fox()} (a warning about what he will test).
Return JSON: {"goat":"Goat's warm 1-sentence intro","cards":[{"title":"...","body":"...","example":"..."}],"fox":"Fox's one-line warning"}`;
  const m = mistakes.slice(-5).map(x => `- ${x.prompt} (they answered "${x.given}", correct "${x.answer}")`).join('\n');
  return groq(model, [{ role: 'system', content: sys }, { role: 'user', content: `Subject: ${course.subject}\nSkill: ${skill.name} — ${skill.desc}\n${profileLine(profile)}${m ? `\nRecent mistakes:\n${m}` : ''}` }], { json: true, temperature: 0.7 });
}

// 4. Fox quizzes 5 questions on one skill (or several, for arena/review)
export async function quiz(model, course, skills, { count = 5, hard = false, mistakes = [] } = {}) {
  const avg = skills.reduce((a, s) => a + s.mastery, 0) / skills.length;
  const sys = `You write quiz questions as ${fox()}
Difficulty: ${hard ? 'hard, tricky, expert-level' : dlevel(avg)}. Write exactly ${count} questions, mixed types, each testing real understanding (not trivia). Vary the angle - do NOT make them all straight definition questions: include real-world scenarios, \"what happens if…\", spot-the-bug / find-the-mistake, predict-the-output or result, compare-two-options, and one trick question with a tempting wrong answer. Add "skill" (index into the given skill list) to each question.
Return JSON: {"fox":"Fox's 1-sentence taunting intro","questions":[...]}
${QTYPES(course.isLanguage)}`;
  const m = mistakes.slice(-6).map(x => `- ${x.prompt} → ${x.answer}`).join('\n');
  const out = await groq(model, [{ role: 'system', content: sys }, { role: 'user', content: `Subject: ${course.subject}\nSkills: ${skills.map((s, i) => `${i}. ${s.name} (${s.desc})`).join('; ')}${m ? `\nRe-test these past mistakes in new ways:\n${m}` : ''}` }], { json: true, temperature: 0.85 });
  const qs = (out.questions || []).filter(validQ);
  if (qs.length < 3) throw new Error('The quiz came back incomplete. Try again.');
  return { fox: out.fox || 'Let’s see if that soft lesson stuck.', questions: qs.slice(0, count) };
}

// 5. Judge a typed answer (local match first)
export const norm = s => (s || '').toLowerCase().normalize('NFKC').replace(/[.,!?¡¿。、！？「」"'’`~\-]/g, '').replace(/\s+/g, ' ').trim();
export async function judge(model, course, q, given) {
  if (q.answers.some(a => norm(a) === norm(given))) return { correct: true };
  const out = await groq(model, [
    { role: 'system', content: `Grade a learner's short answer for "${course.subject}". Accept the same meaning, synonyms, equivalent numbers/forms and minor typos; reject wrong meaning. Return JSON {"correct":true|false,"note":"max 18 words: what was right or the fix"}` },
    { role: 'user', content: `Question: ${q.prompt}\nAccepted: ${q.answers.join(' | ')}\nLearner: ${given}` },
  ], { json: true, temperature: 0 });
  return { correct: !!out.correct, note: out.note || '' };
}

// 6. Goat & Fox talk after a session
export async function banter(model, course, skill, before, after, score, misses) {
  const sys = `Write a 4-line dialogue between ${fox()} and ${goat()} after the learner's training session. They talk to each other AND to the learner. Fox warns or grudgingly admits progress; Goat encourages and names the next step. Reference the actual result. Each line max 25 words.
Return JSON {"dialog":[{"who":"fox"|"goat","text":"..."}]}`;
  const out = await groq(model, [{ role: 'system', content: sys }, { role: 'user', content: `Subject: ${course.subject}. Skill: ${skill}. Score ${score}%. Mastery ${before} → ${after}.${misses.length ? ' Missed: ' + misses.slice(0, 3).join('; ') : ' No mistakes.'}` }], { json: true, temperature: 0.9 });
  return out.dialog || [];
}

// 7. Ask Goat chat (Fox may butt in)
export async function goatChat(model, course, chat) {
  const msgs = chat.slice(-14).map(m => m.who === 'goat'
    ? { role: 'assistant', content: m.text }
    : { role: 'user', content: m.who === 'fox' ? `[Vex the Fox interrupts]: ${m.text}` : m.text });
  return groq(model, [{ role: 'system', content: `${goat()} You tutor the learner in ${course.subject}. Their skills: ${course.skills.map(s => `${s.name} ${s.mastery}/100`).join(', ')}. Answer clearly in under 120 words, give a small example, end with a gentle check question. If Fox interrupted, respond to him kindly but firmly in one sentence.` }, ...msgs], { temperature: 0.6 });
}
export async function foxInterrupt(model, course, chat) {
  const last = chat.slice(-4).map(m => `${m.who}: ${m.text}`).join('\n');
  return groq(model, [{ role: 'system', content: `${fox()} You butt into a tutoring chat about ${course.subject} with ONE line (max 30 words): a warning plus a tricky challenge question on what was just discussed. Address the learner, maybe tease Goat.` }, { role: 'user', content: last }], { temperature: 0.9 });
}

// 8. Expert reached: unlock deeper skills
export async function expand(model, course) {
  const out = await groq(model, [{ role: 'system', content: `The learner mastered these skills in ${course.subject}. Propose 3 NEW advanced skills that take them further toward true expertise (no repeats). Return JSON {"skills":[{"name":"2-4 words","desc":"one line"}],"goat":"Goat congratulates in one line","fox":"Fox warns it gets harder, one line"}` }, { role: 'user', content: course.skills.map(s => s.name).join(', ') }], { json: true, temperature: 0.7 });
  return out;
}

export function validQ(q) {
  if (!q || !q.type) return false;
  if (q.type === 'mcq' || q.type === 'listen') return Array.isArray(q.options) && q.options.length >= 2 && q.options.includes(q.answer) && (q.type === 'mcq' ? !!q.prompt : !!q.say);
  if (q.type === 'short') return q.prompt && Array.isArray(q.answers) && q.answers.length > 0;
  if (q.type === 'order') return q.prompt && Array.isArray(q.tokens) && q.tokens.length > 1;
  return false;
}

// adaptive mastery update: blend old mastery with session score, weighted by difficulty
export function nextMastery(old, score) {
  const d = old < 40 ? 0.9 : old < 70 ? 1 : 1.1;
  return Math.max(0, Math.min(100, Math.round(old * 0.55 + score * 0.45 * d)));
}
export const levelName = m => (m < 30 ? 'Novice' : m < 55 ? 'Apprentice' : m < 75 ? 'Skilled' : m < 85 ? 'Advanced' : 'Expert');

export function speak(text, tts) {
  try {
    if (!text || !tts || !('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = tts; u.rate = 0.9;
    speechSynthesis.speak(u);
  } catch {}
}

/* ---------- Build 07: profile interview + group chat ---------- */
export const PROFILE_FIELDS = ['name', 'role', 'learn', 'goal', 'time', 'style', 'level', 'interests'];
const val = v => (Array.isArray(v) ? v.join(', ') : String(v)).slice(0, 120);
export const FIELD_LABEL = { name: 'Call me', role: 'I am', learn: 'Learning', goal: 'Why', time: 'Time per day', style: 'Learning style', level: 'Level', interests: 'Interests' };

export function profileLine(p) {
  if (!p) return '';
  return 'Learner profile: ' + PROFILE_FIELDS.filter(k => p[k]).map(k => `${FIELD_LABEL[k]}: ${p[k]}`).join('; ') + '.';
}

// Goat interviews the new user (Fox may chip in). Returns { goat, fox, profile, done }
export async function interview(model, accountName, chat, profile) {
  const sys = `${goat()} You are welcoming a new learner and building their profile through a friendly chat. ${fox()} may add a short teasing line sometimes.
Collect these fields, ONE question at a time, in this order, skipping any already filled: name (what to call them), role (student / job), learn (what they want to master — any subject or skill), goal (why), time (how much time per day), style (how they like to learn: examples, quizzes, stories, visuals…), level (beginner/intermediate/advanced, their own words), interests (hobbies — used to make examples relatable).
If one answer contains several facts (e.g. name, job and what they want to learn), fill ALL of them and never ask again for a field that is filled. React warmly in a few words, then ask about the FIRST field that is still empty. Keep each message under 40 words. If an answer is unclear, ask again briefly. When every field is filled, set done=true and give a one-line summary.
Return JSON: {"goat":"Goat's message","fox":"optional short Fox line or empty","profile":{all 8 fields, filled so far, others empty strings},"done":true|false}`;
  const msgs = chat.map(m => ({ role: m.who === 'me' ? 'user' : 'assistant', content: m.who === 'me' ? m.text : `${m.who === 'fox' ? rival().name : teacher().name}: ${m.text}` }));
  const out = await groq(model, [
    { role: 'system', content: sys },
    { role: 'user', content: `Account name: ${accountName} (do not assume it is what they want to be called). Profile so far: ${JSON.stringify(profile || {})}. Still empty: ${PROFILE_FIELDS.filter(k => !(profile || {})[k]).join(', ') || 'none'}. ${chat.length ? 'Conversation follows.' : 'Start the conversation now with a warm hello and the first question.'}` },
    ...msgs,
  ], { json: true, temperature: 0.6 });
  const p = { ...(profile || {}) };
  for (const k of PROFILE_FIELDS) if (out.profile?.[k] && val(out.profile[k]).trim()) p[k] = val(out.profile[k]);
  const done = !!out.done && PROFILE_FIELDS.slice(0, 4).every(k => p[k]);
  return { goat: out.goat || 'Tell me a bit about yourself!', fox: out.fox || '', profile: p, done };
}

// One persona replies in the group chat. Can answer ANY question and can update the profile.
export async function personaReply(model, who, { profile, course, chat }) {
  const persona = who === 'fox' ? fox() : goat();
  const style = who === 'fox'
    ? 'Answer correctly and usefully, but in your sly style: a warning or a challenge, and end with a tricky follow-up question.'
    : 'Answer clearly and kindly with a small example tied to their interests; end with a gentle check question when it fits.';
  const sys = `${persona} You are in a group chat with the learner, ${who === 'fox' ? teacher().name : rival().name} is also here.
You can answer ANY question — the course, other subjects, coding, careers, life advice, general knowledge. ${style} Keep it under 130 words unless they ask for detail. You may reply to the other persona's last message in one sentence.
${profileLine(profile)}${course ? ` Current course: ${course.subject} (skills: ${course.skills.map(s => `${s.name} ${s.mastery}/100`).join(', ')}).` : ''}
If the learner asks to change or correct their profile (name, goal, level, interests, etc.), apply it: put ONLY the changed fields in "profile" (keys: ${PROFILE_FIELDS.join(', ')}) and confirm in your text. Otherwise "profile" is null.
Return JSON: {"text":"your message","profile":null or {changed fields}}`;
  const msgs = chat.slice(-16).map(m => m.who === 'me'
    ? { role: 'user', content: m.text }
    : { role: m.who === who ? 'assistant' : 'user', content: m.who === who ? m.text : `[${m.who === 'fox' ? rival().name : teacher().name} said]: ${m.text}` });
  const out = await groq(model, [{ role: 'system', content: sys }, ...msgs], { json: true, temperature: who === 'fox' ? 0.85 : 0.6 });
  let upd = null;
  if (out.profile && typeof out.profile === 'object') {
    upd = {};
    for (const k of PROFILE_FIELDS) if (out.profile[k] && val(out.profile[k]).trim()) upd[k] = val(out.profile[k]);
    if (!Object.keys(upd).length) upd = null;
  }
  return { text: out.text || '…', profile: upd };
}


/* ---------- Build 08: dispute a marked answer ---------- */
export async function dispute(model, course, q, given, argument) {
  const out = await groq(model, [
    { role: 'system', content: `${fox()} The learner claims their answer was right. Judge their argument fairly and strictly on facts for "${course.subject}". If their answer is genuinely correct or equally valid (the question was ambiguous, or the expected answer is wrong), verdict=true and grudgingly concede. Otherwise verdict=false and tear the argument apart, explaining the real reason in one sentence. Return JSON {"verdict":true|false,"fox":"Fox's reply, max 45 words"}` },
    { role: 'user', content: `Question: ${q.prompt || q.say}\nExpected answer: ${q.answer || (q.answers || [])[0] || (q.tokens || []).join(' ')}\nLearner answered: ${given || '(blank)'}\nLearner's argument: ${argument}` },
  ], { json: true, temperature: 0.3 });
  return { verdict: !!out.verdict, fox: out.fox || (out.verdict ? 'Fine. You win this one, meat-brain.' : 'Nope. Sit down.') };
}


/* ---------- Build 12: first-week journey ---------- */
// Builds the course (5 skills) + a 7-day plan from the onboarding answers. No placement test needed.
const START_MASTERY = { beginner: 8, intermediate: 38, expert: 62 };
export async function planWeek(model, { subject, level, minutes, goal, name }) {
  const sys = `You design a friendly 7-day starter journey for ONE learner. ${goat()} is the teacher, ${fox()} is the rival who quizzes.
Break the subject into exactly 5 core skills (ordered from basics to advanced) for a ${level} learner, then plan 7 days. Each day has: a short catchy title, today's focus (one concrete topic, matched to a ${level} learner and ~${minutes} minutes), and which skill it trains (0-4). Days build on each other; day 7 is a "boss fight" review of everything.
Return JSON: {"subject":"clean subject name","isLanguage":true|false,"tts":"BCP-47 code if a spoken language else empty","skills":[{"name":"2-4 words","desc":"one line"}],"days":[{"title":"2-5 words","focus":"one line","skill":0}],"goat":"teacher welcomes ${name} and explains the week in 1-2 sentences","fox":"rival's 1-sentence threat for the week"}`;
  const out = await groq(model, [{ role: 'system', content: sys }, { role: 'user', content: `Learner: ${name}. Subject: ${subject}. Level: ${level}. Daily time: ${minutes} min. Goal: ${goal || 'get really good at it'}.` }], { json: true, temperature: 0.7 });
  if (!Array.isArray(out.skills) || out.skills.length < 3 || !Array.isArray(out.days) || out.days.length < 5) throw new Error('Could not plan that subject. Try wording it differently.');
  const base = START_MASTERY[level] ?? 10;
  const skills = out.skills.slice(0, 5).map((k, i) => ({ name: String(k.name || `Skill ${i + 1}`).slice(0, 40), desc: String(k.desc || ''), mastery: Math.max(0, base - i * 3), sessions: 0 }));
  const days = out.days.slice(0, 7).map((d, i) => ({ title: String(d.title || `Day ${i + 1}`), focus: String(d.focus || ''), skill: Math.max(0, Math.min(skills.length - 1, +d.skill || 0)), done: false, boss: i === 6 }));
  while (days.length < 7) days.push({ title: `Day ${days.length + 1}`, focus: 'Review and level up', skill: days.length % skills.length, done: false, boss: days.length === 6 });
  return { subject: out.subject || subject, isLanguage: !!out.isLanguage, tts: out.tts || '', skills, days, goat: out.goat || '', fox: out.fox || '' };
}
