import type { GuessFeedback, HardModeViolation } from "./types";

export type HardModeValidation =
  | { valid: true }
  | { valid: false; violation: HardModeViolation };

/** Enforces all green positions, yellow positions, and minimum revealed counts. */
export function validateHardModeGuess(
  rawGuess: string,
  previousGuesses: readonly GuessFeedback[]
): HardModeValidation {
  const guess = rawGuess.trim().toUpperCase();
  if (!/^[A-Z]{5}$/.test(guess)) {
    return { valid: false, violation: { type: "missing-letter", letter: "" } };
  }

  const minimumCounts = new Map<string, number>();

  for (const previous of previousGuesses) {
    const previousGuess = previous.guess.toUpperCase();
    const rowCounts = new Map<string, number>();

    for (let index = 0; index < 5; index += 1) {
      const letter = previousGuess[index];
      const state = previous.states[index];
      if (state === "correct" && guess[index] !== letter) {
        return { valid: false, violation: { type: "wrong-position", index, letter } };
      }
      if (state === "present" && guess[index] === letter) {
        return { valid: false, violation: { type: "wrong-position", index, letter } };
      }
      if (state === "correct" || state === "present") {
        rowCounts.set(letter, (rowCounts.get(letter) ?? 0) + 1);
      }
    }

    for (const [letter, count] of rowCounts) {
      minimumCounts.set(letter, Math.max(minimumCounts.get(letter) ?? 0, count));
    }
  }

  for (const [letter, required] of minimumCounts) {
    const actual = [...guess].filter((character) => character === letter).length;
    if (actual < required) {
      return {
        valid: false,
        violation: { type: "insufficient-count", letter, required }
      };
    }
  }

  return { valid: true };
}
