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
  // @mozabes/ygg-ui is linked from ../../../ygg-ui, which has its own React; keep one copy.
  resolve: { dedupe: ['react', 'react-dom'] },
});
