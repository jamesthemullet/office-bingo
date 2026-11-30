import { defineConfig } from "astro/config";

// Static output only: the Worker (src/worker) serves dist/ and handles /api/*.
export default defineConfig({
  output: "static",
});
