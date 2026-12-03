// Goat & Fox as big centre-stage characters (Duolingo-style), plus small chat avatars.
import { useEffect, useState } from 'react';
import { PERSONAS } from '../data.js';

const IMG = { goat: '/mascots/goat.png', fox: '/mascots/fox.png', me: '/mascots/sheep.png' };

// small round avatar (chat, cards)
export function Avatar({ who, size = 48, style }) {
  const p = PERSONAS[who];
  return (
    <span className="av" style={{ width: size, height: size, borderColor: p ? p.color : 'var(--ink)', ...style }}>
      <img src={IMG[who] || IMG.me} alt={p ? p.name : 'You'} />
    </span>
  );
}

// one character standing in the centre with a speech bubble above
export function Stage({ who, text, size = 170, style }) {
  const p = PERSONAS[who];
  return (
    <div className="stage-m" style={style}>
      {text && (
        <div className={'bubble-m ' + who} key={text}>
          <span className="who" style={{ color: p.color }}>{p.name}</span>
          {text}
        </div>
      )}
      <div className="mascot" key={who} style={{ height: size }}>
        <img src={IMG[who]} alt={p.name} style={{ height: size }} />
        <span className="ground" />
      </div>
    </div>
  );
}

// Goat & Fox side by side in the centre; the speaker steps forward with the bubble.
// lines: [{ who, text }]. loop=true keeps cycling (home screen).
export function Duet({ lines = [], size = 150, loop = false, onDone, interval = 3200 }) {
  const [n, setN] = useState(0);
  const total = lines.length;
  useEffect(() => { setN(0); }, [total]);
  useEffect(() => {
    if (!total) return;
    if (n >= total - 1 && !loop) { onDone?.(); return; }
    const t = setTimeout(() => setN(x => (x + 1) % total), interval);
    return () => clearTimeout(t);
  }, [n, total, loop]);   // eslint-disable-line
  const line = lines[Math.min(n, total - 1)];
  const speaker = line?.who === 'fox' ? 'fox' : 'goat';
  const tap = () => total && setN(x => (x + 1 < total ? x + 1 : loop ? 0 : x));

  return (
    <div className="duet" onClick={tap}>
      {line ? (
        <div className={'bubble-m ' + speaker + ' to-' + speaker} key={n}>
          <span className="who" style={{ color: PERSONAS[speaker].color }}>{PERSONAS[speaker].name}</span>
          {line.text}
        </div>
      ) : <div className="bubble-m goat to-goat"><div className="typing"><i /><i /><i /></div></div>}
      <div className="duet-row">
        {['goat', 'fox'].map(w => (
          <div key={w} className={'mascot ' + (line && w === speaker ? 'on' : 'off')} style={{ height: size }}>
            <img src={IMG[w]} alt={PERSONAS[w].name} style={{ height: size }} />
            <span className="ground" />
          </div>
        ))}
      </div>
      {total > 1 && (
        <div className="dots">{lines.map((_, i) => <i key={i} className={i === n ? 'on' : ''} />)}</div>
      )}
    </div>
  );
}

// kept for chat-style lines (Den chat)
export function Speech({ who, text, small, style }) {
  const p = PERSONAS[who];
  if (!text) return null;
  return (
    <div className={'speech-row ' + who} style={style}>
      <Avatar who={who} size={small ? 42 : 52} />
      <div className="say">
        <span className="who" style={{ color: p.color }}>{p.name}</span>
        {text}
      </div>
    </div>
  );
}

// backwards-compatible: dialogue rendered as a Duet
export function Dialog({ lines = [], onDone, size = 140 }) {
  return <Duet lines={lines} onDone={onDone} size={size} interval={3000} />;
}
