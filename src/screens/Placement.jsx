// 5-question placement test (Fox asks), then AI assessment -> skill map + Goat/Fox dialogue.
import { useEffect, useState } from 'react';
import { teacher, rival } from '../characters.js';
import { placement, assess, norm, levelName } from '../ai.js';
import { courseKey } from '../store.js';
import QuestionView, { useBank, isReady, answerText, expected } from '../components/QuestionView.jsx';
import { Duet } from '../components/Persona.jsx';
import { Close } from '../components/Icons.jsx';
import { Mountains } from '../components/Ink.jsx';
import Seal, { initials } from '../components/Seal.jsx';

export default function Placement({ state, update, go, setSession }) {
  const p = state.pending || {};
  const [phase, setPhase] = useState('loading');   // loading | intro | test | assessing | results | error
  const [err, setErr] = useState('');
  const [test, setTest] = useState(null);
  const [pos, setPos] = useState(0);
  const [answer, setAnswer] = useState(null);
  const [results, setResults] = useState([]);
  const [outcome, setOutcome] = useState(null);
  const [talkDone, setTalkDone] = useState(false);
  const q = test?.questions[pos];
  const bank = useBank(q);

  const load = async () => {
    setPhase('loading'); setErr('');
    try { setTest(await placement(state.model, p.subject, p.goal)); setPhase('intro'); }
    catch (e) { setErr(e.message); setPhase('error'); }
  };
  useEffect(() => { if (p.subject) load(); else go('courses'); }, []);   // eslint-disable-line

  const next = (skip = false) => {
    const given = skip ? '' : answerText(q, answer, bank);
    let auto = null;
    if (skip) auto = false;
    else if (q.type === 'mcq' || q.type === 'listen') auto = answer === q.answer;
    else if (q.type === 'order') auto = norm(given) === norm(expected(q));
    else if (q.type === 'short' && q.answers.some(a => norm(a) === norm(given))) auto = true;
    const r = [...results, { skill: Math.min(pos, test.skills.length - 1), prompt: q.prompt || q.say, expected: expected(q), given, auto }];
    setResults(r); setAnswer(null);
    if (pos + 1 < test.questions.length) return setPos(pos + 1);
    runAssess(r);
  };

  const runAssess = async r => {
    setPhase('assessing');
    try {
      const a = await assess(state.model, test, r);
      const mastery = test.skills.map((_, i) => Math.max(0, Math.min(100, Math.round(+a.mastery?.[i] || (r[i]?.auto ? 50 : 15)))));
      const key = courseKey(test.subject || p.subject);
      const correct = r.filter((x, i) => a.correct?.[i] ?? x.auto).length;
      update(s => ({
        current: key, pending: null,
        courses: { ...s.courses, [key]: {
          subject: test.subject || p.subject, goal: p.goal, isLanguage: !!test.isLanguage, tts: test.tts || '',
          skills: test.skills.map((k, i) => ({ name: k.name, desc: k.desc, mastery: mastery[i], sessions: 0 })),
          placed: true, history: [{ type: 'placement', score: Math.round(correct / r.length * 100), date: Date.now() }],
        } },
        xp: s.xp + 10, dayXp: s.dayXp + 10,
      }));
      setOutcome({ mastery, correct, dialog: a.dialog || [] });
      setPhase('results');
    } catch (e) { setErr(e.message); setPhase('error'); }
  };

  if (phase === 'loading' || phase === 'assessing' || phase === 'error') return (
    <div className="screen">
      <div className="lesson-top"><button onClick={() => go('courses')} aria-label="Quit"><Close /></button></div>
      <div className="loader">
        <span className="kanji">{phase === 'error' ? 'Hmm.' : phase === 'assessing' ? 'Marking.' : 'Test.'}</span>
        {phase === 'error' ? (<>
          <div className="h2">Something went wrong</div>
          <div className="small" style={{ color: 'var(--red)', maxWidth: 320 }}>{err}</div>
          <button className="btn" style={{ maxWidth: 240 }} onClick={test && results.length === test.questions.length ? () => runAssess(results) : load}>Retry</button>
        </>) : (<>
          <div className="h2">{phase === 'assessing' ? `${rival().short} is marking…` : 'Building your test'}</div>
          <div className="small muted">{p.subject}</div>
        </>)}
      </div>
      <Mountains height={170} />
    </div>
  );

  if (phase === 'intro') return (
    <div className="screen">
      <div className="lesson-top"><button onClick={() => go('courses')} aria-label="Quit"><Close /></button></div>
      <div className="q-area" style={{ justifyContent: 'center' }}>
        <div className="eyebrow" style={{ textAlign: 'center' }}>Placement · {test.subject}</div>
        <h1 className="display" style={{ fontSize: 40, textAlign: 'center' }}>5 questions. 5 skills.</h1>
        <Duet size={170} lines={[
          { who: 'fox', text: test.foxIntro || 'Five questions. Let’s see what you really know.' },
          { who: 'goat', text: 'Don’t worry about mistakes — they just tell me where to start teaching you.' },
        ]} interval={3800} />
        <div className="small muted" style={{ marginTop: 6 }}>Skills tested: {test.skills.map(s => s.name).join(' · ')}</div>
      </div>
      <div className="footer"><button className="btn red" onClick={() => setPhase('test')}>Begin</button></div>
    </div>
  );

  if (phase === 'results') {
    const sorted = test.skills.map((s, i) => ({ ...s, m: outcome.mastery[i] })).sort((a, b) => a.m - b.m);
    return (
      <div className="screen">
        <div className="scroll pad" style={{ paddingTop: 22 }}>
          <div className="eyebrow">Your result · {outcome.correct}/{test.questions.length} correct</div>
          <h1 className="display" style={{ fontSize: 40, margin: '8px 0 14px' }}>Your skill map</h1>
          <Duet lines={outcome.dialog} size={150} onDone={() => setTalkDone(true)} interval={3400} />
          <div style={{ height: 18 }} />
          <div style={{ display: 'grid', gap: 10 }}>
            {sorted.map((s, i) => (
              <div key={s.name} className={'skill' + (i === 0 ? ' weak' : '')}>
                {i === 0 && <span className="flag">TRAIN FIRST</span>}
                <Seal text={initials(s.name)} size={42} />
                <span style={{ flex: 1 }}>
                  <span className="h3">{s.name}</span>
                  <div className="bar" style={{ marginTop: 8 }}><i style={{ width: s.m + '%', background: s.m < 40 ? 'var(--red)' : s.m < 70 ? 'var(--gold)' : 'var(--green)' }} /></div>
                </span>
                <span style={{ textAlign: 'right', width: 70 }}><b style={{ font: '800 18px var(--title)' }}>{s.m}</b><span className="lvl muted" style={{ display: 'block' }}>{levelName(s.m)}</span></span>
              </div>
            ))}
          </div>
          <div style={{ height: 20 }} />
        </div>
        <div className="footer" style={{ display: 'grid', gap: 10 }}>
          <button className="btn red" onClick={() => { const i = test.skills.indexOf(test.skills.find(s => s.name === sorted[0].name)); go('home'); setSession({ mode: 'train', skills: [i] }); }}>Train {sorted[0].name}</button>
          {talkDone && <button className="btn ghost-btn" onClick={() => go('home')}>Go to my path</button>}
        </div>
      </div>
    );
  }

  return (
    <div className="screen">
      <div className="lesson-top">
        <button onClick={() => go('courses')} aria-label="Quit"><Close /></button>
        <div className="bar"><i style={{ width: (pos / test.questions.length) * 100 + '%' }} /></div>
        <span className="eyebrow">{pos + 1}/{test.questions.length}</span>
      </div>
      <div className="q-area" key={pos}>
        <span className="tag" style={{ color: 'var(--ink-soft)', alignSelf: 'flex-start' }}>{test.skills[Math.min(pos, test.skills.length - 1)]?.name}</span>
        <QuestionView q={q} answer={answer} setAnswer={setAnswer} bank={bank} tts={test.tts} sound={state.sound} />
      </div>
      <div className="footer" style={{ display: 'flex', gap: 10 }}>
        <button className="btn ghost-btn" style={{ width: 130 }} onClick={() => next(true)}>Don’t know</button>
        <button className="btn" disabled={!isReady(q, answer)} onClick={() => next()}>{pos + 1 < test.questions.length ? 'Next' : 'Finish'}</button>
      </div>
    </div>
  );
}
