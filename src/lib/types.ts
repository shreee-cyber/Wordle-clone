export const WORD_LENGTH = 5;
export const MAX_ATTEMPTS = 6;

export type TileState = "correct" | "present" | "absent";
export type GameStatus = "playing" | "won" | "lost";
export type GameMode = "daily" | "practice";
export type GameOutcome = "win" | "loss";
export type ThemePreference = "system" | "light" | "dark";

export interface GuessFeedback {
  guess: string;
  states: TileState[];
}

export type GuessDistribution = [number, number, number, number, number, number];

export interface GameStats {
  gamesPlayed: number;
  wins: number;
  currentStreak: number;
  maxStreak: number;
  guessDistribution: GuessDistribution;
  lastPuzzleNumber: number | null;
}

export interface AppSettings {
  hardMode: boolean;
  theme: ThemePreference;
  highContrast: boolean;
}

export type GuessValidationError =
  | "not-enough-letters"
  | "not-in-word-list"
  | "hard-mode";

export type HardModeViolation =
  | { type: "missing-letter"; letter: string }
  | { type: "wrong-position"; index: number; letter: string }
  | { type: "insufficient-count"; letter: string; required: number };

export type GuessValidationResult =
  | { valid: true; guess: string }
  | { valid: false; error: GuessValidationError; violation?: HardModeViolation };
