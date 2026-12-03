// Supabase accounts (Google / email). The server checks the user's Supabase token and reads/writes
// their pluto_profiles row *as that user*, so Row Level Security protects every row.
const URL = (process.env.SUPABASE_URL || 'https://cjlkxzdxfjhpwpvatiov.supabase.co').replace(/\/$/, '');
const KEY = process.env.SUPABASE_KEY || 'sb_publishable_zA69Yz-q0ymGhnyjowBi9A_kbfip7I0';   // publishable key: safe to share
export const config = () => ({ url: URL, key: KEY });

const seen = new Map();   // token -> { user, until }
export async function userFromToken(token) {
  if (!token || token.split('.').length !== 3) return null;   // not a Supabase JWT
  const hit = seen.get(token);
  if (hit && hit.until > Date.now()) return hit.user;
  const r = await fetch(`${URL}/auth/v1/user`, { headers: { apikey: KEY, Authorization: 'Bearer ' + token }, signal: AbortSignal.timeout(10000) });
  if (!r.ok) return null;
  const u = await r.json();
  const user = { id: u.id, email: u.email, name: u.user_metadata?.full_name || u.user_metadata?.name || (u.email || 'learner').split('@')[0], avatar: u.user_metadata?.avatar_url || '' };
  seen.set(token, { user, until: Date.now() + 60_000 });
  if (seen.size > 2000) seen.delete(seen.keys().next().value);
  return user;
}

const rest = (path, token, opts = {}) => fetch(`${URL}/rest/v1/${path}`, {
  ...opts,
  headers: { apikey: KEY, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json', ...(opts.headers || {}) },
  signal: AbortSignal.timeout(10000),
});

export async function getProfile(user, token) {
  const r = await rest(`pluto_profiles?id=eq.${user.id}&select=name,state,avatar_url`, token);
  if (!r.ok) throw new Error('Could not load your progress (' + r.status + ')');
  let row = (await r.json())[0];
  if (!row) {
    const ins = await rest('pluto_profiles', token, { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ id: user.id, name: user.name, avatar_url: user.avatar, state: null }) });
    if (!ins.ok) throw new Error('Could not create your profile (' + ins.status + ')');
    row = (await ins.json())[0];
  }
  return { username: (user.email || user.id).split('@')[0], name: row.name || user.name, avatar: row.avatar_url || user.avatar, email: user.email, state: row.state, provider: 'supabase' };
}

export async function saveState(user, token, state) {
  const s = JSON.stringify(state || {});
  if (s.length > 400000) return { error: 'State too large' };
  const xp = Math.max(0, Math.round(+state?.xp || 0));
  const name = state?.profile?.name ? String(state.profile.name).slice(0, 40) : undefined;
  const r = await rest(`pluto_profiles?id=eq.${user.id}`, token, { method: 'PATCH', body: JSON.stringify({ state, xp, updated_at: new Date().toISOString(), ...(name ? { name } : {}) }) });
  return r.ok ? { ok: true } : { error: 'Save failed (' + r.status + ')' };
}

export async function leaderboard(token) {
  if (!token) return [];
  const r = await rest('rpc/pluto_leaderboard', token, { method: 'POST', body: '{}' });
  return r.ok ? (await r.json()).map(x => ({ name: x.name, xp: x.xp })) : [];
}
