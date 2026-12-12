import { useState } from 'react';
import type { Attempt, Difficulty, Paper, Result } from './types';
import { useLocalState } from './hooks/useLocalState';
import Setup from './components/Setup';
import Test from './components/Test';
import Results from './components/Results';

type Screen = 'setup' | 'test' | 'result';

export default function App() {
  const [screen, setScreen] = useState<Screen>('setup');
  const [paper, setPaper] = useState<Paper | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [run, setRun] = useState(0);

  const [attempts, setAttempts] = useLocalState<Attempt[]>('dest.attempts.v1', []);
  const [library, setLibrary] = useLocalState<Paper[]>('dest.library.v1', []);
  const [difficulty, setDifficulty] = useLocalState<Difficulty>('dest.difficulty.v1', 'medium');

  const start = (p: Paper) => {
    setPaper(p);
    setRun((n) => n + 1);
    setScreen('test');
  };

  const finish = (r: Result) => {
    const attempt: Attempt = {
      id: r.id,
      paperTitle: r.paperTitle,
      difficulty: r.difficulty,
      at: r.at,
      keyDepressions: r.keyDepressions,
      target: r.target,
      accuracy: r.accuracy,
      kdph: r.kdph,
      seconds: r.seconds,
      reached: r.reached,
    };
    setAttempts((a) => [...a, attempt].slice(-200));
    setResult(r);
    setScreen('result');
  };

  if (screen === 'test' && paper)
    return <Test key={run} paper={paper} onFinish={finish} onQuit={() => setScreen('setup')} />;
  if (screen === 'result' && result && paper)
    return <Results result={result} onRetry={() => start(paper)} onHome={() => setScreen('setup')} />;

  return (
    <Setup
      difficulty={difficulty}
      setDifficulty={setDifficulty}
      library={library}
      setLibrary={setLibrary}
      attempts={attempts}
      clearAttempts={() => setAttempts([])}
      onStart={start}
    />
  );
}
