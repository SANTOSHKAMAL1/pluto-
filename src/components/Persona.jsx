// Goat & Fox as big centre-stage characters (Duolingo-style), plus small chat avatars.
import { useEffect, useState } from 'react';
import { PERSONAS } from '../data.js';
import { speakAs, useTalking } from '../characters.js';
import Md, { cleanReply } from './Md.jsx';

const IMG = new Proxy({}, { get: (_, who) => (who === 'goat' || who === 'fox' ? PERSONAS[who].img : '/avatars/sheep.jpg') });

// tap-to-hear button for any line
export function Hear({ who, text, style }) {
  if (!text) return null;
  return <button type="button" className="hear" aria-label="Hear it" style={style} onClick={e => { e.stopPropagation(); speakAs(who, text, { force: true }); }}>🔊</button>;
}

// small round avatar (chat, cards)
export function Avatar({ who, size = 48, style }) {
  const p = PERSONAS[who];
  const talking = useTalking(who === 'me' ? null : who);
  return (
    <span className={'av' + (talking ? ' talking' : '')} style={{ width: size, height: size, borderColor: p ? p.color : 'var(--ink)', ...style }}>
      <img src={IMG[who] || IMG.me} alt={p ? p.name : 'You'} />
    </span>
  );
}

// one character standing in the centre with a speech bubble above
export function Stage({ who, text, size = 170, style, talk = true }) {
  const p = PERSONAS[who];
  useEffect(() => { if (talk && text) speakAs(who, text); }, [who, text, talk]);
  const talking = useTalking(who);
  return (
    <div className={'stage-m' + (talking ? ' talking' : '')} style={style}>
      {text && (
        <div className={'bubble-m ' + who} key={text}>
          <span className="who" style={{ color: p.color }}>{p.name}</span>
          {text}
          <Hear who={who} text={text} />
        </div>
      )}
      <div className={'mascot' + (talking ? ' talking' : '')} key={who} style={{ height: size }}>
        {talking && <SoundWaves color={p.color} />}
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
  const goatTalk = useTalking('goat'), foxTalk = useTalking('fox');

  return (
    <div className="duet" onClick={tap}>
      {line ? (
        <div className={'bubble-m ' + speaker + ' to-' + speaker} key={n}>
          <span className="who" style={{ color: PERSONAS[speaker].color }}>{PERSONAS[speaker].name}</span>
          {line.text}
          <Hear who={speaker} text={line.text} />
        </div>
      ) : <div className="bubble-m goat to-goat"><div className="typing"><i /><i /><i /></div></div>}
      <div className="duet-row">
        {['goat', 'fox'].map(w => (
          <div key={w} className={'mascot ' + ((w === 'goat' ? goatTalk : foxTalk) ? 'on talking' : (goatTalk || foxTalk) ? 'off' : line && w === speaker ? 'on' : 'off')} style={{ height: size }}>
            {(w === 'goat' ? goatTalk : foxTalk) && <SoundWaves color={PERSONAS[w].color} />}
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
        <Md text={cleanReply(text, [p.name, p.short])} />
        <Hear who={who} text={text} />
      </div>
    </div>
  );
}

// backwards-compatible: dialogue rendered as a Duet
export function Dialog({ lines = [], onDone, size = 140 }) {
  return <Duet lines={lines} onDone={onDone} size={size} interval={3000} />;
}

// rings that pulse out from a talking character, sized by the live voice loudness (--amp)
export function SoundWaves({ color }) {
  return <span className="waves" style={{ '--wc': color }} aria-hidden><i /><i /><i /></span>;
}
