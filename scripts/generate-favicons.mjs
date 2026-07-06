#!/usr/bin/env node

/**
 * Favicon Generator Script
 * Generates all necessary favicon sizes from a source PNG file
 * Based on best practices from https://evilmartians.com/chronicles/how-to-favicon-in-2021-six-files-that-fit-most-needs
 */

import { execSync } from 'child_process'
import { existsSync, readFileSync, writeFileSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const projectRoot = join(__dirname, '..')

// Check if sharp is installed
let sharp
try {
  sharp = (await import('sharp')).default
} catch (err) {
  console.error('❌ sharp is not installed. Installing it now...')
  execSync('pnpm add -D sharp', { stdio: 'inherit', cwd: projectRoot })
  sharp = (await import('sharp')).default
  console.log('✅ sharp installed successfully\n')
}

const sourcePath = join(projectRoot, 'public/assets/images/favicons/logo.png')
const outputDir = join(projectRoot, 'public')

// Ensure the source file exists
if (!existsSync(sourcePath)) {
  console.error(`❌ Source file not found: ${sourcePath}`)
  process.exit(1)
}

console.log('🎨 Starting favicon generation...\n')

/**
 * Generate a PNG file with the given size
 */
async function generatePng(outputPath, size, options = {}) {
  const { padding = 0, background = { r: 0, g: 0, b: 0, alpha: 0 } } = options

  const iconSize = size - padding * 2

  const image = sharp(sourcePath)

  // Resize the icon
  image.resize(iconSize, iconSize, {
    fit: 'contain',
    background,
  })

  // Add padding if needed
  if (padding > 0) {
    image.extend({
      top: padding,
      bottom: padding,
      left: padding,
      right: padding,
      background,
    })
  }

  await image.png({ quality: 100 }).toFile(outputPath)
  console.log(`✅ Generated: ${outputPath.replace(projectRoot, '')}`)
}

/**
 * Generate ICO file (32x32)
 * ICO format requires special handling - we'll create a PNG and let the browser handle it
 */
async function generateIco() {
  // For better compatibility, we'll create a 32x32 PNG and save it as .ico
  // Modern browsers can handle PNG data in .ico files
  const outputPath = join(outputDir, 'favicon.ico')

  const image = sharp(sourcePath)
  await image
    .resize(32, 32, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toFormat('png')
    .toFile(outputPath)

  console.log(`✅ Generated: ${outputPath.replace(projectRoot, '')}`)
}

/**
 * Generate SVG with dark mode support
 */
async function generateSvg() {
  const outputPath = join(outputDir, 'icon.svg')

  // Since we're starting with a PNG, we'll create a simple SVG wrapper
  // For true SVG support, you'd want to start with an SVG source
  const metadata = await sharp(sourcePath).metadata()
  const base64 = readFileSync(sourcePath).toString('base64')

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${metadata.width} ${metadata.height}">
  <style>
    @media (prefers-color-scheme: dark) {
      image { filter: brightness(1.1); }
    }
  </style>
  <image href="data:image/png;base64,${base64}" width="${metadata.width}" height="${metadata.height}" />
</svg>`

  writeFileSync(outputPath, svg)
  console.log(`✅ Generated: ${outputPath.replace(projectRoot, '')}`)
}

/**
 * Main execution
 */
async function main() {
  try {
    // Generate favicon.ico (32x32)
    await generateIco()

    // Generate icon.svg (with dark mode support)
    await generateSvg()

    // Generate apple-touch-icon.png (180x180 with 20px padding)
    // Apple recommends adding padding and background color
    await generatePng(join(outputDir, 'apple-touch-icon.png'), 180, {
      padding: 20,
      background: { r: 255, g: 255, b: 255, alpha: 1 },
    })

    // Generate icon-192.png (192x192 for Android)
    await generatePng(join(outputDir, 'icon-192.png'), 192)

    // Generate icon-512.png (512x512 for Android)
    await generatePng(join(outputDir, 'icon-512.png'), 512)

    // Generate icon-mask.png (512x512 maskable with safe zone)
    // Safe zone is 409x409, so we add padding to make it 512x512
    const maskPadding = Math.floor((512 - 409) / 2)
    await generatePng(join(outputDir, 'icon-mask.png'), 512, {
      padding: maskPadding,
      background: { r: 255, g: 255, b: 255, alpha: 1 },
    })

    console.log('\n🎉 All favicons generated successfully!')
    console.log('\nGenerated files:')
    console.log('  - /public/favicon.ico (32x32)')
    console.log('  - /public/icon.svg (with dark mode support)')
    console.log('  - /public/apple-touch-icon.png (180x180)')
    console.log('  - /public/icon-192.png (192x192)')
    console.log('  - /public/icon-512.png (512x512)')
    console.log('  - /public/icon-mask.png (512x512 maskable)')
    console.log('\nNext steps:')
    console.log('  1. Update index.html with favicon links')
    console.log('  2. Create manifest.webmanifest')
    console.log('  3. Configure Vite to handle favicon.ico')
  } catch (error) {
    console.error('❌ Error generating favicons:', error)
    process.exit(1)
  }
}

main()
