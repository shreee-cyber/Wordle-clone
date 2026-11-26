import { describe, expect, it } from "vitest";
import { evaluateGuess, validateGuess } from "../lib/game";
import { VALID_GUESS_SET } from "../data/words";

describe("evaluateGuess", () => {
  it("marks every letter correct when the guess matches", () => {
    expect(evaluateGuess("CRANE", "CRANE")).toEqual(["correct", "correct", "correct", "correct", "correct"]);
  });
  it("marks every letter absent when none match", () => {
    expect(evaluateGuess("JUMPS", "CRANE")).toEqual(["absent", "absent", "absent", "absent", "absent"]);
  });
  it("handles duplicate letters correctly: ABBEY vs BABES", () => {
    expect(evaluateGuess("BABES", "ABBEY")).toEqual(["present", "present", "correct", "correct", "absent"]);
  });
  it("does not over-assign yellow states for repeated letters", () => {
    expect(evaluateGuess("ALLOT", "APPLE")).toEqual(["correct", "present", "absent", "absent", "absent"]);
  });
  it("handles repeated letters in both words", () => {
    expect(evaluateGuess("SHEEP", "EERIE")).toEqual(["absent", "absent", "present", "present", "absent"]);
  });
  it("is case-insensitive", () => {
    expect(evaluateGuess("crane", "CRANE")).toEqual(["correct", "correct", "correct", "correct", "correct"]);
  });
  it("rejects words that are not five letters", () => {
    expect(() => evaluateGuess("CAT", "CRANE")).toThrow(RangeError);
  });
});

describe("validateGuess", () => {
  it("rejects short guesses", () => expect(validateGuess("CAT")).toEqual({ valid: false, error: "not-enough-letters" }));
  it("rejects words outside the dictionary", () => expect(validateGuess("ZZZZZ")).toEqual({ valid: false, error: "not-in-word-list" }));
  it("accepts a valid dictionary word", () => expect(validateGuess("CRANE")).toEqual({ valid: true, guess: "CRANE" }));
  it("normalizes lowercase guesses", () => expect(validateGuess("crane")).toEqual({ valid: true, guess: "CRANE" }));
  it("checks the word list rather than accepting any five letters", () => expect(VALID_GUESS_SET.has("ZZZZZ")).toBe(false));
});
