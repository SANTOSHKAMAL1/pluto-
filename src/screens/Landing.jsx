// Build 09/10: public landing page (styled after bar-topas.ch).
// Build 10: the hero is a sticky scroll scene — as you scroll, Pluto grows until it fills
// the screen, the letters and mascots fly apart, and the login form lands on top of it.
// Login is now a full desktop layout (no more phone frame before sign-in).
import { useEffect, useRef, useState } from 'react';
import { api } from '../api.js';
import '../landing.css';

const LOAD_LINES = ['Fuelling the rocket. Patience, friend.', 'Waking up Goat…', 'Fox is sharpening his claws…', 'Almost in orbit…'];
const STRIPES = ['#b21236', '#e63a1a', '#f28a22', '#fbb817', '#2a9d9f'];
const PLUTO_BG = { backgroundImage: 'url(/pluto.jpg)' };   // inline: avoids a Vite CSS-url bug on Node 20.11

const CREW = [
  { img: '/mascots/goat.png', name: 'Guru Goat', role: 'The gentle teacher', tint: '#fbb817', say: ['Small steps, big brain. Let’s go!', 'Every mistake is a lesson, friend.', 'I’ll explain it with cricket if I have to.'] },
  { img: '/mascots/fox.png', name: 'Vex the Fox', role: 'The villain examiner', tint: '#e63a1a', say: ['Prove it, babe.', 'That answer? Mid. No cap.', 'Caught you in 4K skipping practice.'] },
  { img: '/mascots/sheep.png', name: 'Coffee Sheep', role: 'The chill hype-sheep', tint: '#2a9d9f', say: ['Baaa-rista says: one more lesson ☕', 'Streak alive! Keep it brewing.', 'You’re doing amazing, sweetie.'] },
  { img: '/mascots/cow.svg', name: 'Professor Moo', role: 'The kind professor', tint: '#f4b183', say: ['Step by step, dear. You’ve got this.', 'That answer was udderly brilliant!', 'Notes out — class is in session.'] },
  { img: '/mascots/witch.svg', name: 'Morgana', role: 'The beautiful wicked witch', tint: '#b48ae0', say: ['Such a pretty mind, darling…', 'Tsk. A cursed answer.', 'Let’s see if you survive my spells.'] },
];

const STEPS = [
  ['Pick your hero & villain', 'A kind teacher and a wicked rival. They greet you by name — out loud.'],
  ['Choose what to learn', 'Any subject, your level, your daily goal. You get a 7-day journey.'],
  ['Train your weakest skill', 'Goat teaches three bite-size cards built around your mistakes.'],
  ['Survive the Fox', 'Scenario, spot-the-bug, trick questions. Think you’re right? Prove it, babe.'],
  ['Repeat until Expert', 'Mastery climbs from Novice to Expert. Then new, harder skills unlock.'],
];

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

// words fade from pale to solid as the block scrolls through the viewport
function ScrollFill({ text, root, className, as: Tag = 'p' }) {
  const ref = useRef(null);
  const [p, setP] = useState(0);
  useEffect(() => {
    const el = root.current; if (!el) return;
    const tick = () => {
      const r = ref.current?.getBoundingClientRect(); if (!r) return;
      const vh = el.clientHeight;
      setP(clamp((vh * 0.9 - r.top) / (r.height + vh * 0.45)));
    };
    tick(); el.addEventListener('scroll', tick, { passive: true }); addEventListener('resize', tick);
    return () => { el.removeEventListener('scroll', tick); removeEventListener('resize', tick); };
  }, [root]);
  const words = text.split(' ');
  const lit = p * words.length * 1.15;
  return <Tag ref={ref} className={className}>{words.map((w, i) => <span key={i} className="lp-w" style={{ opacity: i < lit ? 1 : 0.22 }}>{w} </span>)}</Tag>;
}

function Marquee({ words, className, reverse }) {
  const row = words.map((w, i) => <span key={i}>{w}<i>✦</i></span>);
  return (
    <div className={`lp-band ${className}`}>
      <div className={`lp-track ${reverse ? 'rev' : ''}`}>{row}{row}{row}</div>
    </div>
  );
}

