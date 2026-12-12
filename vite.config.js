import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
// The production build is served from GitHub Pages at /GoldenAtelier/.
export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === 'build' ? '/GoldenAtelier/' : '/',
}))
