// Supabase sign-in (Google + email). Config comes from our server (/api/config), so no rebuild is
// needed to point at another project. The session token is mirrored into api.js for every request.

import { setSupaToken } from './api.js';

let client = null;
let ready = null;

export function initSupabase() {
  if (ready) return ready;
  ready = (async () => {
    try {
      const cfg = await (await fetch('/api/config')).json();
      if (!cfg?.supabase?.url) return null;
      const { createClient } = await import('@supabase/supabase-js');
      client = createClient(cfg.supabase.url, cfg.supabase.key, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce', storageKey: 'pluto-auth' },
      });
      const { data } = await client.auth.getSession();
      setSupaToken(data.session?.access_token || '');
      client.auth.onAuthStateChange((_e, session) => setSupaToken(session?.access_token || ''));
      // tidy the address bar after the Google redirect
      if (/[?&]code=|access_token=/.test(location.href)) history.replaceState(null, '', location.pathname);
      return client;
    } catch (e) { console.warn('Supabase unavailable:', e.message); return null; }
  })();
  return ready;
}

export const onAuth = cb => client?.auth.onAuthStateChange((e, s) => cb(e, s));

export async function googleLogin() {
  const c = await initSupabase(); if (!c) throw new Error('Google sign-in is not available right now.');
  const { error } = await c.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + '/' } });
  if (error) throw error;
}

export async function emailLogin(email, password) {
  const c = await initSupabase(); if (!c) throw new Error('Sign-in is not available right now.');
  const { data, error } = await c.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message === 'Email not confirmed' ? 'Please confirm your email first — check your inbox.' : error.message);
  return data.session;
}

export async function emailSignup(email, password, name) {
  const c = await initSupabase(); if (!c) throw new Error('Sign-up is not available right now.');
  const { data, error } = await c.auth.signUp({ email, password, options: { data: { full_name: name }, emailRedirectTo: location.origin + '/' } });
  if (error) throw error;
  return data.session;   // null until the email is confirmed
}

export async function supaLogout() { try { await client?.auth.signOut(); } catch {} setSupaToken(''); }
