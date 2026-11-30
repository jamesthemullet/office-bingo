import { describe, expect, it } from "vitest";
import { handleApi } from "../src/worker/api";
import type { Env } from "../src/worker/index";

const env = {} as Env;
const call = (path: string, method = "GET") =>
  handleApi(new Request(`https://example.com${path}`, { method }), env);

describe("handleApi", () => {
  it("answers the health check", async () => {
    const res = await call("/api/health");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
  });

  it("rejects other methods on the health check", async () => {
    expect((await call("/api/health", "POST")).status).toBe(405);
  });

  it("returns 404 JSON for unknown routes", async () => {
    const res = await call("/api/nope");
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "Not found" });
  });
});
