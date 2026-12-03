// Skill map for the active subject, weakest first. Train / expand to deeper skills.
import { useState } from 'react';
import { teacher, rival } from '../characters.js';
import TopBar from '../components/TopBar.jsx';
import { Mountains } from '../components/Ink.jsx';
import { Duet } from '../components/Persona.jsx';
import { Close, Bolt, Chevron } from '../components/Icons.jsx';
import { levelName, expand } from '../ai.js';
import Seal, { initials } from '../components/Seal.jsx';

const color = m => (m < 40 ? 'var(--red)' : m < 70 ? 'var(--gold)' : 'var(--green)');

export default function Home({ state, update, course, go, toast, setSession, trainWeakest, playDay, today }) {
  const [pick, setPick] = useState(null);
  const [busy, setBusy] = useState(false);
  if (!course) return null;
  const skills = course.skills.map((s, i) => ({ ...s, i })).sort((a, b) => a.mastery - b.mastery);
  const weakest = skills[0];
  const avg = Math.round(course.skills.reduce((a, s) => a + s.mastery, 0) / course.skills.length);
  const experts = course.skills.filter(s => s.mastery >= 85).length;
  const allExpert = experts === course.skills.length;

  const fox = state.dayLessons === 0
    ? `No training today? Your ${weakest.name} is sitting at ${weakest.mastery}. I’ll be testing it.`
    : allExpert ? 'Fine. You’re an expert… at the easy stuff. Unlock the deeper skills, if you dare.'
    : `${weakest.name} is still only ${weakest.mastery}. Not impressed yet.`;
  const goat = state.dayLessons === 0
    ? `One short session is all it takes. Let’s start with ${weakest.name} together.`
    : `Lovely work — ${state.dayLessons} session${state.dayLessons > 1 ? 's' : ''} today. Keep the streak glowing!`;

  const goDeeper = async () => {
    setBusy(true);
    try {
      const out = await expand(state.model, course);
      const add = (out.skills || []).slice(0, 3).map(k => ({ name: k.name, desc: k.desc, mastery: 15, sessions: 0 }));
      update(s => ({ courses: { ...s.courses, [s.current]: { ...course, skills: [...course.skills, ...add] } } }));
      toast(`${add.length} deeper skills unlocked`);
    } catch (e) { toast(e.message); }
    setBusy(false);
  };

  return (
    <>
      <TopBar state={state} go={go} />
      <div className="scroll" style={{ position: 'relative' }}>
        <div className="unit">
          <div className="eyebrow">{levelName(avg)} · {course.skills.length} skills</div>
          <div className="h2" style={{ marginTop: 6, maxWidth: 270 }}>{course.subject}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 12 }}>
            <div className="bar" style={{ flex: 1, borderColor: 'rgba(255,255,255,.3)', background: 'rgba(255,255,255,.1)' }}><i style={{ width: avg + '%' }} /></div>
            <span className="small" style={{ color: 'rgba(255,255,255,.8)' }}>{avg}%</span>
          </div>
          <div className="small" style={{ marginTop: 6, color: 'rgba(255,255,255,.65)' }}>Expert in {experts}/{course.skills.length} skills · expert = 85+</div>
          <Seal text={initials(weakest.name)} size={58} style={{ position: 'absolute', right: 16, top: 14 }} />
        </div>

        {course.plan && <Journey plan={course.plan} today={today} playDay={playDay} streak={state.streak} />}

        <div className="pad" style={{ display: 'grid', gap: 12, marginTop: 18 }}>
          <Duet lines={[{ who: 'fox', text: fox }, { who: 'goat', text: goat }]} size={150} loop interval={4200} />
          <button className="btn red" onClick={trainWeakest}>Train weakest · {weakest.name}</button>
          <button className="btn ghost-btn" onClick={() => go('chat')}>Ask a doubt · {teacher().short} & {rival().short}</button>
        </div>

        <div className="pad" style={{ display: 'grid', gap: 14, margin: '26px 0 10px' }}>
          <h2 className="eyebrow" style={{ margin: 0, color: 'var(--ink)' }}>Skill path · weakest first</h2>
          {skills.map((s, n) => (
            <button key={s.name} className={'skill' + (n === 0 && !allExpert ? ' weak' : '') + (s.mastery >= 85 ? ' expert' : '')} onClick={() => setPick(s)}>
              {n === 0 && !allExpert && <span className="flag">TRAIN</span>}
              <Seal text={initials(s.name)} size={42} />
              <span style={{ flex: 1, minWidth: 0 }}>
                <span className="h3">{s.name}</span>
                <div className="bar" style={{ marginTop: 8 }}><i style={{ width: s.mastery + '%', background: color(s.mastery) }} /></div>
              </span>
              <span style={{ textAlign: 'right', width: 74 }}>
                <b style={{ font: '800 18px var(--title)' }}>{s.mastery}</b>
                <span className="lvl" style={{ display: 'block', opacity: .7 }}>{levelName(s.mastery)}</span>
              </span>
            </button>
          ))}
          {allExpert && (
            <div className="card" style={{ background: 'var(--ink)', color: '#fff' }}>
              <div className="h2">Expert reached</div>
              <div className="small" style={{ color: 'rgba(255,255,255,.7)', margin: '6px 0 12px' }}>Every skill is 85+. Unlock 3 deeper skills to keep growing.</div>
              <button className="btn red" disabled={busy} onClick={goDeeper}>{busy ? 'Unlocking…' : 'Go deeper'}</button>
            </div>
          )}
        </div>
        <Mountains height={150} />
      </div>

      {pick && (
        <div className="scrim" onClick={() => setPick(null)}>
          <div className="sheet" onClick={e => e.stopPropagation()}>
            <Seal text={initials(pick.name)} size={56} style={{ position: 'absolute', right: 20, top: 18 }} />
            <button onClick={() => setPick(null)} style={{ position: 'absolute', left: 16, top: 16 }} aria-label="Close"><Close size={20} /></button>
            <div style={{ marginTop: 26 }}>
              <div className="eyebrow">{levelName(pick.mastery)} · {pick.mastery}/100 · {pick.sessions || 0} sessions</div>
              <div className="h2" style={{ margin: '8px 0 6px', maxWidth: 300 }}>{pick.name}</div>
              <div className="small muted" style={{ marginBottom: 16 }}>{pick.desc}</div>
              <div style={{ display: 'flex', gap: 10, marginBottom: 18, flexWrap: 'wrap' }}>
                <span className="tag" style={{ color: 'var(--green)' }}>{teacher().short} teaches 3 cards</span>
                <span className="tag" style={{ color: 'var(--red)' }}>{rival().short} asks 5 questions</span>
                <span className="tag" style={{ color: 'var(--gold)', display: 'inline-flex', gap: 4, alignItems: 'center' }}><Bolt size={12} />+25 XP</span>
              </div>
              <button className="btn red" onClick={() => { setSession({ mode: 'train', skills: [pick.i] }); setPick(null); }}>Train this skill</button>
              <button className="btn ghost-btn" style={{ marginTop: 10 }} onClick={() => { setSession({ mode: 'quiz', skills: [pick.i] }); setPick(null); }}>Skip lesson — {rival().short} quiz only <Chevron size={16} /></button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// Week-1 journey: 7 day-nodes on a winding path. Finished = gold, today = pulsing, future = locked.
function Journey({ plan, today, playDay, streak }) {
  const days = plan.days || [];
  const done = days.filter(d => d.done).length;
  const cur = today >= 0 ? days[today] : null;
  return (
    <div className="journey">
      <div className="j-head">
        <div><div className="eyebrow" style={{ color: 'rgba(255,255,255,.7)' }}>Week 1 journey</div>
          <div className="h3" style={{ color: '#fff' }}>{done}/7 days cleared</div></div>
        <div className="j-streak">🔥 {streak}</div>
      </div>
      <div className="j-path">
        {days.map((d, i) => {
          const st = d.done ? 'done' : i === today ? 'now' : 'locked';
          return (
            <button key={i} className={'j-node ' + st + (d.boss ? ' boss' : '')} disabled={st === 'locked'}
              style={{ '--x': `${[0, 38, 62, 38, 0, -38, 0][i]}px` }} onClick={() => playDay(i)}
              aria-label={`Day ${i + 1}: ${d.title}`}>
              {d.done ? '★' : d.boss ? '👑' : st === 'locked' ? '🔒' : i + 1}
              <span className="j-label">Day {i + 1}<br /><b>{d.title}</b></span>
            </button>
          );
        })}
      </div>
      {cur ? (
        <button className="btn red j-go" onClick={() => playDay(today)}>Start day {today + 1}: {cur.title} →</button>
      ) : <div className="j-done">👑 Week 1 conquered! Keep training your skills below.</div>}
      {cur && <div className="j-focus">Today: {cur.focus}</div>}
    </div>
  );
}
