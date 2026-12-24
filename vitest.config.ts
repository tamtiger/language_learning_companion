import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) }
  },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.{ts,tsx,mjs}'],
    setupFiles: ['./tests/setup.ts'],
    // Trên Windows khi chạy song song, vài test render cả App vượt 5 giây mặc định.
    testTimeout: 30000
  }
})