// the login / sign-up card that lands on top of the zoomed planet
function LoginCard({ onAuth, live }) {
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ name: '', username: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const submit = async e => {
    e.preventDefault(); setErr(''); setBusy(true);
    try { const out = await api(mode === 'login' ? 'login' : 'register', { method: 'POST', body: f }); onAuth(out.token, out.user); }
    catch (x) { setErr(x.message); }
    setBusy(false);
  };
  const demo = async () => {
    setErr(''); setBusy(true);
    try { const out = await api('demo', { method: 'POST' }); onAuth(out.token, out.user); }
    catch (x) { setErr(x.message); }
    setBusy(false);
  };
  const tab = live ? 0 : -1;
  return (
    <form className="lp-login-card" onSubmit={submit}>
      <div className="lp-seg">
        <button type="button" tabIndex={tab} className={mode === 'login' ? 'on' : ''} onClick={() => { setMode('login'); setErr(''); }}>Log in</button>
        <button type="button" tabIndex={tab} className={mode === 'register' ? 'on' : ''} onClick={() => { setMode('register'); setErr(''); }}>Sign up</button>
      </div>
      <h3>{mode === 'login' ? 'Welcome back.' : 'Begin your path.'}</h3>
      {mode === 'register' && <label>Your name<input tabIndex={tab} value={f.name} onChange={set('name')} autoComplete="name" placeholder="What should Goat call you?" /></label>}
      <label>Username<input tabIndex={tab} value={f.username} onChange={set('username')} autoComplete="username" autoCapitalize="none" placeholder="username" /></label>
      <label>Password<input tabIndex={tab} type="password" value={f.password} onChange={set('password')} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} placeholder="••••••••" /></label>
      {err && <div className="lp-err">{err}</div>}
      <button tabIndex={tab} className="lp-btn full" disabled={busy || !f.username || !f.password}>{busy ? '…' : mode === 'login' ? 'Log in →' : 'Create account →'}</button>
      <div className="lp-or"><span>or</span></div>
      <button tabIndex={tab} type="button" className="lp-btn ghost-dark full" disabled={busy} onClick={demo}>Try the demo · no sign-up</button>
    </form>
  );
}

