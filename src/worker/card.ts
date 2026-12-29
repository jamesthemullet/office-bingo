import { FREE_SQUARE_CELL } from "../shared/constants";
import { dealCard, type PoolSquare } from "../shared/deal";
import type { Profile } from "../shared/profile";
import type { Env } from "./index";
import { readPlayerId } from "./player-cookie";
import { parseCardDate } from "./profile";

const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });

export type CardCell = {
  cell: number;
  /** The Square's text. Null for the Free Square, or if the Square has since been deleted. */
  text: string | null;
  free: boolean;
  marked: boolean;
};

/** True for a YYYY-MM-DD date that falls on a Saturday or Sunday. */
export function isWeekend(date: string): boolean {
  const day = new Date(`${date}T00:00:00Z`).getUTCDay();
  return day === 0 || day === 6;
}

type PlayerRow = { commute_modes: string; job_type: string };
type CardRow = { id: number; square_ids: string };

async function loadPool(env: Env): Promise<PoolSquare[]> {
  const { results } = await env.DB.prepare(
    `SELECT s.id, s.category, s.approved_at,
            (SELECT group_concat(audience, char(31))
               FROM square_audiences a WHERE a.square_id = s.id) AS audiences
     FROM squares s WHERE s.status = 'pool'`,
  ).all<{
    id: number;
    category: "commute" | "office";
    approved_at: string | null;
    audiences: string | null;
  }>();
  return results.map((r) => ({
    id: r.id,
    category: r.category,
    audiences: r.audiences ? r.audiences.split("\u001f") : [],
    approvedAt: r.approved_at,
  }));
}

function findCard(
  env: Env,
  playerId: string,
  date: string,
): Promise<CardRow | null> {
  return env.DB.prepare(
    "SELECT id, square_ids FROM cards WHERE player_id = ? AND date = ?",
  )
    .bind(playerId, date)
    .first<CardRow>();
}

/** Lays the 8 stored Square IDs onto the 9 cells, with the Free Square in the centre. */
async function buildCells(env: Env, card: CardRow): Promise<CardCell[]> {
  const ids: number[] = JSON.parse(card.square_ids);
  const [{ results: squares }, { results: marks }] = await Promise.all([
    env.DB.prepare(
      "SELECT id, text FROM squares WHERE id IN (SELECT value FROM json_each(?))",
    )
      .bind(card.square_ids)
      .all<{ id: number; text: string }>(),
    env.DB.prepare("SELECT cell FROM marks WHERE card_id = ?")
      .bind(card.id)
      .all<{ cell: number }>(),
  ]);
  const textById = new Map(squares.map((s) => [s.id, s.text]));
  const marked = new Set(marks.map((m) => m.cell));

  const cells: CardCell[] = [];
  let next = 0;
  for (let cell = 0; cell < 9; cell++) {
    if (cell === FREE_SQUARE_CELL) {
      cells.push({ cell, text: null, free: true, marked: true });
    } else {
      cells.push({
        cell,
        text: textById.get(ids[next++]) ?? null,
        free: false,
        marked: marked.has(cell),
      });
    }
  }
  return cells;
}

/**
 * GET /api/card?date=YYYY-MM-DD: returns the Player's Card for the date,
 * dealing and storing it on the first request. Weekends return `weekend: true`.
 */
export async function handleCard(
  request: Request,
  env: Env,
): Promise<Response> {
  if (request.method !== "GET")
    return json({ error: "Method not allowed" }, 405);

  const date = parseCardDate(new URL(request.url).searchParams.get("date"));
  if (!date) return json({ error: "Invalid date" }, 400);

  const playerId = readPlayerId(request.headers.get("cookie"));
  if (!playerId) return json({ error: "No Profile yet" }, 401);
  const player = await env.DB.prepare(
    "SELECT commute_modes, job_type FROM players WHERE id = ?",
  )
    .bind(playerId)
    .first<PlayerRow>();
  if (!player) return json({ error: "No Profile yet" }, 401);

  if (isWeekend(date)) return json({ date, weekend: true });

  let card = await findCard(env, playerId, date);
  if (!card) {
    const profile: Profile = {
      commuteModes: JSON.parse(player.commute_modes),
      jobType: player.job_type as Profile["jobType"],
    };
    const deal = dealCard(await loadPool(env), profile, playerId, date);
    // OR IGNORE: two first requests can race; the stored Card wins.
    await env.DB.prepare(
      "INSERT OR IGNORE INTO cards (player_id, date, square_ids) VALUES (?, ?, ?)",
    )
      .bind(playerId, date, JSON.stringify(deal.squareIds))
      .run();
    card = await findCard(env, playerId, date);
    if (!card) return json({ error: "Could not store Card" }, 500);
  }

  return json({ date, weekend: false, cells: await buildCells(env, card) });
}
/**
 * PUT /api/card/marks/:cell?date=YYYY-MM-DD with body `{ "marked": boolean }`:
 * Marks or unmarks a cell on the Player's Card for that day. The Free Square
 * can't be changed. Returns the updated Card.
 */
export async function handleMark(
  request: Request,
  env: Env,
  rawCell: string,
): Promise<Response> {
  if (request.method !== "PUT")
    return json({ error: "Method not allowed" }, 405);

  const cell = /^\d$/.test(rawCell) ? Number(rawCell) : Number.NaN;
  if (!Number.isInteger(cell) || cell < 0 || cell > 8)
    return json({ error: "Invalid cell" }, 400);
  if (cell === FREE_SQUARE_CELL)
    return json({ error: "The Free Square is always Marked" }, 400);

  const date = parseCardDate(new URL(request.url).searchParams.get("date"));
  if (!date) return json({ error: "Invalid date" }, 400);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Body must be JSON" }, 400);
  }
  const marked = (body as { marked?: unknown } | null)?.marked;
  if (typeof marked !== "boolean")
    return json({ error: "marked must be true or false" }, 400);

  const playerId = readPlayerId(request.headers.get("cookie"));
  if (!playerId) return json({ error: "No Profile yet" }, 401);
  const player = await env.DB.prepare("SELECT id FROM players WHERE id = ?")
    .bind(playerId)
    .first();
  if (!player) return json({ error: "No Profile yet" }, 401);

  if (isWeekend(date)) return json({ error: "No Card on weekends" }, 400);

  const card = await findCard(env, playerId, date);
  if (!card) return json({ error: "No Card for that date" }, 404);

  if (marked) {
    await env.DB.prepare(
      "INSERT OR IGNORE INTO marks (card_id, cell) VALUES (?, ?)",
    )
      .bind(card.id, cell)
      .run();
  } else {
    await env.DB.prepare("DELETE FROM marks WHERE card_id = ? AND cell = ?")
      .bind(card.id, cell)
      .run();
  }

  return json({ date, weekend: false, cells: await buildCells(env, card) });
}
