import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Proxy /api ke backend FastAPI (port 8000) saat development
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:8000",
        changeOrigin: true,
      },
    },
  },
});
