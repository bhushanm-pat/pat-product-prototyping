import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import { viteStaticCopy } from 'vite-plugin-static-copy'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const portFromEnv = Number.parseInt(process.env.PORT ?? '', 10)
const devServerPort = Number.isFinite(portFromEnv) ? portFromEnv : undefined
const devServerHost = process.env.HOST || undefined

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    viteStaticCopy({
      targets: [
        {
          src: 'public/favicon.ico',
          dest: '', // Copy to root of dist
        },
      ],
    }),
  ],
  resolve: {
    alias: {
      '@tryretool/custom-component-support': path.resolve(
        __dirname,
        './src/backoffice/retool/runtime/retoolRuntime.tsx',
      ),
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    ...(devServerHost ? { host: devServerHost } : {}),
    ...(devServerPort ? { port: devServerPort, strictPort: true } : {}),
    fs: {
      allow: [path.resolve(__dirname, '..')],
    },
  },
  test: {
    globals: true,
    environment: 'happy-dom',
    setupFiles: ['./src/tests/setup.ts'],
    exclude: ['**/node_modules/**', '**/dist/**', '**/e2e/**'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/app/**/*.{ts,tsx}', 'src/demo-ui/**/*.{ts,tsx}', 'src/backoffice/**/*.{ts,tsx}'],
      exclude: ['**/*.test.{ts,tsx}', '**/*.spec.{ts,tsx}', '**/types/**', '**/index.ts', '**/*.d.ts'],
      thresholds: {
        statements: 20,
        branches: 17,
        functions: 17,
        lines: 21,
      },
    },
  },
  build: {
    // Budget enforced by scripts/check-bundle-size.mjs (1000 KB).
    // Set Vite warning limit to match to avoid noise on every build.
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('node_modules/react-dom') || id.includes('node_modules/react/')) {
            return 'vendor-react'
          }
          if (id.includes('node_modules/@rive-app')) {
            return 'vendor-rive'
          }
          if (id.includes('node_modules/motion')) {
            return 'vendor-motion'
          }
          if (id.includes('node_modules/react-router')) {
            return 'vendor-router'
          }
          if (id.includes('node_modules/lucide-react')) {
            return 'vendor-icons'
          }
        },
      },
    },
  },
})
