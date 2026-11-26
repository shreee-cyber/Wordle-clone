import { describe, expect, it } from "vitest";
import { validateHardModeGuess } from "../lib/hardMode";
import type { GuessFeedback } from "../lib/types";

const hints: GuessFeedback[] = [{ guess: "CRANE", states: ["correct", "present", "absent", "absent", "absent"] }];

describe("hard mode", () => {
  it("accepts a guess that follows previous hints", () => expect(validateHardModeGuess("CATER", hints)).toEqual({ valid: true }));
  it("rejects moving a green letter", () => expect(validateHardModeGuess("ACORN", hints)).toMatchObject({ valid: false, violation: { type: "wrong-position", index: 0, letter: "C" } }));
  it("requires a yellow letter", () => expect(validateHardModeGuess("CLEAN", hints)).toMatchObject({ valid: false, violation: { type: "insufficient-count", letter: "R", required: 1 } }));
  it("prevents a yellow letter remaining in its old position", () => expect(validateHardModeGuess("CRATE", hints)).toMatchObject({ valid: false, violation: { type: "wrong-position", index: 1, letter: "R" } }));
  it("accepts any five-letter guess before hints exist", () => expect(validateHardModeGuess("CRANE", [])).toEqual({ valid: true }));
  it("preserves repeated-letter minimum counts", () => {
    const repeated: GuessFeedback[] = [{ guess: "APPLE", states: ["correct", "present", "absent", "absent", "absent"] }];
    expect(validateHardModeGuess("AMEND", repeated)).toMatchObject({ valid: false, violation: { type: "insufficient-count", letter: "P", required: 1 } });
  });
});
