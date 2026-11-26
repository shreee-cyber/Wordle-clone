import { VALID_GUESS_SET } from "../data/words";
import { validateHardModeGuess } from "./hardMode";
import { MAX_ATTEMPTS, WORD_LENGTH, type GuessFeedback, type GuessValidationResult, type TileState } from "./types";

export { MAX_ATTEMPTS };
const WORD_PATTERN = /^[A-Z]{5}$/;

/** Pure Wordle evaluator. Greens are resolved before remaining yellow counts. */
export function evaluateGuess(guess: string, answer: string): TileState[] {
  const normalizedGuess = guess.trim().toUpperCase();
  const normalizedAnswer = answer.trim().toUpperCase();
  if (!WORD_PATTERN.test(normalizedGuess) || !WORD_PATTERN.test(normalizedAnswer)) {
    throw new RangeError("Guess and answer must contain exactly five letters.");
  }

  const result: TileState[] = Array(WORD_LENGTH).fill("absent");
  const remaining = new Map<string, number>();

  for (let index = 0; index < WORD_LENGTH; index += 1) {
    if (normalizedGuess[index] === normalizedAnswer[index]) {
      result[index] = "correct";
    } else {
      const letter = normalizedAnswer[index];
      remaining.set(letter, (remaining.get(letter) ?? 0) + 1);
    }
  }

  for (let index = 0; index < WORD_LENGTH; index += 1) {
    if (result[index] === "correct") continue;
    const letter = normalizedGuess[index];
    const count = remaining.get(letter) ?? 0;
    if (count > 0) {
      result[index] = "present";
      remaining.set(letter, count - 1);
    }
  }

  return result;
}

export function validateGuess(
  rawGuess: string,
  options: { hardMode?: boolean; previousGuesses?: readonly GuessFeedback[] } = {}
): GuessValidationResult {
  const guess = rawGuess.trim().toUpperCase();
  if (guess.length < WORD_LENGTH) return { valid: false, error: "not-enough-letters" };
  if (!WORD_PATTERN.test(guess) || !VALID_GUESS_SET.has(guess)) {
    return { valid: false, error: "not-in-word-list" };
  }
  if (options.hardMode) {
    const hardMode = validateHardModeGuess(guess, options.previousGuesses ?? []);
    if (!hardMode.valid) return { valid: false, error: "hard-mode", violation: hardMode.violation };
  }
  return { valid: true, guess };
}
