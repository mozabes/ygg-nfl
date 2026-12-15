import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // reachable from a phone on the LAN
    port: 5195,
    strictPort: true,
    proxy: { '/api': 'http://127.0.0.1:4002' },
  },
  // ygg-ui and ygg-sports are linked folders with their own node_modules; keep one copy of each
  // shared package, or React contexts (router, ygg-ui's LinkProvider) split in two.
  resolve: { dedupe: ['react', 'react-dom', 'react-router', '@mozabes/ygg-ui', '@tanstack/react-query'] },
});
