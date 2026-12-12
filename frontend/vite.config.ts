import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  envDir: '../',
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (/prismjs[\\/]components/.test(id)) return undefined;
            if (id.includes('react') || id.includes('react-dom')) return 'react-core';
            if (id.includes('framer-motion') || id.includes('lucide-react')) return 'ui';
            if (id.includes('katex') || id.includes('marked') || id.includes('dompurify'))
              return 'markdown';
            if (id.includes('@supabase')) return 'supabase';
            return 'vendor';
          }
        },
      },
    },
  },
});
