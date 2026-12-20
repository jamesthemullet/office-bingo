/** The anonymous Player ID cookie. It is the only cookie the game sets, and it is essential. */
export const PLAYER_COOKIE = "player_id";

/** One year, in seconds. */
export const PLAYER_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

const PLAYER_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export const isValidPlayerId = (value: string): boolean =>
  PLAYER_ID_PATTERN.test(value);

export const newPlayerId = (): string => crypto.randomUUID();

/** Reads the Player ID from a Cookie header. Returns null if it is missing or malformed. */
export function readPlayerId(cookieHeader: string | null): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    if (part.slice(0, eq).trim() !== PLAYER_COOKIE) continue;
    const value = part.slice(eq + 1).trim();
    return isValidPlayerId(value) ? value : null;
  }
  return null;
}

/** Builds the Set-Cookie value: HttpOnly, Secure, SameSite=Lax, site-wide, one year. */
export function buildPlayerCookie(playerId: string): string {
  return `${PLAYER_COOKIE}=${playerId}; Path=/; Max-Age=${PLAYER_COOKIE_MAX_AGE}; HttpOnly; Secure; SameSite=Lax`;
}

export type PlayerIdentity = {
  playerId: string;
  /** True when no valid cookie was sent, so a new ID was issued. */
  isNew: boolean;
};

/** Reads the Player ID from the request, or issues a new one. */
export function identifyPlayer(request: Request): PlayerIdentity {
  const existing = readPlayerId(request.headers.get("cookie"));
  if (existing) return { playerId: existing, isNew: false };
  return { playerId: newPlayerId(), isNew: true };
}

/** Adds the Set-Cookie header to a response when the Player ID was newly issued. */
export function withPlayerCookie(
  response: Response,
  identity: PlayerIdentity,
): Response {
  if (!identity.isNew) return response;
  const headers = new Headers(response.headers);
  headers.append("set-cookie", buildPlayerCookie(identity.playerId));
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
