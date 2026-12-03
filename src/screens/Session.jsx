// Training session: Goat teaches (train mode) -> Fox quizzes -> mastery update -> Goat & Fox banter.
import { useEffect, useRef, useState } from 'react';
import { SendIcon } from '../components/Icons.jsx';
import { teach, quiz, judge, banter, norm, nextMastery, levelName, dispute } from '../ai.js';
import QuestionView, { useBank, isReady, answerText, expected } from '../components/QuestionView.jsx';
import { Stage, Duet, Avatar } from '../components/Persona.jsx';
import { goatChat } from '../ai.js';
import Md, { cleanReply } from '../components/Md.jsx';
import { CHARACTERS, daysDone, teacher, rival, speakAs } from '../characters.js';
import { Close, Heart } from '../components/Icons.jsx';
import { Branch, Petals, Mountains } from '../components/Ink.jsx';
import Seal, { initials } from '../components/Seal.jsx';

// burst of confetti for the results screen
function Confetti({ count = 40 }) {
  const [bits] = useState(() => Array.from({ length: count }, (_, i) => ({
    left: Math.random() * 100, delay: Math.random() * 0.6, dur: 1.8 + Math.random() * 1.6,
    dx: (Math.random() - 0.5) * 220 + 'px', rot: (Math.random() * 900 - 450) + 'deg',
    bg: ['#b21236', '#e63a1a', '#f28a22', '#fbb817', '#2a9d9f', '#4f9a2c'][i % 6], round: i % 3 === 0,
  })));
  return <div className="confetti" aria-hidden>{bits.map((b, i) => (
    <i key={i} style={{ left: b.left + '%', background: b.bg, borderRadius: b.round ? '50%' : 2, animationDelay: b.delay + 's', animationDuration: b.dur + 's', '--dx': b.dx, '--rot': b.rot }} />
  ))}</div>;
}

