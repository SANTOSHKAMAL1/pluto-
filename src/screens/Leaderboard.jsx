import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { BOTS } from '../data.js';

const COLORS = ['#21464b', '#7c1d25', '#a13d27', '#6f342d', '#4a4144', '#9d262c'];

export default function Leaderboard({ user, state }) {
  const [real, setReal] = useState([]);
  useEffect(() => { api('leaderboard').then(setReal).catch(() => {}); }, []);
  const people = real.filter(r => r.username !== user.username).map((r, i) => ({ name: r.name, xp: r.xp, color: COLORS[i % COLORS.length] }));
  const rows = [...BOTS, ...people, { name: user.name + ' (you)', xp: state.xp, color: '#d62828', me: true }].sort((a, b) => b.xp - a.xp);
  return (
    <div className="scroll">
      <div className="pad" style={{ paddingTop: 26, paddingBottom: 18, borderBottom: '1px solid var(--rule-strong)', position: 'relative', overflow: 'hidden' }}>
        <span className="kanji" style={{ position: 'absolute', right: 18, top: 24, fontSize: 52 }}>Rank.</span>
        <div className="eyebrow">This week</div>
        <h1 className="display" style={{ marginTop: 8 }}>Diamond<br />League</h1>
        <div className="small muted" style={{ marginTop: 10 }}>Real learners on this server + rivals · top 3 are promoted</div>
      </div>
      <div className="pad">
        {rows.map((r, i) => (
          <div key={r.name + i}>
            {i === 3 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0' }}>
                <span style={{ flex: 1, height: 1, background: 'var(--green)' }} />
                <span className="eyebrow" style={{ color: 'var(--green)' }}>Promotion zone</span>
                <span style={{ flex: 1, height: 1, background: 'var(--green)' }} />
              </div>
            )}
            <div className="row" style={r.me ? { background: 'var(--paper-warm)', margin: '0 -20px', padding: '14px 20px', borderLeft: '3px solid var(--red)' } : null}>
              <span style={{ width: 22, font: '800 18px var(--title)', color: i < 3 ? 'var(--green)' : 'var(--ink-mute)' }}>{i + 1}</span>
              {r.me ? <img src="/avatars/sheep.jpg" alt="" className="avatar" style={{ objectFit: 'cover', border: '2px solid var(--red)' }} />
                : <span className="avatar" style={{ background: r.color }}>{r.name[0]}</span>}
              <span className="h3" style={{ flex: 1 }}>{r.name}</span>
              <span style={{ font: '600 15px var(--title)' }}>{r.xp.toLocaleString()} XP</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
