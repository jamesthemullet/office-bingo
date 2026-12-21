import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { DatabaseSync } = require("node:sqlite");

/** A tiny D1 stand-in over node:sqlite, with every migration applied. */
export function createTestDb(): D1Database {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec("PRAGMA foreign_keys = ON");
  for (const f of readdirSync("migrations")
    .filter((f) => f.endsWith(".sql"))
    .sort()) {
    sqlite.exec(readFileSync(`migrations/${f}`, "utf8"));
  }
  const prepare = (sql: string) => {
    const make = (params: unknown[]) => ({
      bind: (...next: unknown[]) => make(next),
      first: async () => sqlite.prepare(sql).get(...params) ?? null,
      all: async () => ({ results: sqlite.prepare(sql).all(...params) }),
      run: async () => {
        sqlite.prepare(sql).run(...params);
        return { success: true };
      },
    });
    return make([]);
  };
  return { prepare } as unknown as D1Database;
}
