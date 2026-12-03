import { Chevron } from '../components/Icons.jsx';

const MODELS = [
  ['openai/gpt-oss-120b', 'GPT-OSS 120B (default · best)'],
  ['openai/gpt-oss-20b', 'GPT-OSS 20B (fast)'],
  ['llama-3.3-70b-versatile', 'Llama 3.3 70B'],
  ['qwen/qwen3-32b', 'Qwen 3 32B'],
];

export default function Settings({ user, state, update, course, go, toast, logout }) {
  const removeCourse = () => {
    if (!course || !confirm(`Delete "${course.subject}" and its progress?`)) return;
    update(s => {
      const courses = { ...s.courses }; delete courses[s.current];
      const next = Object.keys(courses).find(k => courses[k].placed) || '';
      return { courses, current: next };
    });
    go('courses');
  };
  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', padding: '18px 20px', borderBottom: '1px solid var(--rule-strong)' }}>
        <h1 className="h2" style={{ flex: 1 }}>Settings</h1>
        <button className="link" onClick={() => go('profile')}>Done</button>
      </div>
      <div className="scroll pad">
        <h2 className="eyebrow" style={{ margin: '22px 0 0', color: 'var(--ink)' }}>Learning</h2>
        <button className="row" style={{ width: '100%', textAlign: 'left' }} onClick={() => go('courses')}>
          <span style={{ flex: 1 }}>Subject: <b>{course?.subject || '—'}</b><span className="small muted" style={{ display: 'block' }}>Switch or add a subject (new subjects start with the 5-question test)</span></span>
          <Chevron size={18} style={{ color: 'var(--ink-mute)' }} />
        </button>
        <div className="field" style={{ flexDirection: 'row', alignItems: 'center' }}>
          <span style={{ flex: 1 }}>Sound & pronunciation</span>
          <div className="seg" style={{ width: 120 }}>
            <button className={state.sound ? 'on' : ''} onClick={() => update({ sound: true })}>ON</button>
            <button className={!state.sound ? 'on' : ''} onClick={() => update({ sound: false })}>OFF</button>
          </div>
        </div>
        <div className="field">
          <span className="small muted">Fox attitude</span>
          <div className="seg">
            <button className={state.foxMode !== 'playful' ? 'on' : ''} onClick={() => update({ foxMode: 'savage' })}>SAVAGE · SWEARS</button>
            <button className={state.foxMode === 'playful' ? 'on' : ''} onClick={() => update({ foxMode: 'playful' })}>PLAYFUL</button>
          </div>
        </div>
        <label className="field">
          <span className="small muted">AI model (Groq)</span>
          <select value={state.model} onChange={e => update({ model: e.target.value })}>
            {MODELS.map(([v, n]) => <option key={v} value={v}>{n}</option>)}
          </select>
        </label>

        <h2 className="eyebrow" style={{ margin: '28px 0 0', color: 'var(--ink)' }}>Account</h2>
        <div className="row"><span style={{ flex: 1 }}>Signed in as</span><b>@{user.username}</b></div>
        {['Notifications', 'Privacy settings', 'Help centre', 'Feedback'].map(r => (
          <button key={r} className="row" style={{ width: '100%', textAlign: 'left' }} onClick={() => toast(`${r} — coming in a later build`)}>
            <span style={{ flex: 1 }}>{r}</span><Chevron size={18} style={{ color: 'var(--ink-mute)' }} />
          </button>
        ))}

        <div style={{ display: 'grid', gap: 10, margin: '24px 0 10px' }}>
          {course && <button className="btn ghost-btn" onClick={removeCourse}>Delete this subject</button>}
          <button className="btn red" onClick={logout}>Log out</button>
        </div>
        <div className="eyebrow" style={{ display: 'flex', gap: 16, justifyContent: 'center', padding: '10px 0 30px' }}>
          <span>Terms</span><span>Privacy</span><span>Build 10</span>
        </div>
      </div>
    </>
  );
}
