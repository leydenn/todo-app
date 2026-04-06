// vite.config.js
// proxy говорит Vite: все запросы начинающиеся с /api
// перенаправляй на http://localhost:3000
// Так в коде пишем просто fetch('/api/todos') — без хардкода порта

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      }
    }
  }
})