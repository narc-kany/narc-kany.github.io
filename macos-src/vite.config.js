import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import { createReadStream, existsSync } from "fs";

// On the site the build sits one level below these. `npm run dev` has no level above, so it serves them itself.
const siteFiles = {
  name: "site-files",
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const url = decodeURIComponent(req.url.split("?")[0]);
      const file = path.join(__dirname, "..", url);
      if (!/^\/(blogs-data\.js|assets\/(blogs|projects)\/[\w-]+\.png)$/.test(url) || !existsSync(file)) return next();
      res.setHeader("Content-Type", url.endsWith(".js") ? "text/javascript" : "image/png");
      createReadStream(file).pipe(res);
    });
  },
};

export default defineConfig({
  // Relative base: the build is served from /macos/ on GitHub Pages.
  base: "./",
  plugins: [tailwindcss(), react(), siteFiles],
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
