import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Frontend http://localhost:5173 par chalega.
// /api wali requests backend http://localhost:5000 par bhej di jati hain (proxy),
// isliye browser me CORS ki dikkat nahi aati.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { '/api': 'http://localhost:5000' }
  }
});
