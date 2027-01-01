import { beforeEach, describe, expect, it } from "vitest";
import {
  matchesProfile,
  textKey,
  validateSuggestion,
} from "../src/shared/suggestion";
import { handleApi } from "../src/worker/api";
import type { Env } from "../src/worker/index";
import { createTestDb } from "./helpers/d1";

describe("textKey", () => {
  it("lower-cases and strips punctuation like the starter Squares", () => {
    expect(textKey("Someone's  music, leaking!")).toBe(
      "someones music leaking",
    );
  });
});

describe("validateSuggestion", () => {
  const ok = {
    text: "Lift out of order",
    category: "office",
    audience: ["any"],
  };

  it("accepts a valid Suggestion", () => {
    expect(validateSuggestion(ok).ok).toBe(true);
  });

  it("enforces 4 to 70 characters", () => {
    expect(validateSuggestion({ ...ok, text: "abc" }).ok).toBe(false);
    expect(validateSuggestion({ ...ok, text: "abcd" }).ok).toBe(true);
    expect(validateSuggestion({ ...ok, text: "a".repeat(70) }).ok).toBe(true);
    expect(validateSuggestion({ ...ok, text: "a".repeat(71) }).ok).toBe(false);
  });

  it.each([
    [null],
    [{ ...ok, text: 5 }],
    [{ ...ok, category: "home" }],
    [{ ...ok, audience: [] }],
    [{ ...ok, audience: "any" }],
    [{ ...ok, audience: ["Bus"] }],
    [{ ...ok, category: "commute", audience: ["Engineering"] }],
    [{ ...ok, audience: ["any", "Design"] }],
    [{ ...ok, text: "!!!!!!" }],
  ])("rejects %j", (input) => {
    expect(validateSuggestion(input).ok).toBe(false);
  });

  it("drops duplicate Audience entries", () => {
    const r = validateSuggestion({ ...ok, audience: ["Design", "Design"] });
    expect(r.ok && r.suggestion.audience).toEqual(["Design"]);
  });
});

describe("POST /api/suggestions", () => {
  let env: Env;
  let cookie: string;
  beforeEach(async () => {
    env = { DB: createTestDb() } as Env;
    const put = await handleApi(
      new Request("https://example.com/api/profile", {
        method: "PUT",
        body: JSON.stringify({ commuteModes: ["Bus"], jobType: "Design" }),
      }),
      env,
    );
    cookie = (put.headers.get("set-cookie") ?? "").split(";")[0];
  });

  const post = (body: unknown, c: string | null = cookie, method = "POST") =>
    handleApi(
      new Request("https://example.com/api/suggestions", {
        method,
        headers: c ? { cookie: c } : {},
        body: typeof body === "string" ? body : JSON.stringify(body),
      }),
      env,
    );
  const good = (n = 0) => ({
    text: `Meeting that could be an email ${n}`,
    category: "office",
    audience: ["Design", "Product"],
  });

  it("creates a Suggestion at Score 1 with the Audience and the suggester's upvote", async () => {
    const res = await post(good());
    expect(res.status).toBe(201);
    const { suggestion } = (await res.json()) as {
      suggestion: { id: number; score: number };
    };
    expect(suggestion.score).toBe(1);

    const row = await env.DB.prepare(
      "SELECT status, score FROM squares WHERE id = ?",
    )
      .bind(suggestion.id)
      .first();
    expect(row).toMatchObject({ status: "suggestion", score: 1 });
    const aud = await env.DB.prepare(
      "SELECT audience FROM square_audiences WHERE square_id = ? ORDER BY audience",
    )
      .bind(suggestion.id)
      .all();
    expect(
      aud.results.map((r) => (r as { audience: string }).audience),
    ).toEqual(["Design", "Product"]);
    const vote = await env.DB.prepare(
      "SELECT value FROM votes WHERE square_id = ?",
    )
      .bind(suggestion.id)
      .first();
    expect(vote).toEqual({ value: 1 });
  });

  it("401s without a Player cookie or Player record", async () => {
    expect((await post(good(), null)).status).toBe(401);
    const ghost = "player_id=11111111-1111-4111-8111-111111111111";
    expect((await post(good(), ghost)).status).toBe(401);
  });

  it("400s on bad JSON and invalid Suggestions", async () => {
    expect((await post("{nope")).status).toBe(400);
    expect((await post({ ...good(), text: "no" })).status).toBe(400);
  });

  it("409s on a duplicate of a Pool Square or an earlier Suggestion", async () => {
    const starter = await env.DB.prepare(
      "SELECT text FROM squares WHERE category = 'commute' LIMIT 1",
    ).first<{ text: string }>();
    const dupe = await post({
      text: (starter?.text ?? "").toUpperCase(),
      category: "commute",
      audience: ["any"],
    });
    expect(dupe.status).toBe(409);

    expect((await post(good())).status).toBe(201);
    expect(
      (await post({ ...good(), text: "MEETING that could be an email 0!" }))
        .status,
    ).toBe(409);
  });

  it("429s after 5 Suggestions in a day", async () => {
    for (let i = 0; i < 5; i++) expect((await post(good(i))).status).toBe(201);
    expect((await post(good(5))).status).toBe(429);
  });

  it("doesn't count another Player's Suggestions against the limit", async () => {
    for (let i = 0; i < 5; i++) await post(good(i));
    const other = await handleApi(
      new Request("https://example.com/api/profile", {
        method: "PUT",
        body: JSON.stringify({ commuteModes: ["Car"], jobType: "Sales" }),
      }),
      env,
    );
    const c2 = (other.headers.get("set-cookie") ?? "").split(";")[0];
    expect((await post(good(9), c2)).status).toBe(201);
  });

  it("405s on other methods", async () => {
    expect((await post(undefined, cookie, "DELETE")).status).toBe(405);
  });
});

