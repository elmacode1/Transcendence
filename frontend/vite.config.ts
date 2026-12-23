import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // listen on every interface so that Caddy can reach the container
    port: 5173,
    strictPort: true,
  },
});
