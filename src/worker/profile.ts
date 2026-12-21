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

  const identity = identifyPlayer(request);
  const { profile } = result;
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

  return withPlayerCookie(json({ profile }), identity);
}

export function handleProfile(request: Request, env: Env): Promise<Response> {
  if (request.method === "GET") return getProfile(request, env);
  if (request.method === "PUT") return putProfile(request, env);
  return Promise.resolve(json({ error: "Method not allowed" }, 405));
}
