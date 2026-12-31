import { CARD_SIZE } from "./constants";

/** Every Line on the Card as cell indexes: 3 rows, 3 columns and 2 diagonals. */
export const LINES: readonly (readonly number[])[] = (() => {
  const n = CARD_SIZE;
  const idx = (r: number, c: number) => r * n + c;
  const range = [...Array(n).keys()];
  return [
    ...range.map((r) => range.map((c) => idx(r, c))),
    ...range.map((c) => range.map((r) => idx(r, c))),
    range.map((i) => idx(i, i)),
    range.map((i) => idx(i, n - 1 - i)),
  ];
})();

/** The Lines where every cell is Marked. Completing one is a Bingo. */
export function completedLines(marked: readonly boolean[]): number[] {
  return LINES.flatMap((line, i) => (line.every((c) => marked[c]) ? [i] : []));
}

/** The number of Bingos (completed Lines) on the Card. */
export const bingoCount = (marked: readonly boolean[]): number =>
  completedLines(marked).length;

/** A Full House is every Line complete. */
export const isFullHouse = (marked: readonly boolean[]): boolean =>
  bingoCount(marked) === LINES.length;

export type Celebration = "bingo" | "full-house" | null;

/** What to celebrate after a Mark changes the Card from `before` to `after`. */
export function celebrationFor(
  before: readonly boolean[],
  after: readonly boolean[],
): Celebration {
  if (isFullHouse(after) && !isFullHouse(before)) return "full-house";
  if (bingoCount(after) > bingoCount(before)) return "bingo";
  return null;
}
