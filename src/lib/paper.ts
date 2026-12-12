import type { Difficulty, Paper } from '../types';

/** Set to false if you only want printable keys and space to count. */
export const COUNT_BACKSPACE = true;

export const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard'];

export const PRESETS: Record<
  Difficulty,
  { label: string; blurb: string; durationMins: number; target: number }
> = {
  easy: {
    label: 'Easy',
    blurb: 'Warm-up. Plain words, light punctuation.',
    durationMins: 15,
    target: 1500,
  },
  medium: {
    label: 'Medium',
    blurb: 'Exam pace. Commas, figures, a few names.',
    durationMins: 15,
    target: 2000,
  },
  hard: {
    label: 'Hard',
    blurb: 'Stretch. Quotes, brackets, dates, percentages.',
    durationMins: 15,
    target: 2200,
  },
};

export const JSON_TEMPLATE = `{
  "title": "Passage 1",
  "difficulty": "medium",
  "durationMins": 15,
  "targetKeyDepressions": 2000,
  "passage": "Paste your English passage here."
}`;

export const clean = (s: string) => s.replace(/\s+/g, ' ').trim();

export const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const isDifficulty = (v: unknown): v is Difficulty =>
  v === 'easy' || v === 'medium' || v === 'hard';

const posNum = (v: unknown): number | undefined =>
  typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : undefined;

export function parsePapers(
  raw: string,
  fallback: Difficulty,
): { papers: Paper[]; error?: string } {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch (e) {
    return { papers: [], error: `That is not valid JSON: ${(e as Error).message}` };
  }

  let list: unknown[];
  if (Array.isArray(data)) list = data;
  else if (data && typeof data === 'object' && Array.isArray((data as { papers?: unknown }).papers))
    list = (data as { papers: unknown[] }).papers;
  else list = [data];

  const papers: Paper[] = [];
  for (let i = 0; i < list.length; i++) {
    const item = list[i];
    if (!item || typeof item !== 'object')
      return { papers: [], error: `Item ${i + 1} should be an object with a "passage".` };
    const o = item as Record<string, unknown>;
    const text = o.passage ?? o.text;
    if (typeof text !== 'string')
      return { papers: [], error: `Item ${i + 1} needs a "passage" string.` };
    const passage = clean(text);
    if (passage.length < 40)
      return { papers: [], error: `Item ${i + 1}: the passage is too short to practise on.` };

    const difficulty = isDifficulty(o.difficulty) ? o.difficulty : fallback;
    const preset = PRESETS[difficulty];
    papers.push({
      id: uid() + i,
      title:
        typeof o.title === 'string' && o.title.trim() ? o.title.trim() : `Passage ${i + 1}`,
      difficulty,
      durationMins: posNum(o.durationMins) ?? preset.durationMins,
      target: posNum(o.targetKeyDepressions) ?? posNum(o.keyDepressions) ?? preset.target,
      passage,
    });
  }
  if (!papers.length) return { papers: [], error: 'No passages found in that JSON.' };
  return { papers };
}
