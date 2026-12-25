import type { Env } from "./index";
import { handleProfile } from "./profile";
import { handleSuggestions } from "./suggestions";

const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });

export async function handleApi(request: Request, env: Env): Promise<Response> {
  const { pathname } = new URL(request.url);

  if (pathname === "/api/health") {
    if (request.method !== "GET")
      return json({ error: "Method not allowed" }, 405);
    return json({ ok: true });
  }

  if (pathname === "/api/profile") return handleProfile(request, env);

  if (pathname === "/api/suggestions") return handleSuggestions(request, env);

  return json({ error: "Not found" }, 404);
}
