import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: 'dist/renderer',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html')
      }
    }
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      '@krushi-kendra/ui': resolve(__dirname, '../../packages/ui/src'),
      '@krushi-kendra/db': resolve(__dirname, '../../packages/db/src'),
      '@krushi-kendra/auth': resolve(__dirname, '../../packages/auth/src'),
      '@krushi-kendra/billing': resolve(__dirname, '../../packages/billing/src')
    }
  },
  server: {
    port: 5173,
    strictPort: true
  },
  define: {
    __DEV__: process.env.NODE_ENV === 'development'
  }
})