// number that counts up from 0
function CountUp({ value, prefix = '', suffix = '' }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const t0 = performance.now(); let raf;
    const step = t => { const k = Math.min(1, (t - t0) / 900); setN(Math.round(value * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <span className="pop-num">{prefix}{n}{suffix}</span>;
}

const XP = { day: 30, train: 25, quiz: 15, arena: 30, review: 15, mistakes: 20 };
const today = () => new Date().toISOString().slice(0, 10);

export default function Session({ state, update, course, config, onExit, toast }) {
  const teaches = config.mode === 'train' || config.mode === 'day';
  const [doubt, setDoubt] = useState(null);   // { chat:[], text, busy }
  const [unlocked, setUnlocked] = useState([]);
  const skills = config.skills.map(i => course.skills[i]).filter(Boolean);
  const [phase, setPhase] = useState('loading');   // loading | teach | play | done | fail | error
  const [err, setErr] = useState('');
  const [lesson, setLesson] = useState(null);
  const [card, setCard] = useState(0);
  const [qz, setQz] = useState(null);
  const [queue, setQueue] = useState([]);
  const [pos, setPos] = useState(0);
  const [answer, setAnswer] = useState(null);
  const [fb, setFb] = useState(null);
  const [arg, setArg] = useState(null);             // dispute: { text, busy, reply }
  const [checking, setChecking] = useState(false);
  const [tally, setTally] = useState({});            // { skillIdx: { asked, right } }
  const [misses, setMisses] = useState([]);
  const [result, setResult] = useState(null);
  const started = useRef(Date.now());
  const q = queue[pos];
  const bank = useBank(q);
  const mistakesHere = state.mistakes.filter(m => m.course === state.current && (config.mode === 'mistakes' || skills.some(s => s.name === m.skill)));

  const load = async () => {
    setPhase('loading'); setErr('');
    try {
      const boss = config.mode === 'day' && course.plan?.days?.[config.day]?.boss;
      const opts = { count: config.mode === 'arena' || config.mode === 'review' || boss ? 6 : 5, hard: config.mode === 'arena' || boss, mistakes: mistakesHere };
      const [t, z] = await Promise.all([
        teaches ? teach(state.model, course, skills[0], mistakesHere, state.profile, config.mode === 'day' ? { cards: 2, focus: config.focus } : {}) : null,
        quiz(state.model, course, skills, opts),
      ]);
      setLesson(t); setQz(z); setQueue(z.questions); setTotal(z.questions.length);
      started.current = Date.now();
      setPhase(t ? 'teach' : 'play');
    } catch (e) { setErr(e.message); setPhase('error'); }
  };
  const [total, setTotal] = useState(0);
  useEffect(() => { load(); }, []);   // eslint-disable-line

  const skillOf = qq => config.skills[Math.max(0, Math.min(config.skills.length - 1, +qq.skill || 0))];

  const check = async () => {
    if (!isReady(q, answer) || fb || checking) return;
    const given = answerText(q, answer, bank);
    let ok = false, note = '';
    if (q.type === 'mcq' || q.type === 'listen') ok = answer === q.answer;
    if (q.type === 'order') ok = norm(given) === norm(expected(q));
    if (q.type === 'short') {
      setChecking(true);
      try { ({ correct: ok, note } = await judge(state.model, course, q, given)); }
      catch (e) { setChecking(false); setFb({ ok: false, note: 'Could not check with AI: ' + e.message }); return; }
      setChecking(false);
    }
    const si = skillOf(q);
    if (!q._retry) setTally(t => ({ ...t, [si]: { asked: (t[si]?.asked || 0) + 1, right: (t[si]?.right || 0) + (ok ? 1 : 0) } }));
    if (!ok) {
      setMisses(m => [...m, q.prompt || q.say]);
      if (!q._retry) setQueue(qs => [...qs, { ...q, _retry: true }]);
      const prompt = q.prompt || `Listen: ${q.say}`;
      update(s => ({
        hearts: Math.max(0, s.hearts - 1),
        mistakes: [...s.mistakes.filter(m => m.prompt !== prompt), { course: s.current, skill: course.skills[si]?.name, prompt, answer: expected(q), given }].slice(-60),
      }));
    }
    setFb({ ok, note, given, si, wasRetry: !!q._retry });
  };

  // "I was right" -> Fox: "Prove it, babe." -> AI judges the argument
  const argue = async () => {
    if (!arg?.text?.trim() || arg.busy) return;
    setArg(a => ({ ...a, busy: true }));
    try {
      const r = await dispute(state.model, course, q, fb.given, arg.text.trim());
      setArg(a => ({ ...a, busy: false, reply: r.fox, won: r.verdict }));
      if (r.verdict) {
        const si = fb.si;
        if (!fb.wasRetry) setTally(t => ({ ...t, [si]: { ...t[si], right: (t[si]?.right || 0) + 1 } }));
        setQueue(qs => qs.filter((x, i) => !(i > pos && x._retry && (x.prompt || x.say) === (q.prompt || q.say))));
        setMisses(m => m.filter(x => x !== (q.prompt || q.say)));
        const prompt = q.prompt || `Listen: ${q.say}`;
        update(st => ({ hearts: Math.min(5, st.hearts + 1), mistakes: st.mistakes.filter(m => m.prompt !== prompt) }));
        setFb(f => ({ ...f, ok: true, overturned: true }));
      }
    } catch (e) { setArg(a => ({ ...a, busy: false, reply: 'Could not check: ' + e.message })); }
  };

  const next = () => {
    if (!fb) return;
    if (!fb.ok && state.hearts <= 0) return setPhase('fail');
    setFb(null); setAnswer(null); setArg(null);
    if (pos + 1 >= queue.length) finish(); else setPos(p => p + 1);
  };

  const finish = () => {
    const changes = Object.entries(tally).map(([si, t]) => {
      const before = course.skills[si].mastery;
      const score = t.asked ? Math.round((t.right / t.asked) * 100) : 0;
      return { si: +si, before, after: nextMastery(before, config.mode === 'arena' ? Math.min(100, score * 1.1) : score), score };
    });
    const right = Object.values(tally).reduce((a, t) => a + t.right, 0);
    const asked = Object.values(tally).reduce((a, t) => a + t.asked, 0) || 1;
    const perfect = right === asked;
    const xp = (XP[config.mode] || 15) + (perfect ? 5 : 0);
    const secs = Math.round((Date.now() - started.current) / 1000);
    // journey: finishing a day (score 50%+) completes it and may unlock new characters
    const passed = Math.round(right / asked * 100) >= 50;
    let newly = [];
    if (config.mode === 'day' && passed) {
      const before = daysDone(state);
      newly = Object.values(CHARACTERS).filter(ch => ch.unlockDay && before < ch.unlockDay && before + 1 >= ch.unlockDay && !(state.unlocked || []).includes(ch.id));
      setUnlocked(newly);
    }
    update(s => {
      const c0 = s.courses[s.current];
      const c = config.mode === 'day' && passed && c0.plan
        ? { ...c0, plan: { ...c0.plan, days: c0.plan.days.map((d, i) => (i === config.day ? { ...d, done: true, doneAt: today() } : d)) } }
        : c0;
      const sk = c.skills.map((k, i) => { const ch = changes.find(x => x.si === i); return ch ? { ...k, mastery: ch.after, sessions: (k.sessions || 0) + 1 } : k; });
      const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
      const streak = s.lastActive === today() ? s.streak : s.lastActive === y ? s.streak + 1 : Math.max(1, s.streak && !s.lastActive ? s.streak : 1);
      return {
        courses: { ...s.courses, [s.current]: { ...c, skills: sk, history: [...(c.history || []), { type: config.mode, skills: changes.map(x => x.si), score: Math.round(right / asked * 100), date: Date.now() }].slice(-100) } },
        xp: s.xp + xp, dayXp: s.dayXp + xp, dayLessons: s.dayLessons + 1, dayMinutes: s.dayMinutes + Math.max(1, Math.round(secs / 60)),
        gems: s.gems + (perfect ? 10 : 5), streak, lastActive: today(),
        mistakes: perfect && config.mode === 'mistakes' ? s.mistakes.filter(m => m.course !== s.current) : s.mistakes,
        unlocked: newly.length ? [...(s.unlocked || []), ...newly.map(n => n.id)] : (s.unlocked || []),
      };
    });
    const main = changes[0] || { before: skills[0].mastery, after: skills[0].mastery, si: config.skills[0] };
    const res = { xp, perfect, secs, score: Math.round(right / asked * 100), changes, dialog: null, passed };
    setResult(res); setPhase('done');
    banter(state.model, course, changes.map(c => course.skills[c.si].name).join(', ') || skills[0].name, main.before, main.after, res.score, misses)
      .then(d => setResult(r => ({ ...r, dialog: d })))
      .catch(() => setResult(r => ({ ...r, dialog: [{ who: 'fox', text: 'Hmph. I’ll be back with harder questions.' }, { who: 'goat', text: 'Rest a moment — you did real work today.' }] })));
  };

  // keyboard: 1-4 pick, Enter check/continue
  useEffect(() => {
    const onKey = e => {
      if (phase !== 'play' || !q || (arg && !arg.reply)) return;
      if (e.key === 'Enter' && !(q.type === 'short' && e.shiftKey)) { e.preventDefault(); fb ? next() : check(); }
      if (!fb && (q.type === 'mcq' || q.type === 'listen') && /^[1-9]$/.test(e.key) && document.activeElement?.tagName !== 'TEXTAREA') {
        const o = q.options[+e.key - 1]; if (o) setAnswer(o);
      }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  });

  /* ---------- views ---------- */
  const title = config.mode === 'day' ? `Day ${config.day + 1} · ${config.title}` : config.mode === 'arena' ? `${rival().name}’s Arena` : config.mode === 'review' ? 'Gentle review' : config.mode === 'mistakes' ? 'Mistake hunt' : skills[0]?.name;

  if (phase === 'loading' || phase === 'error') return (
    <div className="screen">
      <div className="lesson-top"><button onClick={onExit} aria-label="Quit"><Close /></button></div>
      <div className="loader">
        <span className="kanji">{phase === 'error' ? 'Hmm.' : teaches ? 'Learn.' : 'Test.'}</span>
        {phase === 'loading' ? (<>
          <div className="h2">{teaches ? `${teacher().short} is preparing your lesson` : `${rival().short} is sharpening questions`}</div>
          <div className="small muted">{title}</div>
          <Stage who={teaches ? 'goat' : 'fox'} size={150} style={{ marginTop: 8 }} />
        </>) : (<>
          <div className="h2">Session didn’t load</div>
          <div className="small" style={{ color: 'var(--red)', maxWidth: 320 }}>{err}</div>
          <div style={{ display: 'flex', gap: 10, width: '100%', maxWidth: 320 }}>
            <button className="btn ghost-btn" onClick={onExit}>Back</button>
            <button className="btn" onClick={load}>Retry</button>
          </div>
        </>)}
      </div>
      <Mountains height={170} />
    </div>
  );

  if (phase === 'teach' && doubt) {
    const ask = async () => {
      const t = doubt.text.trim(); if (!t || doubt.busy) return;
      const ctx = lesson?.cards?.slice(0, card + 1).map(c => `${c.title}: ${c.body}`).join(' | ') || '';
      const chat = [...doubt.chat, { who: 'me', text: t }];
      setDoubt({ chat, text: '', busy: true });
      try {
        const a = cleanReply(await goatChat(state.model, course, [{ who: 'me', text: `(Lesson so far: ${ctx})` }, ...chat]), [teacher().name, teacher().short]);
        setDoubt(d => ({ ...d, busy: false, chat: [...d.chat, { who: 'goat', text: a }] }));
        speakAs('goat', a.replace(/```[\s\S]*?```/g, ' (see the code) '));
      } catch (e) { setDoubt(d => ({ ...d, busy: false, chat: [...d.chat, { who: 'goat', text: 'Sorry, I could not answer: ' + e.message }] })); }
    };
    return (
      <div className="screen">
        <div className="lesson-top">
          <button onClick={() => setDoubt(null)} aria-label="Back to lesson"><Close /></button>
          <div className="h3" style={{ flex: 1 }}>Ask {teacher().name}</div>
        </div>
        <div className="chat">
          <Stage who="goat" size={110} text={doubt.chat.length ? '' : `Ask me anything about ${skills[0]?.name}, ${state.profile?.name || 'friend'}. No question is silly.`} />
          {doubt.chat.map((m, i) => m.who === 'me'
            ? <div key={i} className="me-msg">{m.text}</div>
            : <div key={i} className="speech-row"><Avatar who="goat" size={42} /><div className="say"><span className="who" style={{ color: teacher().color }}>{teacher().name}</span><Md text={m.text} /></div></div>)}
          {doubt.busy && <div className="typing"><i /><i /><i /></div>}
        </div>
        <form className="composer" onSubmit={e => { e.preventDefault(); ask(); }}>
          <input autoFocus value={doubt.text} placeholder="Type your doubt…" onChange={e => setDoubt(d => ({ ...d, text: e.target.value }))} />
          <button className="send-btn" aria-label="Send" disabled={!doubt.text.trim() || doubt.busy}><SendIcon size={22} /></button>
        </form>
        <div className="footer"><button className="btn green" onClick={() => setDoubt(null)}>Back to the lesson</button></div>
      </div>
    );
  }

  if (phase === 'teach') {
    const cards = lesson.cards || [];
    const last = card >= cards.length - 1;
    return (
      <div className="screen">
        <div className="lesson-top">
          <button onClick={onExit} aria-label="Quit"><Close /></button>
          <div className="bar green"><i style={{ width: ((card + 1) / cards.length) * 100 + '%' }} /></div>
          <span className="eyebrow">Lesson {card + 1}/{cards.length}</span>
        </div>
        <div className="q-area">
          <div className="eyebrow" style={{ textAlign: 'center' }}>{skills[0].name} · {levelName(skills[0].mastery)}</div>
          <Stage key={last ? 'fox' : 'goat'} who={last ? 'fox' : 'goat'} size={card === 0 ? 150 : 110}
            text={last ? lesson.fox : card === 0 ? lesson.goat : `Next: ${cards[card]?.title}. Take your time.`} />
          <div className="cards">
            {cards.slice(0, card + 1).reverse().map((c, j) => { const i = card - j; return (
              <div key={i} className="lesson-card" style={{ opacity: i < card ? .55 : 1 }}>
                <div className="h3" style={{ marginBottom: 6 }}>{c.title}</div>
                <div style={{ fontSize: 15, lineHeight: 1.55 }}>{c.body}</div>
                {c.example && <div className="ex">{c.example}</div>}
              </div>
            ); })}
          </div>
        </div>
        <div className="footer" style={{ display: 'grid', gap: 8 }}>
          <button className="btn ghost-btn" style={{ height: 40 }} onClick={() => setDoubt(d => d || { chat: [], text: '', busy: false })}>🙋 I have a doubt — ask {teacher().short}</button>
          <button className={'btn ' + (last ? 'red' : 'green')} onClick={() => last ? setPhase('play') : setCard(card + 1)}>{last ? `Face ${rival().short}` : 'Got it'}</button>
        </div>
      </div>
    );
  }

  if (phase === 'fail') return (
    <div className="screen">
      <div className="loader">
        <Heart empty size={90} />
        <div className="h2">Out of hearts</div>
        <Stage who="fox" size={140} text="Out of hearts already? Come back tomorrow… or pay up." />
        <div style={{ display: 'grid', gap: 10, width: '100%', maxWidth: 320, marginTop: 10 }}>
          <button className="btn red" disabled={state.gems < 100} onClick={() => { update(s => ({ gems: s.gems - 100, hearts: 5 })); setFb(null); setAnswer(null); setPhase('play'); if (pos + 1 >= queue.length) finish(); else setPos(p => p + 1); }}>Refill · 100 gems</button>
          <button className="btn ghost-btn" onClick={onExit}>End session</button>
        </div>
      </div>
    </div>
  );

  if (phase === 'done') return (
    <div className="screen">
      <Petals count={result.perfect ? 18 : 8} />
      {result.score >= 60 && <Confetti count={result.perfect ? 70 : 36} />}
      <div className="scroll pad" style={{ position: 'relative', zIndex: 2, paddingTop: 20 }}>
        <Branch width={200} style={{ position: 'absolute', right: -20, top: 0 }} />
        <span className="kanji" style={{ position: 'absolute', left: 16, top: 18, fontSize: 30 }}>{result.perfect ? 'Perfect.' : result.score >= 60 ? 'Good.' : 'Grow.'}</span>
        <div className="eyebrow" style={{ textAlign: 'center' }}>{title} · complete</div>
        <div className="display" style={{ fontSize: 38, margin: '6px 0 10px', textAlign: 'center' }}>{result.perfect ? 'Flawless' : result.score >= 60 ? 'Well done' : 'Keep going'}</div>
        {config.mode === 'day' && (
          <div className={'day-result ' + (result.passed ? 'ok' : 'retry')}>
            {result.passed ? `✓ Day ${config.day + 1} complete — ${config.day < 6 ? `day ${config.day + 2} unlocked!` : 'week 1 conquered! 👑'}` : 'Score 50%+ to clear this day. Try again!'}
          </div>
        )}
        {unlocked.map(c => (
          <button key={c.id} className="unlock-card" style={{ '--c': c.color }} onClick={() => speakAs(c.id, c.hello(state.profile?.name || 'friend'), { force: true })}>
            <img src={c.img} alt="" />
            <span><small>New character unlocked!</small><b>{c.name}</b><em>{c.tag} · tap to hear · switch in Settings</em></span>
          </button>
        ))}
        <Duet lines={result.dialog || []} size={140} interval={3200} />
        <div style={{ height: 16 }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
          {[['XP', <CountUp value={result.xp} prefix="+" />, 'var(--gold)'], ['Score', <CountUp value={result.score} suffix="%" />, 'var(--green)'], ['Time', `${Math.floor(result.secs / 60)}:${String(result.secs % 60).padStart(2, '0')}`, 'var(--sakura)']].map(([k, v, c]) => (
            <div key={k} className="card" style={{ padding: '12px 8px', borderTop: `3px solid ${c}`, textAlign: 'center' }}>
              <div className="eyebrow" style={{ fontSize: 10 }}>{k}</div>
              <div style={{ font: '800 22px var(--title)', marginTop: 4 }}>{v}</div>
            </div>
          ))}
        </div>
        <h2 className="eyebrow" style={{ margin: '22px 0 6px', color: 'var(--ink)' }}>Mastery</h2>
        {result.changes.map(c => (
          <div key={c.si} className="row">
            <Seal text={initials(course.skills[c.si].name)} size={30} />
            <span style={{ flex: 1 }} className="h3">{course.skills[c.si].name}</span>
            <span className="small muted">{c.before} → <b style={{ color: 'var(--ink)' }}>{c.after}</b></span>
            <span className={'delta' + (c.after < c.before ? ' down' : '')}>{c.after >= c.before ? '+' : ''}{c.after - c.before}</span>
          </div>
        ))}
        <div style={{ height: 20 }} />
      </div>
      <div className="footer" style={{ zIndex: 2, background: 'var(--paper)' }}>
        <button className="btn red" onClick={onExit}>Continue</button>
      </div>
    </div>
  );

  const progress = Math.min(100, (Object.values(tally).reduce((a, t) => a + t.right, 0) / total) * 100);
  return (
    <div className="screen">
      <div className="lesson-top">
        <button onClick={onExit} aria-label="Quit"><Close /></button>
        <div className="bar"><i style={{ width: progress + '%' }} /></div>
        <span className="stat"><Heart size={22} />{state.hearts}</span>
      </div>
      <div className="q-area" key={pos}>
        {pos === 0 && !q._retry && <Stage who="fox" size={120} text={qz.fox} />}
        {q._retry && <span className="tag" style={{ color: 'var(--red)', alignSelf: 'flex-start' }}>{rival().short} brings it back</span>}
        <QuestionView q={q} answer={answer} setAnswer={setAnswer} bank={bank} locked={!!fb || checking} tts={course.tts} sound={state.sound} />
      </div>
      {fb ? (
        <div className={'feedback ' + (fb.ok ? 'ok' : 'bad')} style={{ display: 'grid', gap: 10 }}>
          <h4>{fb.overturned ? 'Point to you!' : fb.ok ? 'Correct!' : 'Not quite'}</h4>
          {!fb.ok && !arg && <p style={{ margin: 0 }}><b>Answer:</b> {expected(q)}{q.hint ? <span className="muted"> · {q.hint}</span> : null}</p>}
          {arg ? (<>
            <Stage who="fox" size={80} text={arg.reply || 'Prove it, babe. Tell me exactly why your answer is right.'} />
            {!arg.reply && (<>
              <textarea className="typed" style={{ minHeight: 70 }} autoFocus value={arg.text} disabled={arg.busy}
                placeholder="Make your case…" onChange={e => setArg(a => ({ ...a, text: e.target.value }))} />
              <button className="btn" disabled={!arg.text.trim() || arg.busy} onClick={argue}>{arg.busy ? `${rival().short} is judging…` : 'Prove it'}</button>
            </>)}
          </>) : fb.ok
            ? <Stage who="goat" size={80} text={fb.note || q.explain} />
            : <Stage who="fox" size={80} text={q.fox || 'Called it. You’ll see this one again.'} />}
          {!fb.ok && !arg && (fb.note || q.explain) && <p style={{ margin: 0, fontSize: 14 }}><b style={{ color: 'var(--green)' }}>{teacher().short}:</b> {fb.note || q.explain}</p>}
          {!fb.ok && !arg && fb.given && <button className="btn ghost-btn" style={{ height: 40 }} onClick={() => setArg({ text: '' })}>I was right!</button>}
          {(!arg || arg.reply) && <button className={'btn ' + (fb.ok ? 'green' : 'red')} onClick={next}>Continue</button>}
        </div>
      ) : (
        <div className="footer">
          <button className="btn" disabled={!isReady(q, answer) || checking} onClick={check}>{checking ? 'Checking…' : 'Check'}</button>
        </div>
      )}
    </div>
  );
}
