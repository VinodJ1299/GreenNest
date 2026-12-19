import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Allow Vite to use environment variables prefixed with VITE_
  // VITE_API_URL will be used by the centralized api.js service
  envPrefix: ['VITE'],
});