export default function Landing({ onAuth }) {
  const root = useRef(null);
  const hero = useRef(null);
  const [loading, setLoading] = useState(true);
  const [pct, setPct] = useState(0);
  const [line, setLine] = useState(0);
  const [talk, setTalk] = useState({});
  const [scrolled, setScrolled] = useState(false);
  const [live, setLive] = useState(false);   // login card visible + clickable

  useEffect(() => {
    const t0 = Date.now();
    const id = setInterval(() => {
      const k = Math.min(1, (Date.now() - t0) / 2200);
      setPct(k); setLine(Math.min(LOAD_LINES.length - 1, Math.floor(k * LOAD_LINES.length)));
      if (k >= 1) { clearInterval(id); setTimeout(() => setLoading(false), 250); }
    }, 60);
    return () => clearInterval(id);
  }, []);

  // drive the hero scene from scroll position via CSS variables (no re-render per frame)
  useEffect(() => {
    const el = root.current, h = hero.current; if (!el || !h) return;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const vh = el.clientHeight, vw = el.clientWidth;
      const p = clamp(el.scrollTop / (h.offsetHeight - vh));        // 0..1 through the hero
      const z = clamp(p / 0.55);                                     // zoom phase
      const l = clamp((p - 0.5) / 0.3);                              // login reveal phase
      const planet = h.querySelector('.lp-planet');
      const size = planet ? planet.offsetWidth : 300;
      h.style.setProperty('--z', z.toFixed(4));
      h.style.setProperty('--l', l.toFixed(4));
      h.style.setProperty('--cover', (Math.hypot(vw, vh) / size * 1.08).toFixed(3));
      setScrolled(el.scrollTop > 40);
      setLive(l > 0.6);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
    tick(); el.addEventListener('scroll', on, { passive: true }); addEventListener('resize', on);
    return () => { el.removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, []);

  const move = e => {
    const el = root.current; if (!el) return;
    el.style.setProperty('--mx', (e.clientX / innerWidth - 0.5).toFixed(3));
    el.style.setProperty('--my', (e.clientY / innerHeight - 0.5).toFixed(3));
  };
  const par = (d, rot = 0) => ({ transform: `translate(calc(var(--mx, 0) * ${d}px), calc(var(--my, 0) * ${d}px)) rotate(${rot}deg)`, transition: 'transform .25s ease-out' });

  // reveal sections as they scroll into view
  useEffect(() => {
    const el = root.current; if (!el) return;
    const items = el.querySelectorAll('.lp-steps li, .lp-mate, .lp-photo, .lp-card, .lp-h, .lp-cta-big, .lp-cta p, .lp-cta-row');
    items.forEach(n => n.classList.add('reveal'));
    const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { root: el, threshold: 0.15 });
    items.forEach(n => io.observe(n));
    return () => io.disconnect();
  }, []);
  const poke = i => setTalk(t => ({ ...t, [i]: ((t[i] ?? -1) + 1) % CREW[i].say.length }));
  const toLogin = () => {
    const el = root.current, h = hero.current; if (!el || !h) return;
    el.scrollTo({ top: (h.offsetHeight - el.clientHeight) * 0.92, behavior: 'smooth' });
  };

  return (
    <div className="lp" ref={root} onMouseMove={move}>
      {/* ---------- loader ---------- */}
      <div className={`lp-loader ${loading ? '' : 'out'}`} aria-hidden={!loading}>
        {STRIPES.map((c, i) => <b key={c} style={{ background: c, transitionDelay: `${i * 70}ms` }} />)}
        <div className="lp-load-mid">
          <img src="/pluto.jpg" alt="" className="lp-load-planet" />
          <div className="lp-pill">{LOAD_LINES[line]}</div>
          <div className="lp-prog"><i style={{ width: pct * 100 + '%' }} /></div>
        </div>
        <div className="lp-load-corner">LET’S GOOO!</div>
      </div>

      {/* ---------- header ---------- */}
      <header className={`lp-head ${scrolled ? 'solid' : ''}`}>
        <a className="lp-logo" href="#top" onClick={e => { e.preventDefault(); root.current?.scrollTo({ top: 0, behavior: 'smooth' }); }}>
          <img src="/pluto.jpg" alt="" /><span>PLUTO</span>
        </a>
        <span className="lp-live"><i />LESSONS LIVE 24/7</span>
        <button className="lp-login-pill" onClick={toLogin}>Log in <span>↗</span></button>
      </header>

      {/* ---------- hero: sticky scroll scene ---------- */}
      <section className="lp-hero" id="top" ref={hero}>
        <div className="lp-hero-in">
          <div className="lp-script" aria-hidden>learn&nbsp;learn<br />learn&nbsp;learn</div>
          <h1 className="lp-giant" aria-label="Pluto">
            {'PLUTO'.split('').map((c, i) => <span key={i} style={{ '--r': `${[-6, 4, -3, 5, -4][i]}deg`, '--d': `${i * 80}ms`, '--i': i - 2 }}><b>{c}</b></span>)}
          </h1>
          <div className="lp-planet-wrap" style={par(-30)}>
            <div className="lp-planet" style={PLUTO_BG} role="img" aria-label="Pluto" />
          </div>
          <div className="lp-fly f1"><img src="/mascots/goat.png" alt="" className="lp-float" style={par(40, -8)} /></div>
          <div className="lp-fly f2"><img src="/mascots/fox.png" alt="" className="lp-float" style={par(-55, 10)} /></div>
          <div className="lp-fly f3"><img src="/mascots/sheep.png" alt="" className="lp-float" style={par(25, -4)} /></div>
          <div className="lp-badge" aria-hidden>
            <svg viewBox="0 0 100 100"><defs><path id="lpc" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" /></defs>
              <text><textPath href="#lpc">PLUTO · PROVE IT, BABE · PLUTO ·</textPath></text></svg>
            <img src="/pluto.jpg" alt="" />
          </div>
          <div className="lp-hero-copy">
            <h2 className="lp-tag">LEARN ANYTHING. GET ROASTED BY A FOX. BECOME AN EXPERT.</h2>
            <div className="lp-scroll">Scroll to land on Pluto <span>↓</span></div>
          </div>

          {/* login lands here once the planet fills the screen */}
          <div className={`lp-login ${live ? 'live' : ''}`} aria-hidden={!live}>
            <div className="lp-login-left">
              <div className="lp-touch">TOUCHDOWN ✦ PLUTO</div>
              <h2>YOU MADE<br />IT TO<br /><em>PLUTO.</em></h2>
              <p>Log in to pick up your streak — or sign up and let Goat interview you. Fox is already waiting.</p>
              <div className="lp-login-crew">
                <img src="/mascots/goat.png" alt="" />
                <img src="/mascots/fox.png" alt="" />
                <span className="lp-login-quote">“Prove it, babe.”</span>
              </div>
            </div>
            <LoginCard onAuth={onAuth} live={live} />
          </div>
        </div>
      </section>

      <Marquee className="yellow" words={['PLACEMENT', 'QUIZ', 'ROAST', 'TRAIN', 'EXPERT', 'PROVE IT']} />
      <Marquee className="teal" reverse words={['ANY SUBJECT', 'AI TEACHER', 'AI VILLAIN', 'STREAKS', 'LEAGUES']} />

      {/* ---------- definition ---------- */}
      <section className="lp-def">
        <div className="lp-photo"><img src="/pluto.jpg" alt="Pluto, the heart-shaped dwarf planet" /></div>
        <div className="lp-card">
          <h3>PLUTO</h3>
          <div className="lp-phon">[PLOO-toh] noun · <em>almost a planet</em></div>
          <hr />
          <ScrollFill root={root} text="Small place where you come to “just learn one thing”, take one quiz, then another, get roasted by a fox, argue back, and end up an expert much later than planned. Known for sudden spikes of curiosity, “prove it, babe” moments and streaks that rarely end on time." />
        </div>
      </section>

      {/* ---------- steps ---------- */}
      <section className="lp-steps">
        <h2 className="lp-h">Becoming an expert<br /><span>is simple.</span></h2>
        <ol>
          {STEPS.map(([t, d], i) => (
            <li key={t}>
              <b>{String(i + 1).padStart(2, '0')}</b>
              <div><h4>{t}</h4><p>{d}</p></div>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------- crew ---------- */}
      <section className="lp-crew">
        <h2 className="lp-h light">Pick a hero. Pick a villain.</h2>
        <p className="lp-psst">Psst… tap them. Two more unlock during your first week.</p>
        <div className="lp-crew-grid">
          {CREW.map((c, i) => (
            <button key={c.name} className="lp-mate" style={{ '--tint': c.tint, '--tilt': `${[-4, 3, -2, 2, -3][i]}deg` }} onClick={() => poke(i)}>
              {talk[i] != null && <span className="lp-bubble" key={talk[i]}>{c.say[talk[i]]}</span>}
              <img src={c.img} alt={c.name} />
              <span className="lp-num">{String(i + 1).padStart(2, '0')}</span>
              <h4>{c.name}</h4><p>{c.role}</p>
            </button>
          ))}
        </div>
      </section>

      <Marquee className="yellow flat" words={['ONE MORE LESSON', 'NO CAP', 'STREAK', 'EXPERT ERA']} />

      {/* ---------- CTA ---------- */}
      <section className="lp-cta">
        <div className="lp-cta-big">LET’S<br />GOOO!</div>
        <p>Free. Any subject. Two AI tutors who never sleep.</p>
        <div className="lp-cta-row">
          <button className="lp-btn" onClick={toLogin}>Start learning →</button>
          <button className="lp-btn ghost" onClick={toLogin}>I have an account</button>
        </div>
      </section>

      <footer className="lp-foot">
        <span>PLUTO · Build 12</span>
        <span>Designed &amp; built by Santosh Kamal · © 2026</span>
      </footer>
    </div>
  );
}
