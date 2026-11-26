const DAY_IN_MS = 24 * 60 * 60 * 1000;
export const DAILY_EPOCH = Date.UTC(2021, 5, 19);

export function daysSinceEpoch(date: Date = new Date()): number {
  if (Number.isNaN(date.getTime())) throw new RangeError("Invalid date supplied.");
  const utcDate = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  return Math.floor((utcDate - DAILY_EPOCH) / DAY_IN_MS);
}

export function getDailyPuzzleNumber(date: Date = new Date()): number {
  return daysSinceEpoch(date) + 1;
}

export function getDailyAnswer(answers: readonly string[], date: Date = new Date()): string {
  if (answers.length === 0) throw new RangeError("The answers list cannot be empty.");
  const dayNumber = daysSinceEpoch(date);
  const index = ((dayNumber % answers.length) + answers.length) % answers.length;
  return answers[index];
}

export function getRandomAnswer(answers: readonly string[], random: () => number = Math.random): string {
  if (answers.length === 0) throw new RangeError("The answers list cannot be empty.");
  const value = random();
  if (!Number.isFinite(value) || value < 0 || value >= 1) {
    throw new RangeError("The random function must return a value from 0 to less than 1.");
  }
  return answers[Math.floor(value * answers.length)];
}

export function getMillisecondsUntilNextDaily(now: Date = new Date()): number {
  if (Number.isNaN(now.getTime())) throw new RangeError("Invalid date supplied.");
  const nextUtcDay = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  return Math.max(0, nextUtcDay - now.getTime());
}
