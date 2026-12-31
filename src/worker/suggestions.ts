import {
  DAILY_SUGGESTION_LIMIT,
  INITIAL_SUGGESTION_SCORE,
} from "../shared/constants";
import { validateSuggestion } from "../shared/suggestion";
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

export function handleSuggestions(
  request: Request,
  env: Env,
): Promise<Response> {
  if (request.method === "POST") return postSuggestion(request, env);
  return Promise.resolve(json({ error: "Method not allowed" }, 405));
}
