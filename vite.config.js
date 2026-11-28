import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// All requests to /api are forwarded to the Express backend on port 4000.
const proxy = { '/api': { target: 'http://127.0.0.1:4000', changeOrigin: true } };

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy },
  preview: { port: 5173, proxy },
});
