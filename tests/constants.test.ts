import { describe, expect, it } from "vitest";
import {
  ANY_AUDIENCE,
  CARD_COMMUTE_SQUARES,
  CARD_MIN_PROFILE_COMMUTE,
  CARD_MIN_PROFILE_OFFICE,
  CARD_OFFICE_SQUARES,
  CARD_SIZE,
  COMMUTE_MODES,
  DAILY_SUGGESTION_LIMIT,
  DROP_SCORE,
  FREE_SQUARE_CELL,
  INITIAL_SUGGESTION_SCORE,
  JOB_TYPES,
  POOL_SCORE,
  SUGGESTION_MAX_LENGTH,
  SUGGESTION_MIN_LENGTH,
} from "../src/shared/constants";

describe("constants", () => {
  it("lists the Commute Modes", () => {
    expect(COMMUTE_MODES).toEqual([
      "Train or Tube",
      "Bus",
      "Car",
      "Bike",
      "Walk",
    ]);
  });

  it("lists the Job Types, ending with Other", () => {
    expect(JOB_TYPES).toHaveLength(11);
    expect(JOB_TYPES.at(-1)).toBe("Other");
    expect(new Set(JOB_TYPES).size).toBe(JOB_TYPES.length);
  });

  it("keeps 'any' out of the Commute Mode and Job Type lists", () => {
    expect(COMMUTE_MODES as readonly string[]).not.toContain(ANY_AUDIENCE);
    expect(JOB_TYPES as readonly string[]).not.toContain(ANY_AUDIENCE);
  });

  it("has the Score thresholds", () => {
    expect(POOL_SCORE).toBe(5);
    expect(DROP_SCORE).toBe(-3);
    expect(INITIAL_SUGGESTION_SCORE).toBe(1);
  });

  it("has the daily Suggestion limit and text length", () => {
    expect(DAILY_SUGGESTION_LIMIT).toBe(5);
    expect(SUGGESTION_MIN_LENGTH).toBe(4);
    expect(SUGGESTION_MAX_LENGTH).toBe(70);
  });

  it("has a Card shape that fills the grid around the Free Square", () => {
    expect(CARD_COMMUTE_SQUARES).toBe(3);
    expect(CARD_OFFICE_SQUARES).toBe(5);
    expect(CARD_COMMUTE_SQUARES + CARD_OFFICE_SQUARES + 1).toBe(
      CARD_SIZE * CARD_SIZE,
    );
    expect(FREE_SQUARE_CELL).toBe(Math.floor((CARD_SIZE * CARD_SIZE) / 2));
    expect(CARD_MIN_PROFILE_COMMUTE).toBeLessThanOrEqual(CARD_COMMUTE_SQUARES);
    expect(CARD_MIN_PROFILE_OFFICE).toBeLessThanOrEqual(CARD_OFFICE_SQUARES);
  });
});
