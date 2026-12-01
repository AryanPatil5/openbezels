import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

const lib = (f: string) => fileURLToPath(new URL(`../src/${f}`, import.meta.url));

export default defineConfig({
  base: process.env.SITE_BASE ?? "/openbezels/",
  plugins: [react()],
  resolve: {
    alias: { "openbezels/core": lib("core.ts"), "openbezels/react": lib("react.tsx") },
    dedupe: ["react", "react-dom"],
  },
  build: { target: "es2022", emptyOutDir: true },
  ssr: { noExternal: true },
});
