import {
  ANY_AUDIENCE,
  COMMUTE_MODES,
  JOB_TYPES,
  SUGGESTION_MAX_LENGTH,
  SUGGESTION_MIN_LENGTH,
} from "./constants";

export type SquareCategory = "commute" | "office";

/** What a Player sends when they make a Suggestion. */
export type SuggestionInput = {
  text: string;
  category: SquareCategory;
  /** Commute Modes or Job Types, or just "any". */
  audience: string[];
};

export type SuggestionResult =
  | { ok: true; suggestion: SuggestionInput; textKey: string }
  | { ok: false; error: string };

/** Normalised text (lower-cased, punctuation stripped, spaces collapsed) used to spot duplicates. */
export function textKey(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Validates a Suggestion from untrusted input. */
export function validateSuggestion(input: unknown): SuggestionResult {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { ok: false, error: "Expected a JSON object" };
  }
  const { text, category, audience } = input as Record<string, unknown>;

  if (typeof text !== "string") return { ok: false, error: "Text is required" };
  const trimmed = text.trim().replace(/\s+/g, " ");
  if (
    trimmed.length < SUGGESTION_MIN_LENGTH ||
    trimmed.length > SUGGESTION_MAX_LENGTH
  ) {
    return {
      ok: false,
      error: `Text must be ${SUGGESTION_MIN_LENGTH} to ${SUGGESTION_MAX_LENGTH} characters`,
    };
  }
  const key = textKey(trimmed);
  if (key.length < SUGGESTION_MIN_LENGTH) {
    return { ok: false, error: "Text needs some actual words" };
  }

  if (category !== "commute" && category !== "office") {
    return { ok: false, error: "Category must be commute or office" };
  }

  if (!Array.isArray(audience) || audience.length === 0) {
    return { ok: false, error: "Pick an Audience" };
  }
  const allowed: readonly unknown[] =
    category === "commute" ? COMMUTE_MODES : JOB_TYPES;
  const chosen = [...new Set(audience)];
  if (chosen.includes(ANY_AUDIENCE)) {
    if (chosen.length > 1) {
      return { ok: false, error: "Any can't be combined with other Audiences" };
    }
  } else if (!chosen.every((a) => allowed.includes(a))) {
    return {
      ok: false,
      error:
        category === "commute"
          ? "Audience must be Commute Modes"
          : "Audience must be Job Types",
    };
  }

  return {
    ok: true,
    suggestion: { text: trimmed, category, audience: chosen as string[] },
    textKey: key,
  };
}

/** Whether a Suggestion's Audience includes this Player's Profile. */
export function matchesProfile(
  category: SquareCategory,
  audience: readonly string[],
  profile: { commuteModes: readonly string[]; jobType: string },
): boolean {
  if (audience.includes(ANY_AUDIENCE)) return true;
  return category === "commute"
    ? audience.some((a) => profile.commuteModes.includes(a))
    : audience.includes(profile.jobType);
}
