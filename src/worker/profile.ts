import { type Profile, validateProfile } from "../shared/profile";
import type { Env } from "./index";
import {
  identifyPlayer,
  readPlayerId,
  withPlayerCookie,
} from "./player-cookie";

const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });

type PlayerRow = { commute_modes: string; job_type: string };

/**
 * What a Profile change did to today's Card:
 * - "none": no Card to touch (new Player, no Card today, or nothing changed)
 * - "redealt": nothing was Marked, so today's Card was cleared and is re-dealt on the next request
 * - "tomorrow": something is already Marked, so the change applies from the next Card
 */
export type CardEffect = "none" | "redealt" | "tomorrow";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 24 * 60 * 60 * 1000;

/** A YYYY-MM-DD date no more than a day away from server time, else null. */
export function parseCardDate(
  raw: string | null,
  now: Date = new Date(),
): string | null {
  if (raw === null) return now.toISOString().slice(0, 10);
  if (!DATE_RE.test(raw)) return null;
  const t = Date.parse(`${raw}T00:00:00Z`);
  if (Number.isNaN(t) || new Date(t).toISOString().slice(0, 10) !== raw)
    return null;
  // Local dates can sit a day either side of UTC.
  return Math.abs(
    t - Date.parse(`${now.toISOString().slice(0, 10)}T00:00:00Z`),
  ) <= DAY_MS
    ? raw
    : null;
}

/** Re-deals today's Card if nothing is Marked; otherwise the change starts tomorrow. */
async function applyToTodaysCard(
  env: Env,
  playerId: string,
  date: string,
): Promise<CardEffect> {
  const card = await env.DB.prepare(
    "SELECT id FROM cards WHERE player_id = ? AND date = ?",
  )
    .bind(playerId, date)
    .first<{ id: number }>();
  if (!card) return "none";
  const marks = await env.DB.prepare(
    "SELECT COUNT(*) AS n FROM marks WHERE card_id = ?",
  )
    .bind(card.id)
    .first<{ n: number }>();
  if ((marks?.n ?? 0) > 0) return "tomorrow";
  await env.DB.prepare("DELETE FROM cards WHERE id = ?").bind(card.id).run();
  return "redealt";
}

/** GET /api/profile: reads the Profile back. 404 if this browser has no Player yet. */
async function getProfile(request: Request, env: Env): Promise<Response> {
  const playerId = readPlayerId(request.headers.get("cookie"));
  if (!playerId) return json({ error: "No Profile yet" }, 404);

  const row = await env.DB.prepare(
    "SELECT commute_modes, job_type FROM players WHERE id = ?",
  )
    .bind(playerId)
    .first<PlayerRow>();
  if (!row) return json({ error: "No Profile yet" }, 404);

  const profile: Profile = {
    commuteModes: JSON.parse(row.commute_modes),
    jobType: row.job_type as Profile["jobType"],
  };
  return json({ profile });
}

/**
 * PUT /api/profile: creates the Player when onboarding finishes and updates
 * the Profile afterwards. Issues the Player cookie on first use.
 */
async function putProfile(request: Request, env: Env): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Body must be valid JSON" }, 400);
  }

  const result = validateProfile(body);
  if (!result.ok) return json({ error: result.error }, 400);

  const date = parseCardDate(new URL(request.url).searchParams.get("date"));
  if (!date) return json({ error: "Invalid date" }, 400);

  const identity = identifyPlayer(request);
  const { profile } = result;
  const before = await env.DB.prepare(
    "SELECT commute_modes, job_type FROM players WHERE id = ?",
  )
    .bind(identity.playerId)
    .first<PlayerRow>();
  await env.DB.prepare(
    `INSERT INTO players (id, commute_modes, job_type) VALUES (?, ?, ?)
     ON CONFLICT (id) DO UPDATE SET
       commute_modes = excluded.commute_modes,
       job_type = excluded.job_type`,
  )
    .bind(
      identity.playerId,
      JSON.stringify(profile.commuteModes),
      profile.jobType,
    )
    .run();

  const changed =
    before !== null &&
    (before.commute_modes !== JSON.stringify(profile.commuteModes) ||
      before.job_type !== profile.jobType);
  const cardEffect: CardEffect = changed
    ? await applyToTodaysCard(env, identity.playerId, date)
    : "none";

  return withPlayerCookie(json({ profile, cardEffect }), identity);
}

export function handleProfile(request: Request, env: Env): Promise<Response> {
  if (request.method === "GET") return getProfile(request, env);
  if (request.method === "PUT") return putProfile(request, env);
  return Promise.resolve(json({ error: "Method not allowed" }, 405));
}
