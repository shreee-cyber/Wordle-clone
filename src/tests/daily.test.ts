import { describe, expect, it } from "vitest";
import { DAILY_EPOCH, daysSinceEpoch, getDailyAnswer, getDailyPuzzleNumber, getRandomAnswer } from "../lib/daily";

const ANSWERS = ["CRANE", "SLATE", "PLANT"];

describe("daily puzzle", () => {
  it("returns zero days on the epoch date", () => expect(daysSinceEpoch(new Date(DAILY_EPOCH))).toBe(0));
  it("uses puzzle number one on the epoch date", () => expect(getDailyPuzzleNumber(new Date(DAILY_EPOCH))).toBe(1));
  it("returns the same answer throughout one UTC date", () => {
    expect(getDailyAnswer(ANSWERS, new Date("2026-11-25T01:00:00Z"))).toBe(getDailyAnswer(ANSWERS, new Date("2026-11-25T22:00:00Z")));
  });
  it("advances the answer index each day", () => {
    expect(getDailyAnswer(ANSWERS, new Date(DAILY_EPOCH + 86400000))).toBe("SLATE");
  });
  it("cycles through the answer list", () => expect(getDailyAnswer(ANSWERS, new Date(DAILY_EPOCH + 3 * 86400000))).toBe("CRANE"));
  it("selects a deterministic practice answer from an injected random value", () => expect(getRandomAnswer(ANSWERS, () => 0.5)).toBe("SLATE"));
  it("rejects an empty answer list", () => expect(() => getDailyAnswer([])).toThrow(RangeError));
  it("rejects an out-of-range random value", () => expect(() => getRandomAnswer(ANSWERS, () => 1)).toThrow(RangeError));
});
