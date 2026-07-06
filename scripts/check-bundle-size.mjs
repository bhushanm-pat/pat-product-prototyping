/**
 * Bundle Size Budget Checker
 *
 * Reads the Vite build output in dist/assets/ and fails if any JS chunk
 * exceeds the defined budget. Run after `pnpm run build`.
 *
 * Usage: node scripts/check-bundle-size.mjs
 * Exit code 0 = pass, 1 = over budget
 */

import { readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

/** Maximum allowed size per JS chunk in bytes (1000 KB). */
const JS_CHUNK_BUDGET_KB = 1000
const JS_CHUNK_BUDGET = JS_CHUNK_BUDGET_KB * 1024

const assetsDir = join(import.meta.dirname, '..', 'dist', 'assets')

let failures = 0

try {
  const files = readdirSync(assetsDir).filter((f) => f.endsWith('.js'))

  for (const file of files) {
    const filePath = join(assetsDir, file)
    const { size } = statSync(filePath)
    const sizeKB = (size / 1024).toFixed(1)

    if (size > JS_CHUNK_BUDGET) {
      console.error(`OVER BUDGET: ${file} — ${sizeKB} KB (limit: ${JS_CHUNK_BUDGET_KB} KB)`)
      failures++
    }
  }

  if (failures > 0) {
    console.error(`\n${String(failures)} chunk(s) over budget.`)
    process.exit(1)
  }

  console.log(`All ${String(files.length)} JS chunks within ${String(JS_CHUNK_BUDGET_KB)} KB budget.`)
} catch (error) {
  console.error('Bundle size check failed:', error instanceof Error ? error.message : error)
  process.exit(1)
}
