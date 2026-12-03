// Tiny, safe markdown for AI replies: ```code blocks```, `inline code`, **bold**, *italic*, line breaks.
// Strips a leading "Name:" the model sometimes adds. No HTML is ever injected.
export function cleanReply(text, names = []) {
  let t = String(text || '').trim();
  for (const n of names) t = t.replace(new RegExp('^\\**\\s*' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*:?\\s*\\**\\s*:?\\s*', 'i'), '');
  return t;
}

function inline(s, k) {
  return s.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g).map((p, i) => {
    if (/^`[^`]+`$/.test(p)) return <code key={k + i} className="md-code">{p.slice(1, -1)}</code>;
    if (/^\*\*[^*]+\*\*$/.test(p)) return <b key={k + i}>{p.slice(2, -2)}</b>;
    if (/^\*[^*]+\*$/.test(p)) return <i key={k + i}>{p.slice(1, -1)}</i>;
    return p;
  });
}

export default function Md({ text }) {
  const parts = String(text || '').split(/```[a-zA-Z0-9]*\n?([\s\S]*?)```/g);
  return parts.map((p, i) => i % 2
    ? <pre key={i} className="md-pre">{p.replace(/\n$/, '')}</pre>
    : <span key={i} style={{ whiteSpace: 'pre-wrap' }}>{inline(p.replace(/^\n+|\n+$/g, ''), i + '-')}</span>);
}
