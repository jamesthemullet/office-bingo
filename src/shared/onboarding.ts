import { COMMUTE_MODES, type CommuteMode, type JobType } from "./constants";
import type { Profile } from "./profile";

/** The line shown on onboarding and the Card page. */
export const NO_SIGN_UP_LINE =
  "No sign-up needed. Your card lives in this browser. Clear your cookies or switch device and you'll start fresh.";

/** "Skip, just give me a card": any commute (every Commute Mode) and Other. */
export const SKIP_PROFILE: Profile = {
  commuteModes: [...COMMUTE_MODES],
  jobType: "Other",
};

/** Adds the Commute Mode if absent, removes it if present. Returns canonical order. */
export function toggleCommuteMode(
  selected: readonly CommuteMode[],
  mode: CommuteMode,
): CommuteMode[] {
  const next = new Set(selected);
  if (next.has(mode)) next.delete(mode);
  else next.add(mode);
  return COMMUTE_MODES.filter((m) => next.has(m));
}

/** Step 1 ("How do you get to work?") needs at least one Commute Mode. */
export const canContinueFromCommute = (
  selected: readonly CommuteMode[],
): boolean => selected.length > 0;

/** Step 2 ("What do you do?") needs exactly one Job Type. */
export const canFinish = (jobType: JobType | null): jobType is JobType =>
  jobType !== null;