describe("matchesProfile", () => {
  const profile = { commuteModes: ["Bus", "Walk"], jobType: "Design" };
  it("matches any Audience", () => {
    expect(matchesProfile("office", ["any"], profile)).toBe(true);
  });
  it("matches commute Suggestions on any of the Commute Modes", () => {
    expect(matchesProfile("commute", ["Car", "Walk"], profile)).toBe(true);
    expect(matchesProfile("commute", ["Car"], profile)).toBe(false);
  });
  it("matches office Suggestions on the Job Type", () => {
    expect(matchesProfile("office", ["Product", "Design"], profile)).toBe(true);
    expect(matchesProfile("office", ["Sales"], profile)).toBe(false);
  });
});

describe("GET /api/suggestions", () => {
  let env: Env;
  let cookie: string;
  const signUp = async (commuteModes: string[], jobType: string) => {
    const put = await handleApi(
      new Request("https://example.com/api/profile", {
        method: "PUT",
        body: JSON.stringify({ commuteModes, jobType }),
      }),
      env,
    );
    return (put.headers.get("set-cookie") ?? "").split(";")[0];
  };
  const post = (body: unknown, c: string) =>
    handleApi(
      new Request("https://example.com/api/suggestions", {
        method: "POST",
        headers: { cookie: c },
        body: JSON.stringify(body),
      }),
      env,
    );
  const get = (c: string | null, query = "") =>
    handleApi(
      new Request(`https://example.com/api/suggestions${query}`, {
        headers: c ? { cookie: c } : {},
      }),
      env,
    );
  type Item = {
    text: string;
    myVote: number;
    mine: boolean;
    audience: string[];
    matchesProfile: boolean;
  };
  const list = async (c: string, query = "") =>
    ((await (await get(c, query)).json()) as { suggestions: Item[] })
      .suggestions;

  beforeEach(async () => {
    env = { DB: createTestDb() } as Env;
    cookie = await signUp(["Bus"], "Design");
  });

  it("401s without a Player", async () => {
    expect((await get(null)).status).toBe(401);
    expect(
      (await get("player_id=11111111-1111-4111-8111-111111111111")).status,
    ).toBe(401);
  });

  it("is empty when there are no Suggestions", async () => {
    expect(await list(cookie)).toEqual([]);
  });

  it("returns only matching Suggestions by default, everything with ?all=1", async () => {
    const other = await signUp(["Car"], "Sales");
    await post(
      {
        text: "Sales kickoff karaoke",
        category: "office",
        audience: ["Sales"],
      },
      other,
    );
    await post(
      { text: "Design review again", category: "office", audience: ["Design"] },
      other,
    );
    await post(
      { text: "Bus never comes", category: "commute", audience: ["any"] },
      other,
    );

    const defaults = await list(cookie);
    expect(defaults.map((s) => s.text).sort()).toEqual([
      "Bus never comes",
      "Design review again",
    ]);
    expect(defaults.every((s) => s.matchesProfile)).toBe(true);

    const everything = await list(cookie, "?all=1");
    expect(everything).toHaveLength(3);
    expect(everything[2].text).toBe("Sales kickoff karaoke");
    expect(everything[2].matchesProfile).toBe(false);
  });

  it("lists matching Suggestions newest first", async () => {
    await post(
      { text: "First thing here", category: "office", audience: ["any"] },
      cookie,
    );
    await post(
      { text: "Second thing here", category: "office", audience: ["any"] },
      cookie,
    );
    expect((await list(cookie)).map((s) => s.text)).toEqual([
      "Second thing here",
      "First thing here",
    ]);
  });

  it("includes the Player's own vote, audience and whether it's theirs", async () => {
    const other = await signUp(["Bus"], "Design");
    await post(
      {
        text: "Mine and mine",
        category: "office",
        audience: ["Design", "Product"],
      },
      cookie,
    );
    const mine = (await list(cookie))[0];
    expect(mine).toMatchObject({ mine: true, myVote: 1 });
    expect([...mine.audience].sort()).toEqual(["Design", "Product"]);

    const theirs = (await list(other))[0];
    expect(theirs).toMatchObject({ mine: false, myVote: 0 });
  });

  it("leaves out Squares already in the Pool or dropped", async () => {
    await post(
      { text: "About to be pooled", category: "office", audience: ["any"] },
      cookie,
    );
    await env.DB.prepare("UPDATE squares SET status = 'pool' WHERE text = ?")
      .bind("About to be pooled")
      .run();
    const texts = (await list(cookie, "?all=1")).map((s) => s.text);
    expect(texts).not.toContain("About to be pooled");
  });
});
