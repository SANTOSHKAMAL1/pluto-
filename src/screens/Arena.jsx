// Practice hub: Fox's Arena (hard), Goat's review (gentle), mistake hunt, Ask Goat.
import TopBar from '../components/TopBar.jsx';
import { teacher, rival } from '../characters.js';
import { Stage, Avatar } from '../components/Persona.jsx';
import Seal from '../components/Seal.jsx';

export default function Arena({ state, course, go, toast, setSession }) {
  if (!course) return null;
  const idx = course.skills.map((s, i) => i);
  const weakest3 = [...idx].sort((a, b) => course.skills[a].mastery - course.skills[b].mastery).slice(0, 3);
  const mistakes = state.mistakes.filter(m => m.course === state.current);
  const mistakeSkills = [...new Set(mistakes.map(m => course.skills.findIndex(s => s.name === m.skill)).filter(i => i >= 0))];

  return (
    <>
      <TopBar state={state} go={go} />
      <div className="scroll pad">
        <div style={{ position: 'relative', padding: '24px 0 6px' }}>
          <span className="kanji" style={{ position: 'absolute', right: 0, top: 22, fontSize: 52 }}>Duel.</span>
          <div className="eyebrow">Arena</div>
          <h1 className="display" style={{ marginTop: 8 }}>Prove it</h1>
        </div>

        <div className="card" style={{ marginTop: 16, background: 'var(--ink)', color: '#fff', position: 'relative', overflow: 'hidden' }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <Avatar who="fox" size={64} />
            <div><span className="tag" style={{ color: 'var(--sakura)' }}>Hard · +30 XP</span><div className="h2" style={{ marginTop: 8 }}>{rival().name}’s Arena</div></div>
          </div>
          <div className="small" style={{ color: 'rgba(255,255,255,.75)', margin: '12px 0 14px' }}>6 tricky questions on your 3 weakest skills: {weakest3.map(i => course.skills[i].name).join(', ')}.</div>
          <button className="btn red" onClick={() => setSession({ mode: 'arena', skills: weakest3 })}>Enter the arena</button>
        </div>

        <div className="card" style={{ marginTop: 12 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <Avatar who="goat" size={56} />
            <div><div className="eyebrow">Gentle · +15 XP</div><div className="h3" style={{ marginTop: 4 }}>{teacher().short}’s review of all skills</div></div>
          </div>
          <button className="btn" style={{ marginTop: 14 }} onClick={() => setSession({ mode: 'review', skills: idx.slice(0, 6) })}>Review now</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 12 }}>
          <button className="card" style={{ textAlign: 'left' }} onClick={() => mistakes.length ? setSession({ mode: 'mistakes', skills: mistakeSkills.length ? mistakeSkills.slice(0, 4) : [weakest3[0]] }) : toast('No mistakes saved yet')}>
            <Seal text="M" size={36} />
            <div className="h3" style={{ marginTop: 6 }}>Mistake hunt</div>
            <div className="small muted">{mistakes.length} saved</div>
          </button>
          <button className="card" style={{ textAlign: 'left' }} onClick={() => go('chat')}>
            <Seal text="?" size={36} />
            <div className="h3" style={{ marginTop: 6 }}>Chat</div>
            <div className="small muted">{`Tag @${teacher().short} or @${rival().short}`}</div>
          </button>
        </div>
        <div style={{ margin: '20px 0 26px' }}>
          <Stage who="fox" size={140} text={mistakes.length > 3 ? `${mistakes.length} mistakes on file. I remember every one.` : 'The arena is where expertise is earned, not given.'} />
        </div>
      </div>
    </>
  );
}
