import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Paper, Result } from '../types';
import { COUNT_BACKSPACE, PRESETS, uid } from '../lib/paper';
import Word from './Word';
import { accuracyPct, fmtClock, missedWords, perHour } from '../lib/engine';

const BLOCKED = new Set([
  'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
  'Home', 'End', 'PageUp', 'PageDown', 'Delete', 'Enter', 'Tab',
]);

interface Props {
  paper: Paper;
  onFinish: (r: Result) => void;
  onQuit: () => void;
}

export default function Test({ paper, onFinish, onQuit }: Props) {
  const [typed, setTyped] = useState('');
  const [depressions, setDepressions] = useState(0);
  const [backspaces, setBackspaces] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const totalMs = paper.durationMins * 60000;
  const startRef = useRef<number | null>(null);
  const done = useRef(false);
  const live = useRef({ typed, depressions, backspaces });
  live.current = { typed, depressions, backspaces };

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const boxRef = useRef<HTMLElement>(null);
  const curRef = useRef<HTMLSpanElement>(null);

  function finish(finalTyped?: string) {
    if (done.current) return;
    done.current = true;
    const s = live.current;
    const text = finalTyped ?? s.typed;
    const elapsed = startRef.current ? Math.min(Date.now() - startRef.current, totalMs) : 0;
    onFinish({
      id: uid(),
      paperTitle: paper.title,
      difficulty: paper.difficulty,
      at: Date.now(),
      keyDepressions: s.depressions,
      target: paper.target,
      accuracy: accuracyPct(paper.passage, text),
      kdph: perHour(s.depressions, elapsed),
      seconds: Math.round(elapsed / 1000),
      reached: s.depressions >= paper.target,
      backspaces: s.backspaces,
      typedChars: text.length,
      completedPassage: text.length >= paper.passage.length,
      missed: missedWords(paper.passage, text),
    });
  }
  const finishRef = useRef(finish);
  finishRef.current = finish;

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (startedAt === null) return;
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t - startedAt >= totalMs) finishRef.current();
    }, 200);
    return () => clearInterval(id);
  }, [startedAt, totalMs]);

  // keep the current character comfortably in view
  useLayoutEffect(() => {
    const el = curRef.current;
    const box = boxRef.current;
    if (!el || !box) return;
    const top = el.offsetTop;
    const view = box.clientHeight;
    if (top < box.scrollTop + view * 0.1 || top > box.scrollTop + view * 0.55) {
      box.scrollTop = Math.max(0, top - view * 0.3);
    }
  }, [typed.length]);

  const parts = useMemo(() => {
    const out: { start: number; text: string; gap: boolean }[] = [];
    const re = /\S+|\s+/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(paper.passage))) out.push({ start: m.index, text: m[0], gap: /^\s/.test(m[0]) });
    return out;
  }, [paper.passage]);

  function begin() {
    if (startRef.current === null) {
      startRef.current = Date.now();
      setStartedAt(startRef.current);
      setNow(startRef.current);
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (done.current || e.ctrlKey || e.metaKey || e.altKey || BLOCKED.has(e.key)) {
      e.preventDefault();
      return;
    }
    if (e.key === 'Backspace') {
      if (!typed.length) {
        e.preventDefault();
        return;
      }
      begin();
      setBackspaces((b) => b + 1);
      if (COUNT_BACKSPACE) setDepressions((d) => d + 1);
      return;
    }
    if (e.key.length === 1) {
      begin();
      setDepressions((d) => d + 1);
    }
  }

  function onChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    if (done.current) return;
    const v = e.target.value.replace(/\s*\n\s*/g, ' ').slice(0, paper.passage.length);
    setTyped(v);
    if (v.length >= paper.passage.length) finish(v);
  }

  function keepCaretAtEnd(e: React.SyntheticEvent<HTMLTextAreaElement>) {
    const el = e.currentTarget;
    const n = el.value.length;
    if (el.selectionStart !== n || el.selectionEnd !== n) el.setSelectionRange(n, n);
  }

  const block = (e: React.SyntheticEvent) => e.preventDefault();

  const elapsed = startedAt ? Math.min(now - startedAt, totalMs) : 0;
  const remaining = totalMs - elapsed;
  const acc = typed.length ? accuracyPct(paper.passage, typed) : null;
  const rate = elapsed > 5000 ? perHour(depressions, elapsed) : null;
  const pct = Math.min(100, (depressions / paper.target) * 100);
  const reached = depressions >= paper.target;
  const low = startedAt !== null && remaining <= 60000;

  return (
    <div className="test">
      <header className="bar">
        <div className="who">
          <span className="title">{paper.title}</span>
          <span className={`tag ${paper.difficulty}`}>{PRESETS[paper.difficulty].label}</span>
        </div>
        <div className={`clock${low ? ' low' : ''}`} aria-live="off">{fmtClock(remaining)}</div>
        <div className="stats">
          <div className="stat">
            <span>Key depressions</span>
            <b className={reached ? 'hit' : ''}>{depressions} / {paper.target}</b>
          </div>
          <div className="stat">
            <span>Accuracy</span>
            <b>{acc === null ? '-' : `${acc}%`}</b>
          </div>
          <div className="stat">
            <span>Per hour</span>
            <b>{rate === null ? '-' : rate.toLocaleString()}</b>
          </div>
          <button className="ghost" onClick={() => (startRef.current ? finish() : onQuit())}>
            {startedAt ? 'End test' : 'Back'}
          </button>
        </div>
        <div className="meter"><i className={reached ? 'hit' : ''} style={{ width: `${pct}%` }} /></div>
      </header>

      <section className="passage" ref={boxRef} onClick={() => inputRef.current?.focus()}>
        <div className="flow">
          {parts.map((p) => {
            const end = p.start + p.text.length;
            const inside = typed.length >= p.start && typed.length < end;
            return (
              <Word
                key={p.start}
                text={p.text}
                gap={p.gap}
                typedPart={typed.slice(p.start, end)}
                cur={inside ? typed.length - p.start : -1}
                curRef={curRef}
              />
            );
          })}
        </div>
      </section>

      <section className="entry" onClick={() => inputRef.current?.focus()}>
        <textarea
          ref={inputRef}
          value={typed}
          onChange={onChange}
          onKeyDown={onKeyDown}
          onSelect={keepCaretAtEnd}
          onPaste={block}
          onCut={block}
          onDrop={block}
          onContextMenu={block}
          spellCheck={false}
          autoCorrect="off"
          autoCapitalize="off"
          autoComplete="off"
          placeholder={startedAt ? '' : 'Type the passage above. The clock starts on your first key.'}
          aria-label="Typing area"
        />
      </section>
    </div>
  );
}
