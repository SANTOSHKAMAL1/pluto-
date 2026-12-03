// Choose / switch subject. New subjects go to the 5-question placement test.
import { useState } from 'react';
import { SUBJECTS } from '../data.js';
import { Duet } from '../components/Persona.jsx';
import { Back } from '../components/Icons.jsx';
import { levelName } from '../ai.js';
import Seal, { initials } from '../components/Seal.jsx';

const avg = c => Math.round(c.skills.reduce((a, s) => a + s.mastery, 0) / c.skills.length);

export default function Onboard({ user, state, update, go, course }) {
  const [subject, setSubject] = useState('');
  const [goal, setGoal] = useState('');
  const placed = Object.entries(state.courses).filter(([, c]) => c.placed);

  const start = () => {
    update({ pending: { subject: subject.trim(), goal: goal.trim() } });
    go('placement');
  };

  return (
    <div className="scroll pad auth" style={{ paddingTop: 18 }}>
      {course?.placed && <button onClick={() => go('home')} style={{ display: 'flex', gap: 6, alignItems: 'center' }} className="eyebrow"><Back size={18} />Back</button>}
      <div className="eyebrow" style={{ marginTop: 14 }}>Hello, {user.name}</div>
      <h1 className="display" style={{ margin: '8px 0 12px' }}>What will you<br />master?</h1>
      <Duet size={130} lines={[
        { who: 'goat', text: 'Tell me anything you want to learn — a language, coding, maths, history. I’ll find what you know and teach the rest.' },
        { who: 'fox', text: 'Then I give you five questions. No hints. Let’s see what you actually know.' },
      ]} loop interval={4200} />
      <div style={{ height: 14 }} />
      <input placeholder="e.g. Python programming, Calculus, Spanish" value={subject} onChange={e => setSubject(e.target.value)} />
      <div className="suggest" style={{ margin: '12px 0 16px' }}>
        {SUBJECTS.map(s => (
          <button key={s} className={subject === s ? 'on' : ''} onClick={() => setSubject(s)}>{s}</button>
        ))}
      </div>
      <input placeholder="Your goal (optional) — e.g. crack interviews, travel, exams" value={goal} onChange={e => setGoal(e.target.value)} />
      <button className="btn red" style={{ marginTop: 16 }} disabled={subject.trim().length < 2} onClick={start}>Take the 5-question test</button>

      {placed.length > 0 && (<>
        <h2 className="eyebrow" style={{ margin: '28px 0 10px', color: 'var(--ink)' }}>Your subjects</h2>
        <div style={{ display: 'grid', gap: 10, paddingBottom: 30 }}>
          {placed.map(([k, c]) => (
            <button key={k} className={'skill' + (k === state.current ? ' weak' : '')} onClick={() => { update({ current: k }); go('home'); }}>
              <Seal text={initials(c.subject)} size={42} />
              <span style={{ flex: 1 }}><span className="h3">{c.subject}</span><span className="small muted" style={{ display: 'block' }}>{levelName(avg(c))} · {avg(c)}% mastery</span></span>
              {k === state.current && <span className="tag" style={{ color: 'var(--red)' }}>Active</span>}
            </button>
          ))}
        </div>
      </>)}
    </div>
  );
}
