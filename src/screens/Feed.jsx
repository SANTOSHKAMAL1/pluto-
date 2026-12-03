import { FEED, FRIENDS } from '../data.js';
import { Back } from '../components/Icons.jsx';
import Seal from '../components/Seal.jsx';

const COLORS = ['#7c1d25', '#21464b', '#a13d27', '#6f342d', '#4a4144', '#9d262c', '#202020'];

export default function Feed({ state, update, go, toast, trainWeakest }) {
  const follow = n => update(s => ({ following: s.following.includes(n) ? s.following.filter(x => x !== n) : [...s.following, n] }));
  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '16px 20px', borderBottom: '1px solid var(--rule-strong)' }}>
        <button onClick={() => go('profile')} aria-label="Back"><Back /></button>
        <h1 className="h2" style={{ flex: 1 }}>Feed</h1>
        <Seal text="N" size={34} />
      </div>
      <div className="scroll">
        {FEED.slice(0, 2).map(f => <Post key={f.text} f={f} toast={toast} go={go} trainWeakest={trainWeakest} />)}

        <div className="pad" style={{ padding: '22px 20px 6px' }}><h2 className="eyebrow" style={{ margin: 0, color: 'var(--ink)' }}>Friend suggestions</h2></div>
        <div style={{ display: 'flex', gap: 10, overflowX: 'auto', padding: '8px 20px 22px', scrollbarWidth: 'none' }}>
          {FRIENDS.map(([n, s], i) => {
            const on = state.following.includes(n);
            return (
              <div key={n} className="card" style={{ minWidth: 150, textAlign: 'center', padding: 14 }}>
                <span className="avatar" style={{ background: COLORS[i % COLORS.length], margin: '0 auto 8px', width: 56, height: 56, fontSize: 22 }}>{n[0]}</span>
                <div className="h3">{n}</div>
                <div className="small muted" style={{ minHeight: 38, marginTop: 2 }}>{s}</div>
                <button className={'btn' + (on ? ' ghost-btn' : ' red')} style={{ height: 38, fontSize: 13 }} onClick={() => follow(n)}>{on ? 'Following' : 'Follow'}</button>
              </div>
            );
          })}
        </div>

        {FEED.slice(2).map(f => <Post key={f.text} f={f} toast={toast} go={go} trainWeakest={trainWeakest} />)}
        <div style={{ height: 20 }} />
      </div>
    </>
  );
}

function Post({ f, toast, go, trainWeakest }) {
  return (
    <article style={{ padding: '18px 20px', borderBottom: '1px solid var(--rule)' }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10 }}>
        <span className="tag" style={{ color: f.tag === 'Fox' ? 'var(--red)' : f.tag === 'Goat' ? 'var(--green)' : 'var(--ink-soft)' }}>{f.tag}</span>
        <span className="small muted">{f.age}</span>
      </div>
      <p style={{ margin: '0 0 14px', fontSize: 16, lineHeight: 1.5 }}>{f.text}</p>
      <button className="link" onClick={() => f.train ? trainWeakest() : f.arena ? go('arena') : toast('Coming in a later build')}>{f.cta} →</button>
    </article>
  );
}
