import type { MissedWord } from '../types';

export function tally(passage: string, typed: string) {
  let correct = 0;
  let wrong = 0;
  const n = Math.min(passage.length, typed.length);
  for (let i = 0; i < n; i++) {
    if (passage[i] === typed[i]) correct++;
    else wrong++;
  }
  return { correct, wrong };
}

export function accuracyPct(passage: string, typed: string): number {
  if (!typed.length) return 0;
  const { correct } = tally(passage, typed);
  return Math.round((correct / typed.length) * 1000) / 10;
}

export function perHour(keyDepressions: number, elapsedMs: number): number {
  const mins = Math.max(elapsedMs, 1000) / 60000;
  return Math.round(keyDepressions / mins * 60);
}

export function missedWords(passage: string, typed: string): MissedWord[] {
  const out: MissedWord[] = [];
  const re = /\S+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(passage))) {
    const start = m.index;
    if (start >= typed.length) break;
    const word = m[0];
    const slice = typed.slice(start, Math.min(start + word.length, typed.length));
    if (slice !== word.slice(0, slice.length)) out.push({ expected: word, typed: slice });
  }
  return out;
}

export function fmtClock(ms: number): string {
  const total = Math.ceil(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
