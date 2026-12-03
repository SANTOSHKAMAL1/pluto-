// Shared Groq proxy: used by server.js (production) and vite.config.js (dev).
// The browser never sees the key; it posts to /api/groq and this adds it.
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const ALLOWED = ['model', 'messages', 'response_format', 'temperature', 'reasoning_effort', 'max_completion_tokens'];

export async function handleGroq(body, env) {
  const key = env.GROQ_API_KEY;
  if (!key) return { status: 500, json: { error: { message: 'GROQ_API_KEY is not set on the server (.env)' } } };
  const payload = {};
  for (const k of ALLOWED) if (body && body[k] !== undefined) payload[k] = body[k];
  payload.model = payload.model || env.GROQ_MODEL || 'openai/gpt-oss-120b';
  if (!Array.isArray(payload.messages) || payload.messages.length > 60) {
    return { status: 400, json: { error: { message: 'messages missing or too long' } } };
  }
  const r = await fetch(GROQ_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
    body: JSON.stringify(payload),
  });
  const text = await r.text();
  let json;
  try { json = JSON.parse(text); } catch { json = { error: { message: text.slice(0, 300) } }; }
  return { status: r.status, json };
}
