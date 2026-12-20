import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],

  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },

  build: {
    lib: {
      entry: fileURLToPath(new URL("./src/index.ts", import.meta.url)),

      name: "ReactFormNode",

      formats: ["es", "cjs"],

      fileName: (format) =>
        format === "es"
          ? "index.js"
          : "index.cjs",

      cssFileName: "styles",
    },

    rolldownOptions: {
      external: [
        /^react($|\/)/,
        /^react-dom($|\/)/,
      ],
    },

    sourcemap: true,

    emptyOutDir: true,
  },
});
