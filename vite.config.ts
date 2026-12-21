import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";

export default defineConfig({
  envPrefix: ["VITE_", "PUBLIC_GOOGLE_MAPS_API_KEY"],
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
      entry: {
        index: fileURLToPath(new URL("./src/index.ts", import.meta.url)),
        core: fileURLToPath(new URL("./src/core/index.ts", import.meta.url)),
        builder: fileURLToPath(new URL("./src/builder/index.ts", import.meta.url)),
        renderer: fileURLToPath(new URL("./src/renderer/index.ts", import.meta.url)),
        "headless/builder": fileURLToPath(new URL("./src/headless/builder.ts", import.meta.url)),
        "headless/renderer": fileURLToPath(new URL("./src/headless/renderer.ts", import.meta.url)),
      },

      name: "ReactFormNode",

      formats: ["es", "cjs"],

      fileName: (format, entryName) => `${entryName}.${format === "es" ? "js" : "cjs"}`,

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
