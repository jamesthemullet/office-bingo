/** Ways a Player gets to work. A Player can have more than one. */
export const COMMUTE_MODES = [
  "Train or Tube",
  "Bus",
  "Car",
  "Bike",
  "Walk",
] as const;
export type CommuteMode = (typeof COMMUTE_MODES)[number];

/** The kind of work a Player does. A Player has exactly one. */
export const JOB_TYPES = [
  "Engineering",
  "Design",
  "Product",
  "Marketing",
  "Sales",
  "Customer support",
  "Finance",
  "HR / People",
  "Operations",
  "Management",
  "Other",
] as const;
export type JobType = (typeof JOB_TYPES)[number];

/** Audience value meaning "applies to everyone" for a Square. */
export const ANY_AUDIENCE = "any" as const;

/** A Suggestion joins the Pool at this Score. */
export const POOL_SCORE = 5;
/** A Suggestion is dropped at this Score. */
export const DROP_SCORE = -3;
/** The Suggestion's author counts as one upvote. */
export const INITIAL_SUGGESTION_SCORE = 1;

/** Suggestions each Player can make per day. */
export const DAILY_SUGGESTION_LIMIT = 5;

/** Suggestion text length, in characters (inclusive). */
export const SUGGESTION_MIN_LENGTH = 4;
export const SUGGESTION_MAX_LENGTH = 70;

/** The Card is 3x3 with the Free Square in the centre. */
export const CARD_SIZE = 3;
export const FREE_SQUARE_CELL = 4;
export const CARD_COMMUTE_SQUARES = 3;
export const CARD_OFFICE_SQUARES = 5;
/** Where enough exist, at least this many Squares are Profile-specific. */
export const CARD_MIN_PROFILE_COMMUTE = 2;
export const CARD_MIN_PROFILE_OFFICE = 3;
