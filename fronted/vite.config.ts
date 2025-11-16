// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  
  // === PUTHU CODE-A INGA ADD PANNUNGA ===
  server: {
    proxy: {
      // '/api' enru thodangura entha request-ayum...
      '/api': {
        target: 'http://localhost:5001', // 'http://localhost:5001'-ku anuppu
        changeOrigin: true, // Origin-a maathikalam
      },
    },
  },
  // ======================================
});