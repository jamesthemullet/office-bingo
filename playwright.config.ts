import { defineConfig } from "@playwright/test";

// Smoke tests arrive in a later roadmap step (H).
export default defineConfig({
  testDir: "e2e",
  use: { baseURL: "http://localhost:8787" },
});
