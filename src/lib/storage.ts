import { createEmptyStats } from "./stats";
import type { AppSettings, GameStats, GuessFeedback, GameMode, GameStatus, ThemePreference } from "./types";

export const STATS_STORAGE_KEY = "wordle:stats:v1";
export const SETTINGS_STORAGE_KEY = "wordle:settings:v1";
export const HOW_TO_PLAY_KEY = "wordle:how-to-play-seen:v1";

export interface PersistedGame {
  mode: GameMode;
  puzzleNumber: number;
  dayKey: string;
  answer: string;
  guesses: GuessFeedback[];
  currentGuess: string;
  status: GameStatus;
  hardMode: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  hardMode: false,
  theme: "system",
  highContrast: false
};

function safeStorage(): Storage | null {
  try { return typeof window === "undefined" ? null : window.localStorage; }
  catch { return null; }
}

export function readJSON<T>(key: string, fallback: T): T {
  const storage = safeStorage();
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch { return fallback; }
}

export function writeJSON<T>(key: string, value: T): void {
  const storage = safeStorage();
  if (!storage) return;
  try { storage.setItem(key, JSON.stringify(value)); } catch { /* Storage may be full or disabled. */ }
}

export function gameStorageKey(mode: GameMode, puzzleNumber: number): string {
  return mode === "daily" ? `wordle:daily:${puzzleNumber}:v1` : "wordle:practice:v1";
}

export function loadStats(): GameStats {
  const stored = readJSON<Partial<GameStats>>(STATS_STORAGE_KEY, {});
  const empty = createEmptyStats();
  if (!stored || typeof stored !== "object") return empty;
  const distribution = Array.isArray(stored.guessDistribution) && stored.guessDistribution.length === 6
    ? stored.guessDistribution.map((value) => Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0) as GameStats["guessDistribution"]
    : empty.guessDistribution;
  return {
    gamesPlayed: Number.isFinite(stored.gamesPlayed) ? Math.max(0, Number(stored.gamesPlayed)) : 0,
    wins: Number.isFinite(stored.wins) ? Math.max(0, Number(stored.wins)) : 0,
    currentStreak: Number.isFinite(stored.currentStreak) ? Math.max(0, Number(stored.currentStreak)) : 0,
    maxStreak: Number.isFinite(stored.maxStreak) ? Math.max(0, Number(stored.maxStreak)) : 0,
    guessDistribution: distribution,
    lastPuzzleNumber: Number.isInteger(stored.lastPuzzleNumber) ? Number(stored.lastPuzzleNumber) : null
  };
}

export function loadSettings(): AppSettings {
  const stored = readJSON<Partial<AppSettings>>(SETTINGS_STORAGE_KEY, {});
  const theme: ThemePreference = stored.theme === "light" || stored.theme === "dark" ? stored.theme : "system";
  return {
    hardMode: Boolean(stored.hardMode),
    theme,
    highContrast: Boolean(stored.highContrast)
  };
}
