// Talks to our own server: login, saved progress, and the Groq proxy.
const TOKEN = 'pluto-token';
let supaToken = '';
export const setSupaToken = t => { supaToken = t || ''; };
// Supabase session (Google / email) wins; otherwise the legacy Pluto token (username, demo)
export const getToken = () => { if (supaToken) return supaToken; try { return localStorage.getItem(TOKEN) || ''; } catch { return ''; } };
export const setToken = t => { try { t ? localStorage.setItem(TOKEN, t) : localStorage.removeItem(TOKEN); } catch {} };

export async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch('/api/' + path, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + getToken() },
    body: body ? JSON.stringify(body) : undefined,
  });
  let data;
  try { data = await res.json(); } catch { throw new Error(`Server returned ${res.status}. Please try again in a moment.`); }
  if (!res.ok) {
    const err = new Error(data?.error?.message || data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

// Groq chat completion through /api/groq. json=true parses the reply as JSON.
// pull a JSON object out of messy model text (code fences, extra words, <think> blocks)
function extractJSON(text) {
  if (!text) return null;
  const t = String(text).replace(/<think>[\s\S]*?<\/think>/g, '').replace(/```(?:json)?/g, '');
  try { return JSON.parse(t); } catch {}
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  if (a >= 0 && b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch {} }
  return null;
}

export async function groq(model, messages, { json = false, temperature = 0.7 } = {}) {
  const call = async (jsonMode, temp) => {
    const body = { model, messages, temperature: temp };
    if (jsonMode) body.response_format = { type: 'json_object' };
    if (/gpt-oss/.test(model)) body.reasoning_effort = 'low';
    const data = await api('groq', { method: 'POST', body });
    return data.choices?.[0]?.message?.content || '';
  };
  if (!json) return (await call(false, temperature)).replace(/<think>[\s\S]*?<\/think>/g, '').trim();
  try {
    const out = extractJSON(await call(true, temperature));
    if (out) return out;
  } catch (e) {
    // Groq "Failed to generate JSON": the reply is often fine apart from a small slip — recover it
    const rescued = extractJSON(e.data?.error?.failed_generation);
    if (rescued) return rescued;
    if (!/json|generate/i.test(e.message)) throw e;
  }
  // one retry without strict JSON mode, cooler temperature, then parse it ourselves
  const out = extractJSON(await call(false, Math.min(temperature, 0.4)));
  if (out) return out;
  throw new Error('The AI got tangled up. Please try again.');
}
