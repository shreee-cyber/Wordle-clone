import { describe, expect, it } from "vitest";
import { calculateWinPercentage, createEmptyStats, recordDailyResult } from "../lib/stats";

describe("statistics", () => {
  it("creates empty statistics", () => expect(createEmptyStats()).toMatchObject({ gamesPlayed: 0, wins: 0, currentStreak: 0, maxStreak: 0, guessDistribution: [0, 0, 0, 0, 0, 0], lastPuzzleNumber: null }));
  it("returns zero win percentage with no games", () => expect(calculateWinPercentage(createEmptyStats())).toBe(0));
  it("records a win and the attempt distribution", () => {
    const stats = recordDailyResult(createEmptyStats(), { outcome: "win", attempts: 3, puzzleNumber: 1 });
    expect(stats.gamesPlayed).toBe(1); expect(stats.wins).toBe(1); expect(stats.guessDistribution).toEqual([0, 0, 1, 0, 0, 0]);
  });
  it("calculates win percentage", () => {
    let stats = recordDailyResult(createEmptyStats(), { outcome: "win", attempts: 2, puzzleNumber: 1 });
    stats = recordDailyResult(stats, { outcome: "loss", attempts: 6, puzzleNumber: 2 });
    expect(calculateWinPercentage(stats)).toBe(50);
  });
  it("increments consecutive winning streaks", () => {
    let stats = recordDailyResult(createEmptyStats(), { outcome: "win", attempts: 3, puzzleNumber: 1 });
    stats = recordDailyResult(stats, { outcome: "win", attempts: 2, puzzleNumber: 2 });
    expect(stats.currentStreak).toBe(2); expect(stats.maxStreak).toBe(2);
  });
  it("resets streak after a loss", () => {
    let stats = recordDailyResult(createEmptyStats(), { outcome: "win", attempts: 2, puzzleNumber: 1 });
    stats = recordDailyResult(stats, { outcome: "loss", attempts: 6, puzzleNumber: 2 });
    expect(stats.currentStreak).toBe(0); expect(stats.maxStreak).toBe(1);
  });
  it("resets streak when a puzzle is skipped", () => {
    let stats = recordDailyResult(createEmptyStats(), { outcome: "win", attempts: 2, puzzleNumber: 1 });
    stats = recordDailyResult(stats, { outcome: "win", attempts: 3, puzzleNumber: 3 });
    expect(stats.currentStreak).toBe(1);
  });
  it("does not count the same puzzle twice", () => {
    let stats = recordDailyResult(createEmptyStats(), { outcome: "win", attempts: 2, puzzleNumber: 1 });
    stats = recordDailyResult(stats, { outcome: "win", attempts: 3, puzzleNumber: 1 });
    expect(stats.gamesPlayed).toBe(1);
  });
});
