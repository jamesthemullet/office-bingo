import {
  DAILY_SUGGESTION_LIMIT,
  INITIAL_SUGGESTION_SCORE,
} from "../shared/constants";
import {
  matchesProfile,
  type SquareCategory,
  validateSuggestion,
} from "../shared/suggestion";
import type { Env } from "./index";
import { readPlayerId } from "./player-cookie";

const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });

/**
 * POST /api/suggestions: a Player makes a Suggestion. It starts at a Score of
 * 1 (the suggester's own upvote), limited to 5 a day (UTC day).
 */
async function postSuggestion(request: Request, env: Env): Promise<Response> {
  const playerId = readPlayerId(request.headers.get("cookie"));
  const player = playerId
    ? await env.DB.prepare("SELECT id FROM players WHERE id = ?")
        .bind(playerId)
        .first<{ id: string }>()
    : null;
  if (!playerId || !player) {
    return json({ error: "Finish onboarding to make a Suggestion" }, 401);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Body must be valid JSON" }, 400);
  }
  const result = validateSuggestion(body);
  if (!result.ok) return json({ error: result.error }, 400);
  const { suggestion, textKey } = result;

  const today = new Date().toISOString().slice(0, 10);
  const made = await env.DB.prepare(
    "SELECT COUNT(*) AS n FROM squares WHERE suggested_by = ? AND substr(created_at, 1, 10) = ?",
  )
    .bind(playerId, today)
    .first<{ n: number }>();
  if ((made?.n ?? 0) >= DAILY_SUGGESTION_LIMIT) {
    return json(
      { error: `You can make ${DAILY_SUGGESTION_LIMIT} Suggestions a day` },
      429,
    );
  }

  const existing = await env.DB.prepare(
    "SELECT id FROM squares WHERE text_key = ?",
  )
    .bind(textKey)
    .first<{ id: number }>();
  if (existing) return json({ error: "That Square already exists" }, 409);

  const inserted = await env.DB.prepare(
    `INSERT INTO squares (text, text_key, category, status, score, suggested_by)
     VALUES (?, ?, ?, 'suggestion', ?, ?) RETURNING id`,
  )
    .bind(
      suggestion.text,
      textKey,
      suggestion.category,
      INITIAL_SUGGESTION_SCORE,
      playerId,
    )
    .first<{ id: number }>();
  if (!inserted) return json({ error: "Could not save Suggestion" }, 500);

  for (const audience of suggestion.audience) {
    await env.DB.prepare(
      "INSERT INTO square_audiences (square_id, audience) VALUES (?, ?)",
    )
      .bind(inserted.id, audience)
      .run();
  }
  // The suggester's own upvote.
  await env.DB.prepare(
    "INSERT INTO votes (square_id, player_id, value) VALUES (?, ?, 1)",
  )
    .bind(inserted.id, playerId)
    .run();

  return json(
    {
      suggestion: {
        id: inserted.id,
        ...suggestion,
        score: INITIAL_SUGGESTION_SCORE,
      },
    },
    201,
  );
}

type SuggestionRow = {
  id: number;
  text: string;
  category: SquareCategory;
  score: number;
  suggested_by: string | null;
  created_at: string;
  audience: string | null;
  my_vote: number | null;
};

/**
 * GET /api/suggestions: open Suggestions, newest first, with the ones whose
 * Audience matches the Player's Profile first. By default only those matching
 * Suggestions are returned; `?all=1` returns everything. Includes the Player's
 * own vote.
 */
async function getSuggestions(request: Request, env: Env): Promise<Response> {
  const playerId = readPlayerId(request.headers.get("cookie"));
  const player = playerId
    ? await env.DB.prepare(
        "SELECT commute_modes, job_type FROM players WHERE id = ?",
      )
        .bind(playerId)
        .first<{ commute_modes: string; job_type: string }>()
    : null;
  if (!playerId || !player) {
    return json({ error: "Finish onboarding to see Suggestions" }, 401);
  }
  const profile = {
    commuteModes: JSON.parse(player.commute_modes) as string[],
    jobType: player.job_type,
  };
  const all = new URL(request.url).searchParams.get("all") === "1";

  const { results } = await env.DB.prepare(
    `SELECT s.id, s.text, s.category, s.score, s.suggested_by, s.created_at,
            (SELECT group_concat(audience, char(31)) FROM square_audiences WHERE square_id = s.id) AS audience,
            (SELECT value FROM votes WHERE square_id = s.id AND player_id = ?) AS my_vote
     FROM squares s
     WHERE s.status = 'suggestion'
     ORDER BY s.created_at DESC, s.id DESC`,
  )
    .bind(playerId)
    .all<SuggestionRow>();

  const suggestions = results.map((r) => {
    const audience = r.audience ? r.audience.split("\u001f") : [];
    return {
      id: r.id,
      text: r.text,
      category: r.category,
      audience,
      score: r.score,
      myVote: r.my_vote ?? 0,
      mine: r.suggested_by === playerId,
      matchesProfile: matchesProfile(r.category, audience, profile),
    };
  });
  const matching = suggestions.filter((s) => s.matchesProfile);
  const others = all ? suggestions.filter((s) => !s.matchesProfile) : [];
  return json({ suggestions: [...matching, ...others] });
}

export function handleSuggestions(
  request: Request,
  env: Env,
): Promise<Response> {
  if (request.method === "GET") return getSuggestions(request, env);
  if (request.method === "POST") return postSuggestion(request, env);
  return Promise.resolve(json({ error: "Method not allowed" }, 405));
}
