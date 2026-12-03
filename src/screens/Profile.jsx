import { BADGES } from '../data.js';
import { teacher, rival } from '../characters.js';
import { Gear, Flame, Bolt, Trophy, Gem, Chevron } from '../components/Icons.jsx';
import { Mountains } from '../components/Ink.jsx';
import Seal, { initials } from '../components/Seal.jsx';
import { levelName, PROFILE_FIELDS, FIELD_LABEL } from '../ai.js';

const avgOf = c => Math.round(c.skills.reduce((a, s) => a + s.mastery, 0) / c.skills.length);

export default function Profile({ user, state, update, course, go }) {
  const p = state.profile || {};
  const courses = Object.entries(state.courses).filter(([, c]) => c.placed);
  const sessions = courses.reduce((a, [, c]) => a + (c.history?.length || 0), 0);
  const stats = [
    [<Flame size={22} />, state.streak, 'Day streak'],
    [<Bolt size={22} />, state.xp.toLocaleString(), 'Total XP'],
    [<Trophy size={22} style={{ color: 'var(--ink)' }} />, sessions, 'Sessions'],
    [<Gem size={22} />, course ? levelName(avgOf(course)) : '—', 'Current level'],
  ];
  const editInChat = () => { update({ chatDraft: `@${teacher().short} please update my profile: ` }); go('chat'); };

  return (
    <div className="scroll">
      <div style={{ position: 'relative', background: 'var(--paper-warm)', height: 190, overflow: 'hidden' }}>
        <Mountains height={190} style={{ position: 'absolute', bottom: 0 }} />
        <button onClick={() => go('settings')} style={{ position: 'absolute', right: 16, top: 16 }} aria-label="Settings"><Gear size={26} /></button>
        <span className="kanji" style={{ position: 'absolute', right: 64, top: 22, fontSize: 40 }}>Me.</span>
        <img src="/mascots/sheep.png" alt="" style={{ position: 'absolute', left: 16, bottom: 0, height: 170 }} />
      </div>
      <div className="pad" style={{ paddingTop: 16 }}>
        <h1 className="h2">{p.name || user.name}</h1>
        <div className="small muted" style={{ marginTop: 4 }}>@{user.username}{p.role ? ` · ${p.role}` : ''}</div>

        <div className="card profile-card" style={{ marginTop: 16 }}>
          <div style={{ display: 'flex', alignItems: 'baseline' }}>
            <div className="eyebrow" style={{ flex: 1, color: 'var(--ink)' }}>About me</div>
            <button className="link" onClick={editInChat}>Edit in chat</button>
          </div>
          {PROFILE_FIELDS.filter(k => p[k]).length === 0 && <div className="small muted" style={{ marginTop: 8 }}>No profile yet — tell {teacher().short} about yourself in Chat.</div>}
          {PROFILE_FIELDS.filter(k => p[k]).map(k => (
            <div key={k} className="row" style={{ padding: '8px 0' }}><span className="small muted" style={{ width: 110 }}>{FIELD_LABEL[k]}</span><b style={{ flex: 1 }}>{p[k]}</b></div>
          ))}
          <div className="small muted" style={{ marginTop: 6 }}>Your profile changes only through chat — e.g. “@{teacher().short} change my level to intermediate”.</div>
        </div>

        <h2 className="eyebrow" style={{ margin: '24px 0 12px', color: 'var(--ink)' }}>Overview</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {stats.map(([icon, v, k]) => (
            <div key={k} className="card" style={{ display: 'flex', gap: 10, alignItems: 'center', padding: 14 }}>
              {icon}
              <div><div style={{ font: '800 20px var(--title)' }}>{v}</div><div className="small muted">{k}</div></div>
            </div>
          ))}
        </div>

        <h2 className="eyebrow" style={{ margin: '26px 0 6px', color: 'var(--ink)' }}>Subjects</h2>
        {courses.map(([k, c]) => (
          <div key={k} className="row">
            <Seal text={initials(c.subject)} size={34} />
            <span style={{ flex: 1 }}><span className="h3">{c.subject}</span>
              <div className="bar" style={{ marginTop: 6 }}><i style={{ width: avgOf(c) + '%' }} /></div></span>
            <span className="lvl" style={{ width: 80, textAlign: 'right' }}>{levelName(avgOf(c))}<br /><span className="muted">{avgOf(c)}%</span></span>
          </div>
        ))}
        <button className="btn ghost-btn" style={{ marginTop: 10 }} onClick={() => go('courses')}>+ Add a subject</button>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', margin: '26px 0 12px' }}>
          <h2 className="eyebrow" style={{ margin: 0, color: 'var(--ink)' }}>Achievements</h2>
          <button className="link" onClick={() => go('badges')}>View all</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
          {BADGES.slice(0, 6).map(b => {
            const got = b.test(state);
            return (
              <div key={b.name} className="card" style={{ textAlign: 'center', padding: '14px 6px', opacity: got ? 1 : .35 }}>
                <Seal text={b.mark} size={40} />
                <div className="small" style={{ marginTop: 8, lineHeight: 1.25 }}>{b.name}</div>
              </div>
            );
          })}
        </div>

        <div style={{ margin: '22px 0 30px' }}>
          {[['quests', 'Quests', 'Daily and monthly challenges'], ['feed', 'Feed', 'News, tips and friend suggestions']].map(([id, t, s]) => (
            <button key={id} className="row" style={{ width: '100%', textAlign: 'left' }} onClick={() => go(id)}>
              <Seal text={t[0]} size={32} />
              <span style={{ flex: 1 }}><span className="h3">{t}</span><span className="small muted" style={{ display: 'block' }}>{s}</span></span>
              <Chevron size={18} style={{ color: 'var(--ink-mute)' }} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
