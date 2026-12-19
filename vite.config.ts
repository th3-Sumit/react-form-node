import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "node:path";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],

  resolve: {
    alias: {
      "@": resolve(__dirname, "src"),
    },
  },

  build: {
    lib: {
      entry: resolve(__dirname, "src/index.ts"),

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