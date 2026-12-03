// Build 12: first-run journey. Name -> meet the cast (slider) -> pick a good teacher and an evil rival
// -> what to learn -> level -> daily goal -> AI builds a 7-day plan. Characters greet you out loud.
import { useEffect, useRef, useState } from 'react';
import { CHARACTERS, GOOD, EVIL, isUnlocked, speakAs, hush, setCast, speakingNow, onSpeaking } from '../characters.js';
import { SoundWaves } from '../components/Persona.jsx';
import { planWeek } from '../ai.js';
import { courseKey } from '../store.js';

const TOPICS = [
  ['🐍', 'Python programming'], ['🌐', 'Web development'], ['🤖', 'Machine learning'], ['🗄️', 'SQL & databases'],
  ['➗', 'Mathematics'], ['⚛️', 'Physics'], ['🧪', 'Chemistry'], ['🧬', 'Biology'],
  ['🇬🇧', 'English grammar'], ['🇪🇸', 'Spanish'], ['🇫🇷', 'French'], ['🇯🇵', 'Japanese'],
  ['📜', 'World history'], ['💰', 'Personal finance'], ['📊', 'Financial accounting'], ['🎤', 'Public speaking'],
];
const LEVELS = [
  ['beginner', 'Beginner', 'I’m new to this', '🌱'],
  ['intermediate', 'Intermediate', 'I know the basics', '🌿'],
  ['expert', 'Expert', 'I want the hard stuff', '🌳'],
];
const GOALS = [[5, 'Casual', '🙂'], [10, 'Regular', '🔥'], [15, 'Serious', '💪'], [20, 'Intense', '🚀']];
const STEPS = ['name', 'cast', 'teacher', 'rival', 'learn', 'level', 'goal', 'plan'];
const ALL = Object.values(CHARACTERS);

