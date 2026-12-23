import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { serviceWorker } from './pwa/plugin'

// The deploy workflow sets BASE_PATH from the address GitHub Pages reports: the
// repository name, or empty on a custom domain. Local builds serve from "/".
const basePath = process.env.BASE_PATH ?? ''

export default defineConfig({
  base: `${basePath}/`,
  plugins: [react(), serviceWorker()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/testSetup.ts',
  },
})
