import {
  ANY_AUDIENCE,
  CARD_COMMUTE_SQUARES,
  CARD_MIN_PROFILE_COMMUTE,
  CARD_MIN_PROFILE_OFFICE,
  CARD_OFFICE_SQUARES,
} from "./constants";
import type { Profile } from "./profile";

/** A Square in the Pool, as the dealer sees it. */
export type PoolSquare = {
  id: number;
  category: "commute" | "office";
  /** Commute Modes or Job Types, or "any". */
  audiences: readonly string[];
  /** ISO timestamp when the Square joined the Pool. */
  approvedAt: string | null;
};

export type DealResult = {
  /** Square IDs in grid order (the Free Square's cell is left out). */
  squareIds: number[];
  /** False when the Pool was too thin to fill the Card. */
  complete: boolean;
};

/** Hashes a string into a 32-bit seed (FNV-1a). */
function hashSeed(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Small seeded random number generator (mulberry32). */
function rng(seed: string): () => number {
  let a = hashSeed(seed);
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Picks `count` Squares of one category: first up to `minSpecific` that are
 * specific to the Profile, then general Squares, then any Profile-specific
 * ones left over if the general Squares run out.
 */
function pick(
  specific: PoolSquare[],
  general: PoolSquare[],
  count: number,
  minSpecific: number,
  random: () => number,
): PoolSquare[] {
  const specificShuffled = shuffle(specific, random);
  const generalShuffled = shuffle(general, random);
  const chosen = specificShuffled.slice(0, Math.min(minSpecific, count));
  const rest = [...generalShuffled, ...specificShuffled.slice(chosen.length)];
  return [...chosen, ...rest.slice(0, count - chosen.length)];
}

/**
 * Deals a Card: 3 commute and 5 office Squares from the Pool, seeded by
 * Player and date so the same inputs always give the same Card. Where enough
 * exist, at least 2 commute and 3 office Squares are specific to the Profile;
 * the rest are general. Squares that joined the Pool on `date` are left out
 * (new Squares are dealt from the next day).
 *
 * `date` is YYYY-MM-DD. If the Pool is too thin, the Card is returned
 * incomplete rather than failing.
 */
export function dealCard(
  pool: readonly PoolSquare[],
  profile: Profile,
  playerId: string,
  date: string,
): DealResult {
  const random = rng(`${playerId}|${date}`);
  const ordered = [...pool]
    .filter((s) => !(s.approvedAt?.startsWith(date) ?? false))
    .sort((a, b) => a.id - b.id);

  const split = (
    category: PoolSquare["category"],
    wanted: readonly string[],
  ) => {
    const specific: PoolSquare[] = [];
    const general: PoolSquare[] = [];
    for (const s of ordered) {
      if (s.category !== category) continue;
      if (s.audiences.some((a) => wanted.includes(a))) specific.push(s);
      else if (s.audiences.includes(ANY_AUDIENCE)) general.push(s);
    }
    return { specific, general };
  };

  const commute = split("commute", profile.commuteModes);
  const office = split("office", [profile.jobType]);

  const chosen = [
    ...pick(
      commute.specific,
      commute.general,
      CARD_COMMUTE_SQUARES,
      CARD_MIN_PROFILE_COMMUTE,
      random,
    ),
    ...pick(
      office.specific,
      office.general,
      CARD_OFFICE_SQUARES,
      CARD_MIN_PROFILE_OFFICE,
      random,
    ),
  ];

  return {
    squareIds: shuffle(chosen, random).map((s) => s.id),
    complete: chosen.length === CARD_COMMUTE_SQUARES + CARD_OFFICE_SQUARES,
  };
}
