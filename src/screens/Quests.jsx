import { BADGES } from '../data.js';
import { teacher, rival } from '../characters.js';
import { Back, Bolt } from '../components/Icons.jsx';
import Seal from '../components/Seal.jsx';

export default function Quests({ state, go, tab }) {
  const daily = [
    ['Earn 10 XP', state.dayXp, 10],
    ['Complete your next 2 lessons', state.dayLessons, 2],
    ['Spend 15 minutes learning', state.dayMinutes, 15],
  ];
  const doneToday = daily.filter(([, v, m]) => v >= m).length;
  const hoursLeft = 24 - new Date().getHours();

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '16px 20px 0' }}>
        <button onClick={() => go('profile')} aria-label="Back"><Back /></button>
        <span className="eyebrow">Profile</span>
      </div>
      <div className="tabs" style={{ marginTop: 10 }}>
        <button className={tab === 'quests' ? 'on' : ''} onClick={() => go('quests')}>QUESTS</button>
        <button className={tab === 'badges' ? 'on' : ''} onClick={() => go('badges')}>BADGES</button>
      </div>

      {tab === 'quests' ? (
        <div className="scroll pad">
          <div className="card" style={{ marginTop: 20, background: 'var(--ink)', color: '#fff', position: 'relative', overflow: 'hidden' }}>
            <span className="kanji" style={{ position: 'absolute', right: 16, top: 16, fontSize: 40 }}>{rival().short}.</span>
            <span className="tag" style={{ color: 'var(--sakura)' }}>Monthly challenge</span>
            <div className="h2" style={{ margin: '12px 0 4px', maxWidth: 240 }}>Outsmart {rival().name}</div>
            <div className="small" style={{ color: 'rgba(255,255,255,.7)', marginBottom: 12 }}>Complete 25 quests</div>
            <div className="bar" style={{ borderColor: 'rgba(255,255,255,.3)', background: 'rgba(255,255,255,.1)' }}><i style={{ width: `${((14 + doneToday) / 25) * 100}%` }} /></div>
            <div className="small" style={{ marginTop: 6, textAlign: 'right' }}>{14 + doneToday} / 25</div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', margin: '26px 0 6px' }}>
            <h2 className="eyebrow" style={{ margin: 0, color: 'var(--ink)' }}>Daily quests</h2>
            <span className="eyebrow" style={{ color: 'var(--red)' }}>{hoursLeft} hours left</span>
          </div>
          {daily.map(([t, v, m]) => (
            <div key={t} className="row" style={{ display: 'block' }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10 }}>
                <Bolt size={20} /><span className="h3" style={{ flex: 1 }}>{t}</span>
                {v >= m && <span className="tag" style={{ color: 'var(--green)' }}>Done</span>}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div className="bar green" style={{ flex: 1 }}><i style={{ width: `${Math.min(100, (v / m) * 100)}%` }} /></div>
                <span className="small muted" style={{ width: 52, textAlign: 'right' }}>{Math.min(v, m)} / {m}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="scroll pad">
          <h2 className="eyebrow" style={{ margin: '22px 0 12px', color: 'var(--ink)' }}>2026</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, paddingBottom: 24 }}>
            {BADGES.map(b => {
              const got = b.test(state);
              return (
                <div key={b.name} className="card" style={{ textAlign: 'center', padding: '22px 10px', opacity: got ? 1 : .4 }}>
                  <Seal text={b.mark} size={56} />
                  <div className="h3" style={{ marginTop: 10 }}>{b.name}</div>
                  <div className="small muted">{got ? 'Earned' : 'Locked'}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
