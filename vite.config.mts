/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: { port: 3000 },
  preview: { port: 3000 },
  // server.js, the Dockerfile and the release package serve build/
  build: { outDir: "build" },
  test: {
    environment: "jsdom",
    setupFiles: ["src/setupTests.ts"],
    // the tests answer with a fake API; no request leaves the machine
    env: { VITE_API_URL: "http://api.test" },
  },
});
