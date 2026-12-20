import { describe, expect, it } from "vitest";
import {
  buildPlayerCookie,
  identifyPlayer,
  isValidPlayerId,
  newPlayerId,
  PLAYER_COOKIE,
  readPlayerId,
  withPlayerCookie,
} from "../src/worker/player-cookie";

const ID = "3f2b8c1e-7a4d-4e9b-9c6a-1d2e3f4a5b6c";
const req = (cookie?: string) =>
  new Request("https://example.com/api/profile", {
    headers: cookie ? { cookie } : {},
  });

describe("newPlayerId", () => {
  it("issues valid, distinct IDs", () => {
    const a = newPlayerId();
    expect(isValidPlayerId(a)).toBe(true);
    expect(newPlayerId()).not.toBe(a);
  });
});

describe("readPlayerId", () => {
  it("reads the ID from a lone cookie", () => {
    expect(readPlayerId(`${PLAYER_COOKIE}=${ID}`)).toBe(ID);
  });

  it("reads the ID among other cookies", () => {
    expect(readPlayerId(`a=1; ${PLAYER_COOKIE}=${ID}; b=2`)).toBe(ID);
  });

  it("returns null when missing", () => {
    expect(readPlayerId(null)).toBeNull();
    expect(readPlayerId("")).toBeNull();
    expect(readPlayerId("a=1; b=2")).toBeNull();
  });

  it("returns null for a malformed ID", () => {
    expect(readPlayerId(`${PLAYER_COOKIE}=not-an-id`)).toBeNull();
    expect(readPlayerId(`${PLAYER_COOKIE}=${ID}x`)).toBeNull();
    expect(readPlayerId(`${PLAYER_COOKIE}=`)).toBeNull();
  });

  it("does not match a cookie whose name merely ends the same", () => {
    expect(readPlayerId(`x${PLAYER_COOKIE}=${ID}`)).toBeNull();
  });
});

describe("buildPlayerCookie", () => {
  it("is HttpOnly, Secure and SameSite=Lax, site-wide with a long life", () => {
    const value = buildPlayerCookie(ID);
    expect(value.startsWith(`${PLAYER_COOKIE}=${ID};`)).toBe(true);
    expect(value).toContain("HttpOnly");
    expect(value).toContain("Secure");
    expect(value).toContain("SameSite=Lax");
    expect(value).toContain("Path=/");
    expect(value).toMatch(/Max-Age=\d+/);
  });
});

describe("identifyPlayer", () => {
  it("keeps the Player ID from the cookie", () => {
    expect(identifyPlayer(req(`${PLAYER_COOKIE}=${ID}`))).toEqual({
      playerId: ID,
      isNew: false,
    });
  });

  it("issues a new ID when there is no cookie", () => {
    const identity = identifyPlayer(req());
    expect(identity.isNew).toBe(true);
    expect(isValidPlayerId(identity.playerId)).toBe(true);
  });

  it("issues a new ID when the cookie is malformed", () => {
    const identity = identifyPlayer(req(`${PLAYER_COOKIE}=junk`));
    expect(identity.isNew).toBe(true);
    expect(identity.playerId).not.toBe("junk");
  });
});

describe("withPlayerCookie", () => {
  it("sets the cookie on a new Player and keeps the response intact", async () => {
    const res = withPlayerCookie(Response.json({ ok: true }, { status: 201 }), {
      playerId: ID,
      isNew: true,
    });
    expect(res.status).toBe(201);
    expect(res.headers.get("set-cookie")).toBe(buildPlayerCookie(ID));
    expect(await res.json()).toEqual({ ok: true });
  });

  it("leaves the response alone for a returning Player", () => {
    const original = Response.json({ ok: true });
    const res = withPlayerCookie(original, { playerId: ID, isNew: false });
    expect(res).toBe(original);
    expect(res.headers.get("set-cookie")).toBeNull();
  });
});
