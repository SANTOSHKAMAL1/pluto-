import { useEffect, useState, useCallback } from 'react';
import { api, getToken, setToken } from './api.js';
import { useUserState } from './store.js';
import { setFoxMode } from './ai.js';
import { setCast, setVoiceOn } from './characters.js';
import Welcome from './screens/Welcome.jsx';
import { initSupabase, onAuth, supaLogout } from './supabase.js';
import Nav from './components/Nav.jsx';
import Login from './screens/Login.jsx';
import Landing from './screens/Landing.jsx';
import Onboard from './screens/Onboard.jsx';
import Placement from './screens/Placement.jsx';
import Home from './screens/Home.jsx';
import Session from './screens/Session.jsx';
import Arena from './screens/Arena.jsx';
import Chat from './screens/Chat.jsx';
import Interview from './screens/Interview.jsx';
import Leaderboard from './screens/Leaderboard.jsx';
import Profile from './screens/Profile.jsx';
import Settings from './screens/Settings.jsx';
import Quests from './screens/Quests.jsx';
import Feed from './screens/Feed.jsx';

export default function App() {
  const [user, setUser] = useState(null);       // { username, name, state }
  const [booting, setBooting] = useState(true);

  // fit the 430x932 phone into the window
  useEffect(() => {
    const fit = () => {
      let k = Math.min(innerHeight / 932, innerWidth / 430);
      if (innerWidth > 500) k = Math.min(k * 0.96, 1);
      document.documentElement.style.setProperty('--k', k);
    };
    fit(); addEventListener('resize', fit);
    return () => removeEventListener('resize', fit);
  }, []);

  useEffect(() => {
    let sub;
    (async () => {
      await initSupabase();
      if (getToken()) await api('me').then(setUser).catch(() => setToken(''));
      setBooting(false);
      // Google redirect or email sign-in finished -> load the profile
      sub = onAuth((event, session) => {
        if (event === 'SIGNED_IN' && session) api('me').then(setUser).catch(() => {});
        if (event === 'SIGNED_OUT') setUser(null);
      });
    })();
    return () => sub?.data?.subscription?.unsubscribe();
  }, []);

  const logout = () => { api('logout', { method: 'POST' }).catch(() => {}); setToken(''); supaLogout(); setUser(null); };

  // Build 10: logged-out visitors get the full-screen landing page with the desktop login built in
  if (!user && !booting) return <Landing onAuth={(token, u) => { setToken(token); setUser(u); }} />;

  return (
    <div className="stage">
      <div className="orbit" aria-hidden />
      <div className="phone">
        {booting ? <div className="screen"><div className="loader"><span className="kanji">Pluto</span></div></div>
          : user ? <Main key={user.username} user={user} logout={logout} />
          : <Login onAuth={(token, u) => { setToken(token); setUser(u); }} />}
      </div>
      <div className="credit">Build 12 · © 2026 Santosh Kamal</div>
    </div>
  );
}

const TABBED = ['home', 'chat', 'arena', 'leaderboard', 'profile', 'quests', 'badges', 'feed'];

function Main({ user, logout }) {
  const [state, update] = useUserState(user.state, logout);
  setFoxMode(state.foxMode);
  setCast(state.teacher || 'goat', state.rival || 'fox');
  setVoiceOn(state.voice !== false);
  const course = state.courses[state.current];
  // home-screen shortcuts open /?go=chat or /?go=home
  const [screen, setScreen] = useState(() => {
    if (!state.profile?.done) return 'welcome';
    if (!course?.placed) return 'courses';
    const want = new URLSearchParams(location.search).get('go');
    return ['home', 'chat'].includes(want) ? want : 'home';
  });
  const [session, setSession] = useState(null);   // { mode, skills:[idx] }
  const [toastMsg, setToastMsg] = useState('');

  const go = useCallback(id => setScreen(id), []);
  const toast = useCallback(msg => {
    setToastMsg(msg);
    clearTimeout(toast.t);
    toast.t = setTimeout(() => setToastMsg(''), 1900);
  }, []);

  // train the weakest skill of the current course
  const trainWeakest = () => {
    if (!course?.placed) return go('courses');
    const i = course.skills.reduce((b, s, k) => (s.mastery < course.skills[b].mastery ? k : b), 0);
    setSession({ mode: 'train', skills: [i] });
  };

    // today's journey day = first unfinished one
  const today = course?.plan?.days?.findIndex(d => !d.done) ?? -1;
  const playDay = i => {
    const d = course?.plan?.days?.[i]; if (!d) return;
    setSession({ mode: 'day', day: i, focus: d.focus, title: d.title, skills: d.boss ? course.skills.map((_, k) => k).slice(0, 5) : [d.skill] });
  };
  const props = { user, state, update, course, go, toast, setSession, trainWeakest, logout, playDay, today };

  if (session && course) return (
    <>
      <Session {...props} config={session} onExit={() => { setSession(null); setScreen('home'); }} />
      {toastMsg && <div className="toast">{toastMsg}</div>}
    </>
  );

  return (
    <div className="screen">
      {screen === 'welcome' && <Welcome {...props} />}
      {screen === 'courses' && <Onboard {...props} />}
      {screen === 'placement' && <Placement {...props} />}
      {screen === 'home' && <Home {...props} />}
      {screen === 'arena' && <Arena {...props} />}
      {screen === 'chat' && <Chat {...props} />}
      {screen === 'interview' && <Interview {...props} />}
      {screen === 'leaderboard' && <Leaderboard {...props} />}
      {screen === 'profile' && <Profile {...props} />}
      {screen === 'settings' && <Settings {...props} />}
      {(screen === 'quests' || screen === 'badges') && <Quests {...props} tab={screen} />}
      {screen === 'feed' && <Feed {...props} />}
      {TABBED.includes(screen) && (course?.placed || screen === 'chat' || screen === 'profile') && <Nav screen={screen} go={go} />}
      {toastMsg && <div className="toast">{toastMsg}</div>}
    </div>
  );
}
