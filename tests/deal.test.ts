import { describe, expect, it } from "vitest";
import { dealCard, type PoolSquare } from "../src/shared/deal";
import type { Profile } from "../src/shared/profile";

const profile: Profile = { commuteModes: ["Bus", "Walk"], jobType: "Design" };

let nextId = 1;
const sq = (
  category: "commute" | "office",
  audiences: string[],
  approvedAt: string | null = "2020-01-01T00:00:00Z",
): PoolSquare => ({ id: nextId++, category, audiences, approvedAt });

const many = (n: number, category: "commute" | "office", audiences: string[]) =>
  Array.from({ length: n }, () => sq(category, audiences));

function fullPool(): PoolSquare[] {
  nextId = 1;
  return [
    ...many(6, "commute", ["any"]),
    ...many(4, "commute", ["Bus"]),
    ...many(4, "commute", ["Car"]),
    ...many(8, "office", ["any"]),
    ...many(4, "office", ["Design"]),
    ...many(4, "office", ["Sales"]),
  ];
}

const byId = (pool: PoolSquare[]) => new Map(pool.map((s) => [s.id, s]));

describe("dealCard", () => {
  it("deals 3 commute and 5 office Squares with no repeats", () => {
    const pool = fullPool();
    const { squareIds, complete } = dealCard(pool, profile, "p1", "2026-03-02");
    const map = byId(pool);
    expect(complete).toBe(true);
    expect(squareIds).toHaveLength(8);
    expect(new Set(squareIds).size).toBe(8);
    const cats = squareIds.map((id) => map.get(id)?.category);
    expect(cats.filter((c) => c === "commute")).toHaveLength(3);
    expect(cats.filter((c) => c === "office")).toHaveLength(5);
  });

  it("is the same for the same Player and date, and differs otherwise", () => {
    const pool = fullPool();
    const a = dealCard(pool, profile, "p1", "2026-03-02");
    expect(dealCard(pool, profile, "p1", "2026-03-02")).toEqual(a);
    expect(dealCard([...pool].reverse(), profile, "p1", "2026-03-02")).toEqual(
      a,
    );
    const others = ["p2", "p3", "p4"].map((p) =>
      dealCard(pool, profile, p, "2026-03-02").squareIds.join(),
    );
    const otherDay = dealCard(
      pool,
      profile,
      "p1",
      "2026-03-03",
    ).squareIds.join();
    expect([...others, otherDay].some((x) => x !== a.squareIds.join())).toBe(
      true,
    );
  });

  it("includes at least 2 commute and 3 office Profile-specific Squares", () => {
    const pool = fullPool();
    const map = byId(pool);
    for (let i = 0; i < 25; i++) {
      const { squareIds } = dealCard(pool, profile, `p${i}`, "2026-03-02");
      const chosen = squareIds.map((id) => map.get(id) as PoolSquare);
      const commute = chosen.filter(
        (s) => s.category === "commute" && s.audiences.includes("Bus"),
      );
      const office = chosen.filter(
        (s) => s.category === "office" && s.audiences.includes("Design"),
      );
      expect(commute.length).toBeGreaterThanOrEqual(2);
      expect(office.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("never deals Squares for another Audience", () => {
    const pool = fullPool();
    const map = byId(pool);
    for (let i = 0; i < 25; i++) {
      const { squareIds } = dealCard(pool, profile, `p${i}`, "2026-03-02");
      for (const id of squareIds) {
        const a = map.get(id)?.audiences ?? [];
        expect(a.includes("Car") || a.includes("Sales")).toBe(false);
      }
    }
  });

  it("matches any of a Player's Commute Modes", () => {
    nextId = 1;
    const pool = [
      ...many(3, "commute", ["Walk"]),
      ...many(5, "commute", ["any"]),
      ...many(8, "office", ["any"]),
    ];
    const map = byId(pool);
    const { squareIds } = dealCard(pool, profile, "p1", "2026-03-02");
    const walk = squareIds.filter((id) =>
      map.get(id)?.audiences.includes("Walk"),
    );
    expect(walk.length).toBeGreaterThanOrEqual(2);
  });

  it("leaves out Squares that joined the Pool today", () => {
    const base = fullPool();
    const fresh = many(3, "office", ["Design"]).map((s) => ({
      ...s,
      approvedAt: "2026-03-02T09:00:00.000Z",
    }));
    const pool = [...base, ...fresh];
    const freshIds = new Set(fresh.map((s) => s.id));
    for (let i = 0; i < 20; i++) {
      const { squareIds } = dealCard(pool, profile, `p${i}`, "2026-03-02");
      expect(squareIds.some((id) => freshIds.has(id))).toBe(false);
    }
    const tomorrow = Array.from(
      { length: 40 },
      (_, i) => dealCard(pool, profile, `p${i}`, "2026-03-03").squareIds,
    ).flat();
    expect(tomorrow.some((id) => freshIds.has(id))).toBe(true);
  });

  it("uses fewer Profile-specific Squares when not enough exist", () => {
    nextId = 1;
    const pool = [
      ...many(1, "commute", ["Bus"]),
      ...many(6, "commute", ["any"]),
      ...many(1, "office", ["Design"]),
      ...many(8, "office", ["any"]),
    ];
    const map = byId(pool);
    const { squareIds, complete } = dealCard(pool, profile, "p1", "2026-03-02");
    expect(complete).toBe(true);
    const spec = squareIds.filter(
      (id) => !map.get(id)?.audiences.includes("any"),
    );
    expect(spec).toHaveLength(2);
  });

  it("falls back to Profile-specific Squares when general ones run out", () => {
    nextId = 1;
    const pool = [
      ...many(5, "commute", ["Bus"]),
      ...many(6, "office", ["Design"]),
    ];
    const { squareIds, complete } = dealCard(pool, profile, "p1", "2026-03-02");
    expect(complete).toBe(true);
    expect(squareIds).toHaveLength(8);
  });

  it("returns an incomplete Card for a thin Pool instead of failing", () => {
    nextId = 1;
    const pool = [
      ...many(2, "commute", ["any"]),
      ...many(3, "office", ["any"]),
    ];
    const { squareIds, complete } = dealCard(pool, profile, "p1", "2026-03-02");
    expect(complete).toBe(false);
    expect(squareIds).toHaveLength(5);
    expect(dealCard([], profile, "p1", "2026-03-02")).toEqual({
      squareIds: [],
      complete: false,
    });
  });
});
