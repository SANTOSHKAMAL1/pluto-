// Renders one question (mcq / short / order / listen) and holds its answer.
import { useEffect, useMemo } from 'react';
import { speak } from '../ai.js';
import { Speaker, Check } from './Icons.jsx';

const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);

export function joinTokens(q, list) { return list.join(q.joiner ?? ' '); }

// returns the learner's answer as text (for grading / saving)
export function answerText(q, answer, bank) {
  if (q.type === 'order') return joinTokens(q, (Array.isArray(answer) ? answer : []).map(i => bank[i]));
  return typeof answer === 'string' ? answer : '';
}
export function isReady(q, answer) {
  if (!q) return false;
  if (q.type === 'order') return Array.isArray(answer) && answer.length > 0;
  if (q.type === 'short') return typeof answer === 'string' && answer.trim().length > 0;
  return typeof answer === 'string' && q.options.includes(answer);
}
export function expected(q) {
  if (q.type === 'order') return joinTokens(q, q.tokens);
  if (q.type === 'short') return q.answers[0];
  return q.answer;
}

export function useBank(q) {
  return useMemo(() => (q?.type === 'order' ? shuffle([...q.tokens, ...(q.distractors || [])]) : []), [q]);
}

export default function QuestionView({ q, answer, setAnswer, bank, locked, tts, sound }) {
  const picks = Array.isArray(answer) ? answer : [];
  const typed = typeof answer === 'string' ? answer : '';
  useEffect(() => { if (q?.type === 'listen' && sound) setTimeout(() => speak(q.say, tts), 250); }, [q]);   // eslint-disable-line

  return (
    <>
      {q.type === 'listen' ? <h2 className="prompt">What do you hear?</h2> : <h2 className="prompt">{q.prompt}</h2>}

      {q.say && q.type === 'mcq' && !q.options.includes(q.say) && (
        <div className="speech">
          <button className="hanko" style={{ width: 44, height: 44 }} onClick={() => speak(q.say, tts)} aria-label="Play"><Speaker size={20} /></button>
          <div className="bubble">{q.say}</div>
        </div>
      )}

      {q.type === 'listen' && (
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <button className="btn red" style={{ width: 90, height: 90 }} onClick={() => speak(q.say, tts)} aria-label="Play audio"><Speaker size={36} /></button>
          <div className="small muted">Tap to listen again{q.hint && <><br /><span style={{ color: 'var(--ink-soft)' }}>{q.hint}</span></>}</div>
        </div>
      )}

      {(q.type === 'mcq' || q.type === 'listen') && (
        <div className="opts">
          {q.options.map((o, i) => (
            <button key={o + i} className={'opt' + (answer === o ? ' sel' : '')} disabled={locked} onClick={() => setAnswer(o)}>
              <span className="k">{i + 1}</span><span style={{ flex: 1 }}>{o}</span>
              {locked && o === q.answer && <Check size={18} style={{ color: answer === o ? '#fff' : 'var(--green)' }} />}
            </button>
          ))}
        </div>
      )}

      {q.type === 'order' && (<>
        <div className="answer-line">
          {picks.map((i, n) => (
            <button key={n} className="chip" disabled={locked} onClick={() => setAnswer(picks.filter((_, k) => k !== n))}>{bank[i]}</button>
          ))}
        </div>
        <div className="bank">
          {bank.map((t, i) => (
            <button key={i} className={'chip' + (picks.includes(i) ? ' used' : '')} disabled={locked}
              onClick={() => { setAnswer([...picks, i]); if (sound && tts) speak(t, tts); }}>{t}</button>
          ))}
        </div>
      </>)}

      {q.type === 'short' && (
        <textarea className="typed" value={typed} disabled={locked} autoFocus placeholder="Type your answer"
          onChange={e => setAnswer(e.target.value)} />
      )}
    </>
  );
}
