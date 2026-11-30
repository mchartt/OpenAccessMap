// @ts-check
import { defineConfig } from "astro/config";
import react from "@astrojs/react";

// Il ponte (bridge/wsgi.py, porta 5100) serve /api e /classic: in sviluppo Astro li inoltra lì,
// così il browser vede una sola origine e il cookie di sessione resta di prima parte (ADR-003).
const BRIDGE = process.env.OAM_BRIDGE_URL ?? "http://127.0.0.1:5100";

export default defineConfig({
  output: "static",
  trailingSlash: "ignore",
  build: { format: "directory" },
  integrations: [react()],
  vite: {
    server: {
      proxy: {
        "/api": { target: BRIDGE, changeOrigin: false },
        "/classic": { target: BRIDGE, changeOrigin: false },
      },
    },
  },
});
