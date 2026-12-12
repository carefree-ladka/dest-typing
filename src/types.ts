export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Paper {
  id: string;
  title: string;
  difficulty: Difficulty;
  durationMins: number;
  target: number; // key depressions to reach
  passage: string;
  builtIn?: boolean;
}

export interface Attempt {
  id: string;
  paperTitle: string;
  difficulty: Difficulty;
  at: number;
  keyDepressions: number;
  target: number;
  accuracy: number; // percent
  kdph: number; // key depressions per hour
  seconds: number;
  reached: boolean;
}

export interface MissedWord {
  expected: string;
  typed: string;
}

export interface Result extends Attempt {
  backspaces: number;
  typedChars: number;
  completedPassage: boolean;
  missed: MissedWord[];
}
