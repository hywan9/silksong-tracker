import { defineConfig } from "vite";
import { SITE_URL } from "./scripts/constants.ts";
import { BASE_PATH } from "./src/constants.ts"; // eslint-disable-line @typescript-eslint/no-restricted-imports

export default defineConfig({
  base: BASE_PATH,
  build: {
    rolldownOptions: {
      output: {
        entryFileNames: (chunk) =>
          chunk.name === "guides"
            ? "assets/guides.js"
            : "assets/[name]-[hash].js",
      },
      input: {
        guides: "src/guide-language.ts",
        main: "index.html",
      },
    },
  },

  // Also replaces "%SITE_URL%" in "index.html".
  define: {
    "import.meta.env.SITE_URL": JSON.stringify(SITE_URL),
  },
});
