import { beforeEach, describe, expect, it } from "vitest";
import { validateProfile } from "../src/shared/profile";
import { handleApi } from "../src/worker/api";
import type { Env } from "../src/worker/index";
import { createTestDb } from "./helpers/d1";

describe("validateProfile", () => {
  it("accepts known Commute Modes and a Job Type", () => {
    expect(
      validateProfile({ commuteModes: ["Bus"], jobType: "Design" }),
    ).toEqual({
      ok: true,
      profile: { commuteModes: ["Bus"], jobType: "Design" },
    });
  });

  it("drops duplicate Commute Modes and puts them in canonical order", () => {
    const r = validateProfile({
      commuteModes: ["Walk", "Train or Tube", "Walk"],
      jobType: "Other",
    });
    expect(r.ok && r.profile.commuteModes).toEqual(["Train or Tube", "Walk"]);
  });

  it.each([
    [null],
    [[]],
    ["x"],
    [{ jobType: "Other" }],
    [{ commuteModes: [], jobType: "Other" }],
    [{ commuteModes: "Bus", jobType: "Other" }],
    [{ commuteModes: ["Rocket"], jobType: "Other" }],
    [{ commuteModes: ["Bus"] }],
    [{ commuteModes: ["Bus"], jobType: "Astronaut" }],
    [{ commuteModes: ["Bus"], jobType: ["Other"] }],
  ])("rejects %j", (input) => {
    expect(validateProfile(input).ok).toBe(false);
  });
});

describe("/api/profile", () => {
  let env: Env;
  beforeEach(() => {
    env = { DB: createTestDb() } as Env;
  });

  const call = (method: string, body?: unknown, cookie?: string) =>
    handleApi(
      new Request("https://example.com/api/profile", {
        method,
        headers: {
          ...(cookie ? { cookie } : {}),
          "content-type": "application/json",
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      env,
    );
  const valid = { commuteModes: ["Bus", "Walk"], jobType: "Engineering" };
  const cookieOf = (res: Response) =>
    (res.headers.get("set-cookie") ?? "").split(";")[0];

  it("404s on GET when the browser has no Player cookie", async () => {
    expect((await call("GET")).status).toBe(404);
  });

  it("404s on GET when the cookie has no Player record", async () => {
    const id = "11111111-1111-4111-8111-111111111111";
    expect((await call("GET", undefined, `player_id=${id}`)).status).toBe(404);
  });

  it("creates the Player on PUT, sets the cookie, and reads it back on GET", async () => {
    const put = await call("PUT", valid);
    expect(put.status).toBe(200);
    expect(put.headers.get("set-cookie")).toContain("HttpOnly");
    expect(await put.json()).toEqual({ profile: valid });

    const get = await call("GET", undefined, cookieOf(put));
    expect(get.status).toBe(200);
    expect(await get.json()).toEqual({ profile: valid });
  });

  it("updates the existing Player on a later PUT without a new cookie", async () => {
    const cookie = cookieOf(await call("PUT", valid));
    const next = { commuteModes: ["Car"], jobType: "Finance" };
    const put = await call("PUT", next, cookie);
    expect(put.status).toBe(200);
    expect(put.headers.get("set-cookie")).toBeNull();
    expect(await (await call("GET", undefined, cookie)).json()).toEqual({
      profile: next,
    });
  });

  it("rejects an invalid Profile without creating a Player", async () => {
    const res = await call("PUT", { commuteModes: [], jobType: "Other" });
    expect(res.status).toBe(400);
    expect(res.headers.get("set-cookie")).toBeNull();
    const rows = await env.DB.prepare("SELECT id FROM players").all();
    expect(rows.results).toHaveLength(0);
  });

  it("rejects a body that is not JSON", async () => {
    const res = await handleApi(
      new Request("https://example.com/api/profile", {
        method: "PUT",
        body: "nope",
      }),
      env,
    );
    expect(res.status).toBe(400);
  });

  it("rejects other methods", async () => {
    expect((await call("DELETE")).status).toBe(405);
  });
});
