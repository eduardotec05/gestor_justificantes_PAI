import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const rawBase = env.VITE_BASE_PATH || '/'
  const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`

  return {
    base: normalizedBase,
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        '/api': {
          target: env.VITE_DEV_BACKEND_URL || 'http://127.0.0.1:8000',
          changeOrigin: true,
        },
        '/uploads': {
          target: env.VITE_DEV_BACKEND_URL || 'http://127.0.0.1:8000',
          changeOrigin: true,
        },
      },
    },
  }
})
