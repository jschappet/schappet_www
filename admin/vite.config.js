import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 4001,
    proxy: {
      "/api": "http://localhost:4000",
    },
    allowedHosts: [
      'localhost',
      '127.0.0.1',
      'health.schappet.com' // 👈 add this line
    ],
  
  },
  build: {
    outDir: "public",
  },
});