export default function Welcome({ user, state, update, go }) {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [name, setName] = useState(state.profile?.name || user.name || '');
  const [slide, setSlide] = useState(0);
  const [good, setGood] = useState(state.teacher || '');
  const [evil, setEvil] = useState(state.rival || '');
  const [subject, setSubject] = useState('');
  const [other, setOther] = useState('');
  const [level, setLevel] = useState('');
  const [minutes, setMinutes] = useState(10);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [plan, setPlan] = useState(null);
  const touch = useRef(null);
  const [talker, setTalker] = useState(speakingNow());
  useEffect(() => onSpeaking(setTalker), []);
  const first = (name.trim().split(/\s+/)[0] || 'friend');
  const learn = (other.trim() || subject).trim();
  const id = STEPS[step];

  useEffect(() => () => hush(), []);
  useEffect(() => { if (good && evil) setCast(good, evil); }, [good, evil]);

  const move = d => { hush(); setDir(d); setStep(s => Math.max(0, Math.min(STEPS.length - 1, s + d))); };
  const sayHi = c => speakAs(c.id, c.hello(first), { force: true });

  // cast slider: greet whoever is in front
  useEffect(() => { if (id === 'cast') sayHi(ALL[slide]); }, [slide, id]);   // eslint-disable-line
  const swipe = d => setSlide(s => (s + d + ALL.length) % ALL.length);

  const canNext = { name: name.trim().length >= 2, cast: true, teacher: !!good, rival: !!evil, learn: learn.length >= 2, level: !!level, goal: !!minutes, plan: !!plan }[id];

  const build = async () => {
    setBusy(true); setErr('');
    try {
      setCast(good, evil);
      const p = await planWeek(state.model, { subject: learn, level, minutes, name: first });
      setPlan(p);
      speakAs(good, p.goat || `${first}, your first week is ready!`, { force: true });
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  useEffect(() => { if (id === 'plan' && !plan && !busy) build(); }, [id]);   // eslint-disable-line

  const start = () => {
    const key = courseKey(plan.subject);
    const today = new Date().toISOString().slice(0, 10);
    update(s => ({
      teacher: good, rival: evil, dailyGoal: minutes,
      profile: { ...(s.profile || {}), name: name.trim(), learn: plan.subject, level, time: `${minutes} min/day`, done: true, updated: Date.now() },
      current: key,
      courses: { ...s.courses, [key]: {
        subject: plan.subject, goal: '', isLanguage: plan.isLanguage, tts: plan.tts,
        skills: plan.skills, placed: true, history: [],
        plan: { start: today, level, days: plan.days, intro: { goat: plan.goat, fox: plan.fox } },
      } },
    }));
    hush();
    go('home');
  };

  const Pick = ({ list, value, set, side }) => (
    <div className="pick-grid">
      {list.map(c => {
        const open = isUnlocked(c, state);
        return (
          <button key={c.id} type="button" disabled={!open}
            className={'pick ' + side + (value === c.id ? ' on' : '') + (open ? '' : ' locked') + (talker === c.id ? ' talking' : '')}
            style={{ '--c': c.color }}
            onClick={() => { set(c.id); sayHi(c); }}>
            <span className="talk-wrap">{talker === c.id && <SoundWaves color={c.color} />}<img src={c.img} alt="" /></span>
            <b>{c.name}</b>
            <small>{open ? c.tag : `🔒 Unlocks after day ${c.unlockDay}`}</small>
            {value === c.id && <span className="pick-check">✓</span>}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className={'welcome w-' + id}>
      <div className="w-top">
        {step > 0 ? <button className="w-back" onClick={() => move(-1)} aria-label="Back">←</button> : <span style={{ width: 36 }} />}
        <div className="w-dots">{STEPS.map((s, i) => <i key={s} className={i < step ? 'done' : i === step ? 'on' : ''} />)}</div>
        <span className="w-step">{step + 1}/{STEPS.length}</span>
      </div>

      <div className={'w-body ' + (dir > 0 ? 'fwd' : 'bwd')} key={id}>
        {id === 'name' && (<>
          <div className="w-hero-row">
            <img src="/mascots/goat.png" alt="" className="w-float a" />
            <img src="/mascots/witch.svg" alt="" className="w-float b" />
            <img src="/mascots/cow.svg" alt="" className="w-float c" />
          </div>
          <h1 className="w-title">Welcome to <em>Pluto</em></h1>
          <p className="w-sub">Heroes and villains are waiting. What should they call you?</p>
          <input className="w-input" autoFocus value={name} maxLength={30} placeholder="Your name" onChange={e => setName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && canNext && move(1)} />
        </>)}

        {id === 'cast' && (<>
          <h1 className="w-title">Meet the cast, {first}</h1>
          <p className="w-sub">Swipe through. Tap 🔊 to hear them.</p>
          <div className="slider" onTouchStart={e => { touch.current = e.touches[0].clientX; }}
            onTouchEnd={e => { const d = e.changedTouches[0].clientX - (touch.current ?? 0); if (Math.abs(d) > 40) swipe(d < 0 ? 1 : -1); }}>
            <button className="sl-arrow l" onClick={() => swipe(-1)} aria-label="Previous">‹</button>
            {(() => { const c = ALL[slide]; const open = isUnlocked(c, state); return (
              <div className={'sl-card ' + c.side + (talker === c.id ? ' talking' : '')} key={c.id} style={{ '--c': c.color }}>
                <span className={'sl-side ' + c.side}>{c.side === 'good' ? '✦ Hero' : '☠ Villain'}</span>
                <span className="talk-wrap">{talker === c.id && <SoundWaves color={c.color} />}<img src={c.img} alt={c.name} className={open ? '' : 'dim'} /></span>
                <h2>{c.name}</h2>
                <div className="sl-tag">{c.tag}</div>
                <p>{c.vibe}</p>
                <div className="sl-say">“{c.hello(first)}”</div>
                {open ? <button className="sl-hear" onClick={() => sayHi(c)}>🔊 Hear {c.short}</button>
                  : <div className="sl-lock">🔒 Unlocks after day {c.unlockDay} of your journey</div>}
              </div>
            ); })()}
            <button className="sl-arrow r" onClick={() => swipe(1)} aria-label="Next">›</button>
          </div>
          <div className="sl-dots">{ALL.map((c, i) => <i key={c.id} className={i === slide ? 'on' : ''} onClick={() => setSlide(i)} />)}</div>
        </>)}

        {id === 'teacher' && (<>
          <h1 className="w-title">Choose your <em className="good">hero</em></h1>
          <p className="w-sub">Your teacher explains everything and answers your doubts.</p>
          <Pick list={GOOD} value={good} set={setGood} side="good" />
        </>)}

        {id === 'rival' && (<>
          <h1 className="w-title">Choose your <em className="evil">villain</em></h1>
          <p className="w-sub">Your rival asks the questions — and never lets a mistake go.</p>
          <Pick list={EVIL} value={evil} set={setEvil} side="evil" />
        </>)}

        {id === 'learn' && (<>
          <h1 className="w-title">What do you want to learn?</h1>
          <p className="w-sub">Pick one, or type anything at all.</p>
          <div className="topic-grid">
            {TOPICS.map(([e, t]) => (
              <button key={t} className={'topic' + (subject === t && !other ? ' on' : '')} onClick={() => { setSubject(t); setOther(''); }}>
                <span>{e}</span>{t}
              </button>
            ))}
          </div>
          <input className="w-input small" value={other} placeholder="✏️ Something else… e.g. Guitar chords, React, GST" onChange={e => setOther(e.target.value)} />
        </>)}

        {id === 'level' && (<>
          <h1 className="w-title">How good are you at <em>{learn}</em>?</h1>
          <p className="w-sub">{CHARACTERS[good]?.name} will start you at the right spot.</p>
          <div className="choice-col">
            {LEVELS.map(([k, t, d, e]) => (
              <button key={k} className={'choice' + (level === k ? ' on' : '')} onClick={() => setLevel(k)}>
                <span className="ce">{e}</span><span><b>{t}</b><small>{d}</small></span>
              </button>
            ))}
          </div>
        </>)}

        {id === 'goal' && (<>
          <h1 className="w-title">Pick a daily goal</h1>
          <p className="w-sub">Show up every day to keep your 🔥 streak — and unlock new characters.</p>
          <div className="choice-col">
            {GOALS.map(([m, t, e]) => (
              <button key={m} className={'choice' + (minutes === m ? ' on' : '')} onClick={() => setMinutes(m)}>
                <span className="ce">{e}</span><span><b>{t}</b><small>{m} min a day</small></span>
              </button>
            ))}
          </div>
        </>)}

        {id === 'plan' && (<>
          <div className="w-duo">
            <img src={CHARACTERS[good]?.img} alt="" className={'w-float a' + (talker === good ? ' talking-img' : '')} />
            <span className="vs">VS</span>
            <img src={CHARACTERS[evil]?.img} alt="" className={'w-float b' + (talker === evil ? ' talking-img' : '')} />
          </div>
          {busy && (<>
            <h1 className="w-title">Building your week…</h1>
            <p className="w-sub">{CHARACTERS[good]?.name} is planning lessons. {CHARACTERS[evil]?.name} is sharpening questions.</p>
            <div className="w-spin"><i /><i /><i /></div>
          </>)}
          {err && (<>
            <h1 className="w-title">Hmm, that didn’t work</h1>
            <p className="w-sub" style={{ color: 'var(--red)' }}>{err}</p>
            <button className="btn" onClick={build}>Try again</button>
          </>)}
          {plan && (<>
            <h1 className="w-title">Your first week of <em>{plan.subject}</em></h1>
            <div className="w-quote good">“{plan.goat}”</div>
            <ol className="w-week">
              {plan.days.map((d, i) => (
                <li key={i} className={i === 0 ? 'open' : ''}>
                  <span className="wk-n">{d.boss ? '👑' : i + 1}</span>
                  <span><b>{d.title}</b><small>{d.focus}</small></span>
                  {i === 0 ? <span className="wk-tag">Today</span> : <span className="wk-lock">🔒</span>}
                </li>
              ))}
            </ol>
            <div className="w-quote evil">“{plan.fox}”</div>
          </>)}
        </>)}
      </div>

      <div className="w-foot">
        {id === 'plan'
          ? <button className="btn red big" disabled={!plan} onClick={start}>Start day 1 →</button>
          : <button className="btn red big" disabled={!canNext} onClick={() => move(1)}>{id === 'goal' ? 'Build my week →' : 'Continue →'}</button>}
      </div>
    </div>
  );
}
