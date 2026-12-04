import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          charts: ['recharts'],
          maps: ['leaflet'],
          query: ['@tanstack/react-query', 'axios'],
        },
      },
    },
  },
  server: {
    port: 5173,
    host: true,
    proxy: {
      '/vs-api': {
        target: 'http://localhost/vitalsync_background',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/vs-api/, ''),
      },
    },
  },
});
