// Simple line icons, drawn to match the ink style.
const S = ({ children, size = 22, fill = 'none', ...p }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="1.8"
    strokeLinecap="square" strokeLinejoin="miter" {...p}>{children}</svg>
);
export const Flame = p => <S {...p}><path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.4-4 2.6-5.2.2 1.7 1 2.7 2 3.2C11 8.5 11 5.5 12 3Z" fill="var(--red)" stroke="var(--red)"/></S>;
export const Gem = p => <S {...p}><path d="M6 4h12l3 5-9 11L3 9l3-5Z" fill="var(--sakura)" stroke="var(--sakura)"/><path d="M3 9h18M9 4l3 16 3-16" stroke="#fff" strokeWidth="1.2"/></S>;
export const Heart = ({ empty, ...p }) => <S {...p}><path d="M12 20s-8-4.8-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6.2-8 11-8 11Z" fill={empty ? 'none' : 'var(--red)'} stroke={empty ? 'var(--ink-mute)' : 'var(--red)'}/></S>;
export const Home = p => <S {...p}><path d="M3 11 12 4l9 7M5 10v10h14V10M10 20v-6h4v6"/></S>;
export const Trophy = p => <S {...p}><path d="M7 4h10v5a5 5 0 0 1-10 0V4ZM7 6H3v2a4 4 0 0 0 4 4M17 6h4v2a4 4 0 0 1-4 4M12 14v4M8 20h8"/></S>;
export const User = p => <S {...p}><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></S>;
export const Dumbbell = p => <S {...p}><path d="M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12"/></S>;
export const Bell = p => <S {...p}><path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4l2-2ZM10 21h4"/></S>;
export const Gear = p => <S {...p}><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/></S>;
export const Close = p => <S {...p}><path d="M5 5l14 14M19 5 5 19"/></S>;
export const Speaker = p => <S {...p}><path d="M4 9h4l5-4v14l-5-4H4V9Z" fill="currentColor"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/></S>;
export const Chevron = p => <S {...p}><path d="M9 5l7 7-7 7"/></S>;
export const Back = p => <S {...p}><path d="M15 5 8 12l7 7"/></S>;
export const Bolt = p => <S {...p}><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" fill="var(--gold)" stroke="var(--gold)"/></S>;
export const Check = p => <S {...p}><path d="M4 12l5 5L20 6"/></S>;
export const Spark = p => <S {...p}><path d="M12 3v6M12 15v6M3 12h6M15 12h6M6 6l3 3M15 15l3 3M6 18l3-3M15 9l3-3"/></S>;
export const ChatIcon = p => <S {...p}><path d="M4 5h16v11H9l-5 4V5Z"/><path d="M8 10h8M8 13h5"/></S>;
export const SendIcon = p => <S {...p}><path d="M4 12 20 4l-6 16-3-7-7-1Z" fill="currentColor"/></S>;
