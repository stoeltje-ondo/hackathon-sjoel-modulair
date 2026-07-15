import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig } from "vite";

const root = path.resolve(__dirname, "../..");

const pinioAliases = {
  "@pinio/shared": path.resolve(root, "packages/shared/src/index.ts"),
  "@pinio/ui/globals.css": path.resolve(root, "packages/ui/src/globals.css"),
  "@pinio/ui": path.resolve(root, "packages/ui/src/index.ts"),
  "@pinio/app-context": path.resolve(root, "packages/app-context/src/index.tsx"),
  "@pinio/research": path.resolve(root, "apps/research/src/index.tsx"),
  "@pinio/organization": path.resolve(root, "apps/organization/src/index.tsx"),
  "@pinio/dashboards": path.resolve(root, "apps/dashboards/src/index.tsx"),
  "@pinio/publications": path.resolve(root, "apps/publications/src/index.tsx"),
  "@pinio/exports": path.resolve(root, "apps/exports/src/index.tsx"),
};

export default defineConfig({
  plugins: [
    react({
      include: [
        /\/apps\/shell\/.*\.[jt]sx?$/,
        /\/apps\/[^/]+\/src\/.*\.[jt]sx?$/,
        /\/packages\/[^/]+\/src\/.*\.[jt]sx?$/,
      ],
    }),
    tailwindcss(),
  ],
  resolve: {
    alias: pinioAliases,
    dedupe: ["react", "react-dom", "react-router", "react-router-dom"],
  },
  server: {
    port: 5173,
    fs: {
      allow: [root],
    },
  },
});
