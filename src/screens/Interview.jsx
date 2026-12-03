// First-login interview: Goat (with Fox chipping in) builds the learner's profile in a chat.
import { useEffect, useRef, useState } from 'react';
import { SendIcon } from '../components/Icons.jsx';
import { interview, PROFILE_FIELDS, FIELD_LABEL } from '../ai.js';
import { Speech, Avatar } from '../components/Persona.jsx';

export default function Interview({ user, state, update, go }) {
  const [chat, setChat] = useState(state.interviewChat || []);
  const [draft, setDraft] = useState(state.profileDraft || {});
  const [done, setDone] = useState(false);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const end = useRef(null);
  const filled = PROFILE_FIELDS.filter(k => draft[k]).length;

  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [chat.length, busy, done]);

  const turn = async list => {
    setBusy(true); setErr('');
    try {
      const out = await interview(state.model, user.name, list, draft);
      const next = [...list, { who: 'goat', text: out.goat }, ...(out.fox ? [{ who: 'fox', text: out.fox }] : [])];
      setChat(next); setDraft(out.profile); setDone(out.done);
      update({ interviewChat: next.slice(-30), profileDraft: out.profile });
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  useEffect(() => { if (!chat.length) turn([]); }, []);   // eslint-disable-line

  const send = e => {
    e.preventDefault();
    const t = text.trim(); if (!t || busy) return;
    setText('');
    const list = [...chat, { who: 'me', text: t }];
    setChat(list); setDone(false);
    turn(list);
  };

  const finish = () => {
    const profile = { ...draft, done: true, updated: Date.now() };
    update({ profile, interviewChat: null, profileDraft: null, pending: profile.learn ? { subject: profile.learn, goal: profile.goal } : null });
    go(profile.learn ? 'placement' : 'courses');
  };
  const skip = () => { update({ profile: { name: user.name, done: true } }); go('courses'); };

  return (
    <>
      <div style={{ padding: '16px 18px 12px', borderBottom: '1px solid var(--rule-strong)', display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ display: 'flex' }}><Avatar who="goat" size={44} /><Avatar who="fox" size={44} style={{ marginLeft: -12 }} /></div>
        <div style={{ flex: 1 }}>
          <div className="h3">Let’s get to know you</div>
          <div className="dots" style={{ marginTop: 6 }}>{PROFILE_FIELDS.map(k => <i key={k} className={draft[k] ? 'on' : ''} />)}</div>
        </div>
        <button className="link" onClick={skip}>Skip</button>
      </div>

      <div className="chat">
        {chat.map((m, i) => m.who === 'me'
          ? <div key={i} className="me-msg">{m.text}</div>
          : <Speech key={i} who={m.who} small text={m.text} />)}
        {busy && <div className="typing"><i /><i /><i /></div>}
        {err && <div className="err">{err} <button className="link" onClick={() => turn(chat)}>Retry</button></div>}

        {(done || filled === PROFILE_FIELDS.length) && !busy && (
          <div className="card profile-card" style={{ animation: 'rise .3s var(--ease)' }}>
            <div className="eyebrow" style={{ marginBottom: 6 }}>Your profile</div>
            {PROFILE_FIELDS.filter(k => draft[k]).map(k => (
              <div key={k} className="row" style={{ padding: '8px 0' }}><span className="small muted" style={{ width: 110 }}>{FIELD_LABEL[k]}</span><b style={{ flex: 1 }}>{draft[k]}</b></div>
            ))}
            <button className="btn red" style={{ marginTop: 12 }} onClick={finish}>{draft.learn ? `Looks right — test me on ${draft.learn}` : 'Looks right — continue'}</button>
            <div className="small muted" style={{ marginTop: 8, textAlign: 'center' }}>Want to change something? Just type it below.</div>
          </div>
        )}
        <div ref={end} />
      </div>

      <form className="composer" onSubmit={send}>
        <input value={text} onChange={e => setText(e.target.value)} placeholder="Type your answer…" autoFocus />
        <button className="send-btn" aria-label="Send" disabled={!text.trim() || busy}><SendIcon size={22} /></button>
      </form>
    </>
  );
}
