import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://modelerjs.org",
  base: process.env.SITE_BASE || "/",
  vite: { plugins: [tailwindcss()] },
});
