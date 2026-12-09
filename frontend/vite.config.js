import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Proxy /api to Spring Boot so the browser never hits CORS in development.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { '/api': 'http://localhost:8080' },
  },
});
