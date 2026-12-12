import type { Result } from '../types';
import { fmtClock } from '../lib/engine';

interface Props {
  result: Result;
  onRetry: () => void;
  onHome: () => void;
}

export default function Results({ result: r, onRetry, onHome }: Props) {
  const short = r.target - r.keyDepressions;
  return (
    <main className="results">
      <h1>{r.reached ? 'Target reached' : `${short} key depressions short`}</h1>
      <p className="lede">
        {r.paperTitle}: {r.keyDepressions} of {r.target} key depressions
        {r.completedPassage ? ', passage finished early.' : '.'}
      </p>

      <div className="grid">
        <div className="big"><span>Per hour</span><b>{r.kdph.toLocaleString()}</b></div>
        <div className="big"><span>Accuracy</span><b>{r.accuracy}%</b></div>
        <div className="big"><span>Time used</span><b>{fmtClock(r.seconds * 1000)}</b></div>
        <div className="big"><span>Backspaces</span><b>{r.backspaces}</b></div>
      </div>

      <h2>Words to fix</h2>
      {r.missed.length === 0 ? (
        <p className="dim">Nothing left uncorrected in the text you typed.</p>
      ) : (
        <ul className="missed">
          {r.missed.slice(0, 40).map((m, i) => (
            <li key={i}>
              <s>{m.typed}</s>
              <span>{m.expected}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="actions">
        <button className="primary" onClick={onRetry}>Try this passage again</button>
        <button className="ghost" onClick={onHome}>Choose another</button>
      </div>
    </main>
  );
}
