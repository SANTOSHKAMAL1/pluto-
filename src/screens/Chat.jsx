// Group chat with Guru Goat and Vex the Fox. Tag @Goat, @Fox or both. They answer anything,
// know your profile, and can update it when you ask ("@goat change my goal to …").
import { useEffect, useRef, useState } from 'react';
import { SendIcon } from '../components/Icons.jsx';
import { teacher, rival } from '../characters.js';
import { personaReply, FIELD_LABEL } from '../ai.js';
import { Speech, Avatar, Duet } from '../components/Persona.jsx';

const has = (t, w) => new RegExp('@' + w.replace(/[^a-z]/gi, '') + '\\b', 'i').test(t);
const tagsOf = t => ({ goat: has(t, 'goat') || has(t, teacher().short), fox: has(t, 'fox') || has(t, rival().short), both: /@(both|all|everyone)\b/i.test(t) });

function Highlight({ text }) {
  return text.split(/(@\w+)/g).map((p, i) => /^@\w+$/.test(p) ? <span key={i} className="tagged">{p}</span> : p);
}

export default function Chat({ state, update, course, toast }) {
  const chat = state.chats?.main || [];
  const [text, setText] = useState(state.chatDraft || '');
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const end = useRef(null);
  const input = useRef(null);

  useEffect(() => { if (state.chatDraft) update({ chatDraft: '' }); }, []);   // eslint-disable-line
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [chat.length, busy]);

  const save = list => update(s => ({ chats: { ...s.chats, main: list.slice(-60) } }));
  const tag = t => { setText(x => (x.trim() ? x.trim() + ' ' : '') + t + ' '); input.current?.focus(); };

  const send = async e => {
    e.preventDefault();
    const t = text.trim(); if (!t || busy) return;
    setText(''); setErr('');
    let list = [...chat, { who: 'me', text: t }];
    save(list);
    const tg = tagsOf(t);
    let order = tg.both || (tg.goat && tg.fox) ? ['goat', 'fox'] : tg.fox ? ['fox'] : ['goat'];
    const mine = list.filter(m => m.who === 'me').length;
    if (!tg.goat && !tg.fox && !tg.both && mine % 4 === 0) order = ['goat', 'fox'];   // Fox butts in now and then
    let profile = state.profile;
    try {
      for (const who of order) {
        setBusy(who);
        const out = await personaReply(state.model, who, { profile, course, chat: list });
        list = [...list, { who, text: out.text }];
        save(list);
        if (out.profile) {
          profile = { ...profile, ...out.profile, updated: Date.now() };
          update({ profile });
          toast('Profile updated: ' + Object.keys(out.profile).map(k => FIELD_LABEL[k] || k).join(', '));
        }
      }
    } catch (x) { setErr(x.message); }
    setBusy('');
  };

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderBottom: '1px solid var(--rule-strong)' }}>
        <div style={{ display: 'flex' }}><Avatar who="goat" size={40} /><Avatar who="fox" size={40} style={{ marginLeft: -10 }} /></div>
        <div style={{ flex: 1 }}><div className="h3">{teacher().short} & {rival().short}</div><div className="small muted">Ask any doubt · tag @{teacher().short} or @{rival().short}</div></div>
        {chat.length > 0 && <button className="link" onClick={() => save([])}>Clear</button>}
      </div>

      <div className="chat">
        {chat.length === 0 && (
          <div style={{ padding: '10px 0 20px' }}>
            <Duet size={130} loop interval={4000} lines={[
              { who: 'goat', text: `Hi ${state.profile?.name || 'friend'}! Ask me anything — your course, coding, careers, even life questions.` },
              { who: 'fox', text: `Tag me with @${rival().short} if you can handle the truth. Think you’re right? Prove it.` },
              { who: 'goat', text: `Got a doubt? Just ask — I explain it simply. You can also fix your profile: “@${teacher().short} change my goal to …”` },
            ]} />
          </div>
        )}
        {chat.map((m, i) => m.who === 'me'
          ? <div key={i} className="me-msg"><Highlight text={m.text} /></div>
          : <Speech key={i} who={m.who} small text={m.text} />)}
        {busy && <div className="typing" style={{ alignSelf: busy === 'fox' ? 'flex-end' : 'flex-start', padding: busy === 'fox' ? '4px 62px 4px 0' : undefined }}><i /><i /><i /></div>}
        {err && <div className="err">{err}</div>}
        <div ref={end} />
      </div>

      <div className="mention">
        <button type="button" onClick={() => tag('@' + teacher().short)}><Avatar who="goat" size={22} />@{teacher().short}</button>
        <button type="button" onClick={() => tag('@' + rival().short)}><Avatar who="fox" size={22} />@{rival().short}</button>
        <button type="button" onClick={() => tag('@both')}>@both</button>
      </div>
      <form className="composer" onSubmit={send}>
        <input ref={input} value={text} onChange={e => setText(e.target.value)} placeholder={`Ask a doubt… e.g. @${rival().short} quiz me`} />
        <button className="send-btn" aria-label="Send" disabled={!text.trim() || !!busy}><SendIcon size={22} /></button>
      </form>
    </>
  );
}
