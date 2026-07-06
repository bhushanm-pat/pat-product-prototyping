#!/usr/bin/env node
/**
 * Script to scope all public/css/*.css files to [data-playfame]
 *
 * This transforms global CSS into PlayFame-scoped CSS to prevent
 * pollution of the demo-ui overlay.
 *
 * Transformations:
 * - :root { ... } → [data-playfame] { ... }
 * - html { ... } → [data-playfame] { ... }
 * - body { ... } → [data-playfame] { ... }
 * - * { ... } → [data-playfame] * { ... }
 * - .class { ... } → [data-playfame] .class { ... }
 * - html .class { ... } → [data-playfame] .class { ... }
 *
 * Output: public/css/scoped/ directory with transformed files
 */

import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const projectRoot = join(__dirname, '..')
const publicCssDir = join(projectRoot, 'public', 'css')
const outputDir = join(projectRoot, 'src', 'playfame', 'styles', 'production')

// Ensure output directory exists
if (!existsSync(outputDir)) {
  mkdirSync(outputDir, { recursive: true })
}

/**
 * Transform CSS content to scope all selectors to [data-playfame]
 */
function scopeCSS(css, filename) {
  let result = css

  // Track if we're inside a media query or keyframes
  let depth = 0
  let inKeyframes = false
  let inSupports = false

  // Split by rules while preserving structure
  // This is a simplified approach - for production use postcss

  // 1. Replace :root with [data-playfame]
  result = result.replace(/:root\s*\{/g, '[data-playfame] {')

  // 2. Replace :host, :root combined selectors
  result = result.replace(/:host,\s*:root\s*\{/g, '[data-playfame] {')
  result = result.replace(/:host\s*\{/g, '[data-playfame] {')

  // 2b. Replace .playfame class selector with [data-playfame]
  // This was the production selector for PlayFame theme tokens
  result = result.replace(/\.playfame\s*\{/g, '[data-playfame] {')
  result = result.replace(/\.playfame\s+/g, '[data-playfame] ')

  // 3. Replace html selectors (but not html inside class names)
  // html { → [data-playfame] {
  result = result.replace(/(?<![.\w-])html\s*\{/g, '[data-playfame] {')
  // html, body { → [data-playfame] {
  result = result.replace(/(?<![.\w-])html,\s*body\s*\{/g, '[data-playfame] {')
  // body, html { → [data-playfame] {
  result = result.replace(/(?<![.\w-])body,\s*html\s*\{/g, '[data-playfame] {')
  // body { → [data-playfame] {
  result = result.replace(/(?<![.\w-])body\s*\{/g, '[data-playfame] {')

  // 4. Replace html .class selectors with [data-playfame] .class
  result = result.replace(/(?<![.\w-])html\s+\./g, '[data-playfame] .')

  // 5. Replace standalone * { with [data-playfame] * {
  // But not *::before, *::after etc - those should become [data-playfame] *::before
  result = result.replace(/^\*\s*,/gm, '[data-playfame] *,')
  result = result.replace(/,\s*\*\s*\{/g, ', [data-playfame] * {')
  result = result.replace(/^\*\s*\{/gm, '[data-playfame] * {')
  result = result.replace(/^\*::/gm, '[data-playfame] *::')

  // 6. Scope all class selectors that aren't already scoped
  // This is tricky - we need to add [data-playfame] before class selectors
  // but NOT inside @keyframes, and NOT if already scoped

  // For now, let's use a simpler approach: wrap the entire file content
  // in a [data-playfame] scope using CSS nesting (supported in modern browsers)
  // But this won't work for @keyframes...

  // Actually, the cleanest approach is to prefix all selectors
  // Let's use a regex-based approach for common patterns

  // Prefix class selectors at the start of lines (outside @keyframes)
  const lines = result.split('\n')
  const processedLines = []
  let insideKeyframes = false
  let insideScope = false
  let braceDepth = 0

  for (const line of lines) {
    let processedLine = line

    // Track @keyframes
    if (/@keyframes\s/.test(line)) {
      insideKeyframes = true
    }

    // Track brace depth for @keyframes
    if (insideKeyframes) {
      braceDepth += (line.match(/\{/g) || []).length
      braceDepth -= (line.match(/\}/g) || []).length
      if (braceDepth <= 0) {
        insideKeyframes = false
        braceDepth = 0
      }
    }

    // Don't modify inside @keyframes
    if (!insideKeyframes) {
      // Prefix class selectors that start a rule (not already scoped)
      // Match: .ClassName { or .ClassName, or .ClassName:pseudo
      if (/^\s*\.[\w-]+/.test(line) && !line.includes('[data-playfame]')) {
        processedLine = line.replace(/^(\s*)(\.[\w-])/, '$1[data-playfame] $2')
      }

      // Match: #id {
      if (/^\s*#[\w-]+/.test(line) && !line.includes('[data-playfame]')) {
        processedLine = line.replace(/^(\s*)(#[\w-])/, '$1[data-playfame] $2')
      }
    }

    processedLines.push(processedLine)
  }

  return processedLines.join('\n')
}

/**
 * Process all CSS files in the public/css directory
 */
function processAllFiles() {
  const cssFiles = readdirSync(publicCssDir)
    .filter((f) => f.endsWith('.css') && f.startsWith('style-'))
    .sort((a, b) => {
      const numA = parseInt(a.match(/\d+/)?.[0] || '0')
      const numB = parseInt(b.match(/\d+/)?.[0] || '0')
      return numA - numB
    })

  console.log(`Processing ${cssFiles.length} CSS files...`)

  let combinedCSS = `/**
 * Production PlayFame CSS - Scoped to [data-playfame]
 *
 * Auto-generated from public/css/*.css files
 * DO NOT EDIT DIRECTLY - run scripts/scope-public-css.mjs to regenerate
 */

`

  for (const file of cssFiles) {
    const filePath = join(publicCssDir, file)
    const content = readFileSync(filePath, 'utf-8')

    console.log(`  Processing ${file}...`)
    const scoped = scopeCSS(content, file)

    combinedCSS += `\n/* ============ ${file} ============ */\n`
    combinedCSS += scoped
    combinedCSS += '\n'
  }

  // Write combined output
  const outputPath = join(outputDir, 'production-scoped.css')
  writeFileSync(outputPath, combinedCSS)
  console.log(`\nWritten combined scoped CSS to: ${outputPath}`)
  console.log(`Total size: ${(combinedCSS.length / 1024).toFixed(2)} KB`)
}

processAllFiles()
