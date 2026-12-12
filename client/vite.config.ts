import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // Reads the "@/*" alias from tsconfig.json so there is one source of truth
    tsconfigPaths: true,
  },
  server: {
    port: 5173,
  },
});
