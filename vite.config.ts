import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // VITE_BASE=/RAMADAN-COLLECTION/ for GitHub Pages project sites; "/" for a domain root
  base: process.env.VITE_BASE || "/",
  plugins: [react()],
  build: { sourcemap: false, target: "es2020" },
});
