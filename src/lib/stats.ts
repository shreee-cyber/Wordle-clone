import type { GameOutcome, GameStats, GuessDistribution } from "./types";

export interface RecordGameInput {
  outcome: GameOutcome;
  attempts: number;
  puzzleNumber: number;
}

export function createEmptyStats(): GameStats {
  return {
    gamesPlayed: 0,
    wins: 0,
    currentStreak: 0,
    maxStreak: 0,
    guessDistribution: [0, 0, 0, 0, 0, 0],
    lastPuzzleNumber: null
  };
}

export function calculateWinPercentage(stats: GameStats): number {
  return stats.gamesPlayed === 0 ? 0 : Math.round((stats.wins / stats.gamesPlayed) * 100);
}

export function recordDailyResult(stats: GameStats, input: RecordGameInput): GameStats {
  const { outcome, attempts, puzzleNumber } = input;
  if (!Number.isInteger(attempts) || attempts < 1 || attempts > 6) {
    throw new RangeError("Attempts must be an integer between 1 and 6.");
  }
  if (!Number.isInteger(puzzleNumber) || puzzleNumber < 1) {
    throw new RangeError("Puzzle number must be a positive integer.");
  }
  if (stats.lastPuzzleNumber !== null && puzzleNumber <= stats.lastPuzzleNumber) return stats;

  const gamesPlayed = stats.gamesPlayed + 1;
  const wins = stats.wins + (outcome === "win" ? 1 : 0);
  const consecutive = stats.lastPuzzleNumber !== null && puzzleNumber === stats.lastPuzzleNumber + 1;
  const currentStreak = outcome === "win" ? (consecutive ? stats.currentStreak + 1 : 1) : 0;
  const maxStreak = Math.max(stats.maxStreak, currentStreak);
  const guessDistribution: GuessDistribution = [...stats.guessDistribution] as GuessDistribution;
  if (outcome === "win") guessDistribution[attempts - 1] += 1;

  return { gamesPlayed, wins, currentStreak, maxStreak, guessDistribution, lastPuzzleNumber: puzzleNumber };
}
