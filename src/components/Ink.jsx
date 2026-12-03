// Original ink-wash scenery: layered misty mountains, a blossom branch, falling petals.
export function Mountains({ height = 260, style }) {
  return (
    <svg viewBox="0 0 430 260" width="100%" height={height} preserveAspectRatio="xMidYMax slice" style={style} aria-hidden>
      <defs>
        <linearGradient id="m1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#202020" stopOpacity=".28"/><stop offset="1" stopColor="#202020" stopOpacity="0"/></linearGradient>
        <linearGradient id="m2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#202020" stopOpacity=".5"/><stop offset="1" stopColor="#202020" stopOpacity="0"/></linearGradient>
        <filter id="soft"><feGaussianBlur stdDeviation="1.4"/></filter>
      </defs>
      <path d="M0 170 L40 130 L70 150 L120 80 L150 105 L190 60 L240 120 L280 95 L330 140 L370 110 L430 150 V260 H0Z" fill="url(#m1)" filter="url(#soft)"/>
      <path d="M0 210 L50 160 L90 185 L140 140 L175 165 L220 125 L260 175 L300 150 L350 190 L400 160 L430 180 V260 H0Z" fill="url(#m2)" filter="url(#soft)"/>
    </svg>
  );
}

export function Branch({ width = 260, style }) {
  const blooms = [[188, 40], [222, 62], [160, 70], [130, 52], [250, 30], [96, 86], [205, 96], [60, 104], [236, 108], [176, 22]];
  return (
    <svg viewBox="0 0 280 140" width={width} style={style} aria-hidden>
      <path d="M280 10 C230 22 205 40 170 52 S110 80 70 100 S20 124 0 130" stroke="#202020" strokeWidth="5" fill="none" strokeLinecap="round"/>
      <path d="M200 44 C215 60 230 80 240 104M150 60 C140 44 132 40 124 34M110 76 C100 88 96 96 92 106" stroke="#202020" strokeWidth="2.4" fill="none" strokeLinecap="round"/>
      {blooms.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${i * 37})`}>
          {[0, 72, 144, 216, 288].map(a => (
            <ellipse key={a} cx="0" cy="-5" rx="3.6" ry="5.2" fill="#db5b7f" opacity={i % 3 ? .85 : .6} transform={`rotate(${a})`}/>
          ))}
          <circle r="1.6" fill="#9d262c"/>
        </g>
      ))}
    </svg>
  );
}

export function Petals({ count = 12 }) {
  return (
    <div className="petals" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="petal" style={{
          left: `${(i * 37) % 110}%`,
          animationDuration: `${7 + (i % 5) * 1.7}s`,
          animationDelay: `${-(i * 1.3)}s`,
          transform: `scale(${0.6 + (i % 4) * 0.2})`,
        }}/>
      ))}
    </div>
  );
}
