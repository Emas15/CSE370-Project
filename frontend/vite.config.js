// vite.config.js = local dev server
// port 5173. 5174 e o chole jodi 5173 busy thake
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // /api ar /uploads frontend er port e. browser ar alada 8002 e jay na.
    proxy: {
      '/api': { target: 'http://127.0.0.1:8002', changeOrigin: true },
      '/uploads': { target: 'http://127.0.0.1:8002', changeOrigin: true },
    },
  },
})
