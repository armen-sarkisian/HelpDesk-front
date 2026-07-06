import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

// The dev server proxies API + SignalR calls to the ASP.NET backend so the app can use
// same-origin relative URLs (no CORS setup needed in development).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': { target: 'http://localhost:5169', changeOrigin: true },
      '/hubs': { target: 'http://localhost:5169', changeOrigin: true, ws: true },
    },
  },
})
