import {
  COMMUTE_MODES,
  type CommuteMode,
  JOB_TYPES,
  type JobType,
} from "./constants";

/** What a Player tells us at onboarding. */
export type Profile = {
  commuteModes: CommuteMode[];
  jobType: JobType;
};

export type ProfileResult =
  | { ok: true; profile: Profile }
  | { ok: false; error: string };

const isCommuteMode = (v: unknown): v is CommuteMode =>
  (COMMUTE_MODES as readonly unknown[]).includes(v);
const isJobType = (v: unknown): v is JobType =>
  (JOB_TYPES as readonly unknown[]).includes(v);

/**
 * Validates a Profile from untrusted input: at least one known Commute Mode
 * and exactly one known Job Type. Duplicates are dropped and Commute Modes
 * are put in the canonical order.
 */
export function validateProfile(input: unknown): ProfileResult {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { ok: false, error: "Expected a JSON object" };
  }
  const { commuteModes, jobType } = input as Record<string, unknown>;

  if (!Array.isArray(commuteModes) || commuteModes.length === 0) {
    return { ok: false, error: "Pick at least one Commute Mode" };
  }
  if (!commuteModes.every(isCommuteMode)) {
    return { ok: false, error: "Unknown Commute Mode" };
  }
  if (!isJobType(jobType)) {
    return { ok: false, error: "Pick exactly one known Job Type" };
  }

  const chosen = new Set<CommuteMode>(commuteModes);
  return {
    ok: true,
    profile: {
      commuteModes: COMMUTE_MODES.filter((m) => chosen.has(m)),
      jobType,
    },
  };
}
