import { useMemo, useRef, useState } from 'react';
import type { Attempt, Difficulty, Paper } from '../types';
import { DIFFICULTIES, JSON_TEMPLATE, PRESETS, parsePapers } from '../lib/paper';
import { SAMPLES } from '../data/samples';

interface Props {
  difficulty: Difficulty;
  setDifficulty: (d: Difficulty) => void;
  library: Paper[];
  setLibrary: (fn: (p: Paper[]) => Paper[]) => void;
  attempts: Attempt[];
  clearAttempts: () => void;
  onStart: (p: Paper) => void;
}

const dayKey = (t: number) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
};

function streak(attempts: Attempt[]): number {
  const days = new Set(attempts.map((a) => dayKey(a.at)));
  let n = 0;
  const d = new Date();
  if (!days.has(dayKey(d.getTime()))) d.setDate(d.getDate() - 1);
  while (days.has(dayKey(d.getTime()))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export default function Setup({ difficulty, setDifficulty, library, setLibrary, attempts, clearAttempts, onStart }: Props) {
  const [picked, setPicked] = useState<string>('');
  const [raw, setRaw] = useState('');
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const options = useMemo(
    () => [...SAMPLES, ...library].filter((p) => p.difficulty === difficulty),
    [library, difficulty],
  );
  const current = options.find((p) => p.id === picked) ?? options[0];

  function add() {
    const { papers, error } = parsePapers(raw, difficulty);
    if (error) return setError(error);
    setError('');
    setLibrary((lib) => [...lib, ...papers]);
    setRaw('');
    setDifficulty(papers[0].difficulty);
    setPicked(papers[0].id);
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setRaw(await f.text());
    e.target.value = '';
  }

  const best = attempts.reduce((m, a) => Math.max(m, a.kdph), 0);
  const recent = [...attempts].reverse().slice(0, 8);

  return (
    <main className="setup">
      <div className="main-col">
        <h1>DEST practice</h1>
        <p className="lede">
          Pick a level, choose a passage, and type it against the clock. Mistyped
          letters turn red as you go.
        </p>

        <div className="levels" role="radiogroup" aria-label="Difficulty">
          {DIFFICULTIES.map((d) => (
            <button
              key={d}
              role="radio"
              aria-checked={d === difficulty}
              className={d === difficulty ? 'level on' : 'level'}
              onClick={() => {
                setDifficulty(d);
                setPicked('');
              }}
            >
              <b>{PRESETS[d].label}</b>
              <span>{PRESETS[d].blurb}</span>
              <em>{PRESETS[d].target.toLocaleString()} key depressions</em>
            </button>
          ))}
        </div>

        <h2>Passages</h2>
        <ul className="papers">
          {options.map((p) => (
            <li key={p.id} className={p.id === current?.id ? 'paper on' : 'paper'}>
              <button className="pick" onClick={() => setPicked(p.id)}>
                <b>{p.title}</b>
                <span>{p.passage.length.toLocaleString()} characters</span>
                <span>{p.durationMins} min</span>
                <span>target {p.target.toLocaleString()}</span>
              </button>
              {!p.builtIn && (
                <button
                  className="link"
                  onClick={() => setLibrary((lib) => lib.filter((x) => x.id !== p.id))}
                >
                  Delete
                </button>
              )}
            </li>
          ))}
        </ul>

        <button className="primary start" disabled={!current} onClick={() => current && onStart(current)}>
          Start test
        </button>

        <h2>Add your own passages</h2>
        <p className="dim">
          Paste a JSON object, or an array of them. Time and target are optional and
          fall back to the level you picked.
        </p>
        <textarea
          className="json"
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          placeholder={JSON_TEMPLATE}
          spellCheck={false}
          rows={9}
        />
        {error && <p className="error" role="alert">{error}</p>}
        <div className="actions">
          <button className="ghost" disabled={!raw.trim()} onClick={add}>Add to my passages</button>
          <button className="ghost" onClick={() => fileRef.current?.click()}>Load a .json file</button>
          <button className="link" onClick={() => setRaw(JSON_TEMPLATE)}>Insert template</button>
          <input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={onFile} />
        </div>
      </div>

      <aside className="side">
        <h2>Your practice</h2>
        {attempts.length === 0 ? (
          <p className="dim">Finish a test and your scores show up here.</p>
        ) : (
          <>
            <div className="mini">
              <div><b>{streak(attempts)}</b><span>day streak</span></div>
              <div><b>{best.toLocaleString()}</b><span>best per hour</span></div>
              <div><b>{attempts.length}</b><span>tests</span></div>
            </div>
            <ul className="history">
              {recent.map((a) => (
                <li key={a.id}>
                  <div>
                    <b>{a.paperTitle}</b>
                    <span>
                      {new Date(a.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}
                    </span>
                  </div>
                  <div className={a.reached ? 'ok' : ''}>
                    <b>{a.keyDepressions}</b>
                    <span>{a.accuracy}% accurate</span>
                  </div>
                </li>
              ))}
            </ul>
            <button
              className="link"
              onClick={() => confirm('Clear all saved scores?') && clearAttempts()}
            >
              Clear scores
            </button>
          </>
        )}
      </aside>
    </main>
  );
}
