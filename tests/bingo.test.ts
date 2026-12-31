import { describe, expect, it } from "vitest";
import {
  bingoCount,
  celebrationFor,
  completedLines,
  isFullHouse,
  LINES,
} from "../src/shared/bingo";

const grid = (...cells: number[]) =>
  Array.from({ length: 9 }, (_, i) => cells.includes(i));

describe("LINES", () => {
  it("has 8 Lines of 3 distinct cells,", () => {
    expect(LINES).toHaveLength(8);
    for (const l of LINES) expect(new Set(l).size).toBe(3);
  });
});

describe("completedLines / bingoCount", () => {
  it("finds nothing on an empty grid", () => {
    expect(bingoCount(grid())).toBe(0);
  });
  it("finds a row, a column and a diagonal", () => {
    expect(completedLines(grid(0, 1, 2))).toEqual([0]);
    expect(completedLines(grid(1, 4, 7))).toEqual([4]);
    expect(completedLines(grid(0, 4, 8))).toEqual([6]);
    expect(completedLines(grid(2, 4, 6))).toEqual([7]);
  });
  it("counts several Lines", () => {
    expect(bingoCount(grid(0, 1, 2, 4, 6, 7, 8))).toBe(5);
  });
  it("does not count two in a Line", () => {
    expect(bingoCount(grid(0, 1, 3))).toBe(0);
  });
});

describe("isFullHouse", () => {
  it("needs every cell", () => {
    expect(isFullHouse(grid(0, 1, 2, 3, 4, 5, 6, 7, 8))).toBe(true);
    expect(isFullHouse(grid(0, 1, 2, 3, 4, 5, 6, 7))).toBe(false);
  });
});

describe("celebrationFor", () => {
  it("celebrates a new Bingo", () => {
    expect(celebrationFor(grid(0, 1, 4), grid(0, 1, 2, 4))).toBe("bingo");
  });
  it("celebrates a Full House instead of a Bingo", () => {
    expect(
      celebrationFor(
        grid(0, 1, 2, 3, 4, 5, 6, 7),
        grid(0, 1, 2, 3, 4, 5, 6, 7, 8),
      ),
    ).toBe("full-house");
  });
  it("is quiet when no new Line completes, or on unmarking", () => {
    expect(celebrationFor(grid(4), grid(0, 4))).toBeNull();
    expect(celebrationFor(grid(0, 1, 2, 4), grid(0, 1, 4))).toBeNull();
  });
});
