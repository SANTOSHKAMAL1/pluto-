import { Flame, Gem, Heart } from './Icons.jsx';
import Seal, { initials } from './Seal.jsx';

export default function TopBar({ state, go }) {
  const c = state.courses[state.current];
  return (
    <div className="topbar">
      <button className="course-chip" onClick={() => go('courses')} title="Switch subject" style={{ minWidth: 0 }}>
        <Seal size={28} text={initials(c?.subject || 'K')} />
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 150 }}>{c?.subject || 'Choose subject'}</span>
      </button>
      <span style={{ flex: 1 }} />
      <span className="stat"><Flame size={20} />{state.streak}</span>
      <span className="stat"><Gem size={20} />{state.gems}</span>
      <span className="stat"><Heart size={20} />{state.hearts}</span>
    </div>
  );
}
