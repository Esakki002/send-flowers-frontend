import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { occasionPages } from './build/occasion-pages.mjs';

export default defineConfig({
  plugins: [react(), occasionPages()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          vendor: ['react', 'react-dom', 'react-router-dom', 'i18next', 'react-i18next'],
        },
      },
    },
    chunkSizeWarningLimit: 1000,
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'https://send-flowers-backend.onrender.com',
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
