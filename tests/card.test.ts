import { beforeEach, describe, expect, it, vi } from "vitest";
import { handleApi } from "../src/worker/api";
import { isWeekend } from "../src/worker/card";
import type { Env } from "../src/worker/index";
import { createTestDb } from "./helpers/d1";

// Friday 2026-12-25 12:00 UTC; Saturday is 2026-12-26.
const NOW = new Date("2026-12-25T12:00:00Z");
const FRIDAY = "2026-12-25";
const SATURDAY = "2026-12-26";
const ID = "11111111-1111-4111-8111-111111111111";

describe("isWeekend", () => {
  it.each([
    ["2026-12-25", false],
    ["2026-12-26", true],
    ["2026-12-27", true],
    ["2026-12-28", false],
  ])("%s -> %s", (date, expected) => {
    expect(isWeekend(date)).toBe(expected);
  });
});

describe("GET /api/card", () => {
  let env: Env;
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(NOW);
    env = { DB: createTestDb() } as Env;
  });

  const get = (query: string, cookie: string | null = `player_id=${ID}`) =>
    handleApi(
      new Request(`https://example.com/api/card${query}`, {
        headers: cookie ? { cookie } : {},
      }),
      env,
    );
  const createPlayer = () =>
    env.DB.prepare(
      "INSERT INTO players (id, commute_modes, job_type) VALUES (?, ?, ?)",
    )
      .bind(ID, JSON.stringify(["Bus"]), "Engineering")
      .run();

  it("rejects a Player with no cookie or no Player record", async () => {
    expect((await get(`?date=${FRIDAY}`, null)).status).toBe(401);
    expect((await get(`?date=${FRIDAY}`)).status).toBe(401);
  });

  it.each([
    "?date=nope",
    "?date=2026-13-40",
    "?date=2026-12-27",
    "?date=2026-12-22",
  ])("rejects bad or distant date %s", async (q) => {
    await createPlayer();
    expect((await get(q)).status).toBe(400);
  });

  it("returns weekend on Saturday without dealing a Card", async () => {
    await createPlayer();
    const res = await get(`?date=${SATURDAY}`);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ date: SATURDAY, weekend: true });
    const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM cards").first<{
      n: number;
    }>();
    expect(n?.n).toBe(0);
  });

  it("deals and stores a Card with the Free Square in the centre", async () => {
    await createPlayer();
    const res = await get(`?date=${FRIDAY}`);
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      weekend: boolean;
      cells: {
        cell: number;
        text: string | null;
        free: boolean;
        marked: boolean;
      }[];
    };
    expect(body.weekend).toBe(false);
    expect(body.cells).toHaveLength(9);
    expect(body.cells[4]).toMatchObject({ free: true, marked: true });
    const others = body.cells.filter((c) => !c.free);
    expect(others).toHaveLength(8);
    expect(others.every((c) => c.text && !c.marked)).toBe(true);
    expect(new Set(others.map((c) => c.text)).size).toBe(8);
  });

  it("defaults to today's date", async () => {
    await createPlayer();
    const body = (await (await get("")).json()) as { date: string };
    expect(body.date).toBe(FRIDAY);
  });

  it("returns the same stored Card on later requests, with Marks", async () => {
    await createPlayer();
    const first = await (await get(`?date=${FRIDAY}`)).json();
    // Squares joining the Pool later must not change a stored Card.
    await env.DB.prepare(
      `UPDATE squares SET status = 'dropped' WHERE id IN (
         SELECT id FROM squares WHERE status = 'pool' LIMIT 20)`,
    ).run();
    expect(await (await get(`?date=${FRIDAY}`)).json()).toEqual(first);

    const card = await env.DB.prepare("SELECT id FROM cards").first<{
      id: number;
    }>();
    await env.DB.prepare("INSERT INTO marks (card_id, cell) VALUES (?, 0)")
      .bind(card?.id)
      .run();
    const after = (await (await get(`?date=${FRIDAY}`)).json()) as {
      cells: { marked: boolean }[];
    };
    expect(after.cells[0].marked).toBe(true);
  });
});
describe("PUT /api/card/marks/:cell", () => {
  let env: Env;
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(NOW);
    env = { DB: createTestDb() } as Env;
  });

  const call = (
    cell: string,
    body: unknown,
    { date = FRIDAY, cookie = `player_id=${ID}` as string | null } = {},
  ) =>
    handleApi(
      new Request(`https://example.com/api/card/marks/${cell}?date=${date}`, {
        method: "PUT",
        headers: cookie ? { cookie } : {},
        body: typeof body === "string" ? body : JSON.stringify(body),
      }),
      env,
    );
  const createPlayerWithCard = async () => {
    await env.DB.prepare(
      "INSERT INTO players (id, commute_modes, job_type) VALUES (?, ?, ?)",
    )
      .bind(ID, JSON.stringify(["Bus"]), "Engineering")
      .run();
    await handleApi(
      new Request(`https://example.com/api/card?date=${FRIDAY}`, {
        headers: { cookie: `player_id=${ID}` },
      }),
      env,
    );
  };
  const markedCells = async () =>
    (
      await env.DB.prepare("SELECT cell FROM marks ORDER BY cell").all<{
        cell: number;
      }>()
    ).results.map((r) => r.cell);

  it("rejects a Player with no cookie or no Player record", async () => {
    expect((await call("0", { marked: true }, { cookie: null })).status).toBe(
      401,
    );
    expect((await call("0", { marked: true })).status).toBe(401);
  });

  it("Marks and unmarks a cell, and returns the Card", async () => {
    await createPlayerWithCard();
    const res = await call("0", { marked: true });
    expect(res.status).toBe(200);
    const body = (await res.json()) as { cells: { marked: boolean }[] };
    expect(body.cells[0].marked).toBe(true);
    expect(await markedCells()).toEqual([0]);

    const undone = (await (await call("0", { marked: false })).json()) as {
      cells: { marked: boolean }[];
    };
    expect(undone.cells[0].marked).toBe(false);
    expect(await markedCells()).toEqual([]);
  });

  it("is idempotent", async () => {
    await createPlayerWithCard();
    await call("8", { marked: true });
    expect((await call("8", { marked: true })).status).toBe(200);
    expect(await markedCells()).toEqual([8]);
    expect((await call("3", { marked: false })).status).toBe(200);
  });

  it.each(["4", "9", "-1", "x", "01"])("rejects cell %s", async (cell) => {
    await createPlayerWithCard();
    expect((await call(cell, { marked: true })).status).toBe(400);
  });

  it.each([{}, { marked: "yes" }, null, "not json"])(
    "rejects body %j",
    async (body) => {
      await createPlayerWithCard();
      expect((await call("0", body)).status).toBe(400);
    },
  );

  it("rejects a distant date and weekends, and 404s with no Card", async () => {
    await createPlayerWithCard();
    expect(
      (await call("0", { marked: true }, { date: "2026-12-20" })).status,
    ).toBe(400);
    expect((await call("0", { marked: true }, { date: SATURDAY })).status).toBe(
      400,
    );
    expect(
      (await call("0", { marked: true }, { date: "2026-12-24" })).status,
    ).toBe(404);
  });

  it("only allows PUT", async () => {
    const res = await handleApi(
      new Request("https://example.com/api/card/marks/0", { method: "POST" }),
      env,
    );
    expect(res.status).toBe(405);
  });
});
