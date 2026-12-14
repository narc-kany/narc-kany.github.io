import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

export default defineConfig({
  // Relative base: the build is served from /macos/ on GitHub Pages.
  base: "./",
  plugins: [tailwindcss(), react()],
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
  build: {
    outDir: "../macos",
    emptyOutDir: true,
    rollupOptions: {
      output: {
        // GitHub Pages (Jekyll) skips files that start with "_".
        chunkFileNames: (chunk) => `assets/${chunk.name.replace(/^_+/, "") || "chunk"}-[hash].js`,
        manualChunks: {
          "react-vendor": ["react", "react-dom", "zustand"],
          "motion-vendor": ["framer-motion", "gsap", "@react-spring/web"],
          "icons-vendor": ["lucide-react", "react-icons"],
        },
      },
    },
  },
});
