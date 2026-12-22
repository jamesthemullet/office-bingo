import { describe, expect, it } from "vitest";
import { COMMUTE_MODES } from "../src/shared/constants";
import {
  canContinueFromCommute,
  canFinish,
  NO_SIGN_UP_LINE,
  SKIP_PROFILE,
  toggleCommuteMode,
} from "../src/shared/onboarding";
import { validateProfile } from "../src/shared/profile";

describe("toggleCommuteMode", () => {
  it("adds and removes, keeping canonical order", () => {
    let s = toggleCommuteMode([], "Walk");
    s = toggleCommuteMode(s, "Bus");
    expect(s).toEqual(["Bus", "Walk"]);
    expect(toggleCommuteMode(s, "Walk")).toEqual(["Bus"]);
  });
});

describe("step gating", () => {
  it("needs a Commute Mode to continue", () => {
    expect(canContinueFromCommute([])).toBe(false);
    expect(canContinueFromCommute(["Car"])).toBe(true);
  });
  it("needs a Job Type to finish", () => {
    expect(canFinish(null)).toBe(false);
    expect(canFinish("Design")).toBe(true);
  });
});

describe("skip", () => {
  it("is every Commute Mode and Other, and is a valid Profile", () => {
    expect(SKIP_PROFILE.commuteModes).toEqual([...COMMUTE_MODES]);
    expect(SKIP_PROFILE.jobType).toBe("Other");
    expect(validateProfile(SKIP_PROFILE).ok).toBe(true);
  });
});

it("has the no-sign-up line", () => {
  expect(NO_SIGN_UP_LINE).toContain("No sign-up needed.");
});
