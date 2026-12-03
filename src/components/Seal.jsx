// Red hanko-style seal with English initials (Japanese look, English text).
export const initials = s => ((s || '?').replace(/[^A-Za-z0-9 &/+-]/g, '').split(/[\s&/+-]+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase()) || '?';

export default function Seal({ text, size = 40, ghost, style }) {
  const t = text || '?';
  return (
    <span className={'seal' + (ghost ? ' ghost-seal' : '')} style={{ width: size, height: size, fontSize: size * (t.length > 1 ? 0.4 : 0.56), ...style }}>
      {t}
    </span>
  );
}
