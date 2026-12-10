import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { beforeEach, describe, expect, it } from "vitest";
import { COMMUTE_MODES, JOB_TYPES } from "../src/shared/constants";

const require = createRequire(import.meta.url);
const { DatabaseSync } = require("node:sqlite");

const sql = readdirSync("migrations")
  .filter((f) => f.endsWith(".sql"))
  .sort()
  .map((f) => readFileSync(`migrations/${f}`, "utf8"))
  .join("\n");

let db: any;

beforeEach(() => {
  db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = ON");
  db.exec(sql);
});

const addSquare = (text: string, key = text.toLowerCase()) =>
  Number(
    db
      .prepare(
        "INSERT INTO squares (text, text_key, category) VALUES (?, ?, 'office')",
      )
      .run(text, key).lastInsertRowid,
  );

describe("0001_squares migration", () => {
  it("defaults a new Square to an open Suggestion", () => {
    const id = addSquare("Printer jammed");
    const row = db.prepare("SELECT * FROM squares WHERE id = ?").get(id);
    expect(row.status).toBe("suggestion");
    expect(row.suggested_by).toBeNull();
    expect(row.approved_at).toBeNull();
    expect(row.created_at).toMatch(/^\d{4}-\d\d-\d\dT/);
  });

  it("rejects duplicate text keys", () => {
    addSquare("Printer jammed", "printer jammed");
    expect(() => addSquare("Printer  jammed!", "printer jammed")).toThrow();
  });

  it("rejects an unknown category or status", () => {
    const insert = (category: string, status: string) =>
      db
        .prepare(
          "INSERT INTO squares (text, text_key, category, status) VALUES ('a', ?, ?, ?)",
        )
        .run(`${category}${status}`, category, status);
    expect(() => insert("home", "pool")).toThrow();
    expect(() => insert("office", "open")).toThrow();
    expect(() => insert("commute", "pool")).not.toThrow();
  });

  it("accepts every Commute Mode, Job Type and 'any' as an Audience", () => {
    const id = addSquare("Meeting could have been an email");
    const insert = db.prepare(
      "INSERT INTO square_audiences (square_id, audience) VALUES (?, ?)",
    );
    for (const audience of [...COMMUTE_MODES, ...JOB_TYPES, "any"]) {
      insert.run(id, audience);
    }
    expect(() => insert.run(id, "Astronaut")).toThrow();
    expect(() => insert.run(id, "any")).toThrow(); // one row per Audience value
  });

  it("allows one vote per Player per Suggestion, valued 1, 0 or -1", () => {
    const id = addSquare("Lift out of order");
    const vote = (player: string, value: number) =>
      db
        .prepare(
          "INSERT INTO votes (square_id, player_id, value) VALUES (?, ?, ?)",
        )
        .run(id, player, value);
    vote("p1", 1);
    vote("p2", -1);
    vote("p3", 0);
    expect(() => vote("p1", 1)).toThrow();
    expect(() => vote("p4", 2)).toThrow();
  });

  it("removes Audiences and votes when a Square is deleted", () => {
    const id = addSquare("Wi-Fi down");
    db.prepare(
      "INSERT INTO square_audiences (square_id, audience) VALUES (?, 'any')",
    ).run(id);
    db.prepare(
      "INSERT INTO votes (square_id, player_id, value) VALUES (?, 'p1', 1)",
    ).run(id);
    db.prepare("DELETE FROM squares WHERE id = ?").run(id);
    expect(db.prepare("SELECT * FROM square_audiences").all()).toHaveLength(0);
    expect(db.prepare("SELECT * FROM votes").all()).toHaveLength(0);
  });
});

describe("0002_players_cards migration", () => {
  const addPlayer = (id = "p1", modes = '["Bus"]', job = "Other") =>
    db
      .prepare(
        "INSERT INTO players (id, commute_modes, job_type) VALUES (?, ?, ?)",
      )
      .run(id, modes, job);
  const addCard = (
    player = "p1",
    date = "2026-12-08",
    ids = "[1,2,3,4,5,6,7,8]",
  ) =>
    Number(
      db
        .prepare(
          "INSERT INTO cards (player_id, date, square_ids) VALUES (?, ?, ?)",
        )
        .run(player, date, ids).lastInsertRowid,
    );
  const mark = (card: number, cell: number) =>
    db
      .prepare("INSERT INTO marks (card_id, cell) VALUES (?, ?)")
      .run(card, cell);

  it("stores a Player with Commute Modes and a Job Type", () => {
    addPlayer();
    const row = db.prepare("SELECT * FROM players WHERE id = 'p1'").get();
    expect(JSON.parse(row.commute_modes)).toEqual(["Bus"]);
    expect(row.created_at).toMatch(/^\d{4}-\d\d-\d\dT/);
    expect(() => addPlayer("p1")).toThrow();
  });

  it("rejects an unknown Job Type, or no Commute Modes", () => {
    expect(() => addPlayer("p2", '["Bus"]', "Astronaut")).toThrow();
    expect(() => addPlayer("p3", "[]")).toThrow();
    expect(() => addPlayer("p4", "not json")).toThrow();
  });

  it("allows one Card per Player per date, with 8 Square IDs", () => {
    addPlayer();
    addCard();
    expect(() => addCard()).toThrow();
    expect(() => addCard("p1", "2026-12-09", "[1,2,3]")).toThrow();
    expect(() => addCard("p1", "tomorrow")).toThrow();
    expect(() => addCard("nobody", "2026-12-10")).toThrow();
    expect(() => addCard("p1", "2026-12-10")).not.toThrow();
  });

  it("allows one Mark per cell, never on the Free Square", () => {
    addPlayer();
    const card = addCard();
    mark(card, 0);
    mark(card, 8);
    expect(() => mark(card, 0)).toThrow();
    expect(() => mark(card, 4)).toThrow();
    expect(() => mark(card, 9)).toThrow();
  });

  it("removes Cards and Marks when a Player is deleted", () => {
    addPlayer();
    mark(addCard(), 1);
    db.prepare("DELETE FROM players WHERE id = 'p1'").run();
    expect(db.prepare("SELECT * FROM cards").all()).toHaveLength(0);
    expect(db.prepare("SELECT * FROM marks").all()).toHaveLength(0);
  });
});
