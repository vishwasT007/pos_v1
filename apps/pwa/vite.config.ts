import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [
    react()
  ],
  resolve: {
    alias: {
      '@krushi-kendra/ui': path.resolve(__dirname, '../../packages/ui/src'),
      '@krushi-kendra/db': path.resolve(__dirname, '../../packages/db/src'),
      '@krushi-kendra/auth': path.resolve(__dirname, '../../packages/auth/src'),
      '@krushi-kendra/billing': path.resolve(__dirname, '../../packages/billing/src')
    }
  },
  server: {
    port: 3002,
    host: true
  },
  build: {
    outDir: 'dist',
    sourcemap: true
  }
})
