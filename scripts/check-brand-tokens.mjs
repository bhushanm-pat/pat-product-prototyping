#!/usr/bin/env node

import { readFile } from 'node:fs/promises'
import { relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = resolve(fileURLToPath(new URL('..', import.meta.url)))
const brandTokenFiles = [
  ['PlayFame', 'src/app/styles/tokens/tokens-playfame.css'],
  ['MegaBonanza', 'src/app/styles/tokens/tokens-megabonanza.css'],
]

const brandTokens = await Promise.all(
  brandTokenFiles.map(async ([brand, file]) => {
    const filePath = resolve(repoRoot, file)
    const css = await readFile(filePath, 'utf8')
    return {
      brand,
      file,
      tokens: extractCustomPropertyNames(css),
    }
  }),
)

const [playfame, megabonanza] = brandTokens
const failures = [
  {
    brand: playfame.brand,
    file: playfame.file,
    referenceBrand: megabonanza.brand,
    missing: difference(megabonanza.tokens, playfame.tokens),
  },
  {
    brand: megabonanza.brand,
    file: megabonanza.file,
    referenceBrand: playfame.brand,
    missing: difference(playfame.tokens, megabonanza.tokens),
  },
].filter(({ missing }) => missing.length > 0)

if (failures.length > 0) {
  process.stderr.write(formatFailures(failures))
  process.exit(1)
}

process.stdout.write(
  `Brand token parity passed: ${String(playfame.tokens.size)} shared tokens in ${formatPath(playfame.file)} and ${formatPath(
    megabonanza.file,
  )}.\n`,
)

function extractCustomPropertyNames(css) {
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '')
  const tokenPattern = /(?:^|[;{\s])(--[a-zA-Z0-9_-]+)\s*:/g
  const tokens = new Set()
  let match = tokenPattern.exec(withoutComments)

  while (match !== null) {
    tokens.add(match[1])
    match = tokenPattern.exec(withoutComments)
  }

  return tokens
}

function difference(left, right) {
  return [...left].filter((token) => !right.has(token)).sort()
}

function formatFailures(failures) {
  const lines = ['Brand token parity failed.', '']

  for (const failure of failures) {
    lines.push(`${failure.brand} (${formatPath(failure.file)}) missing tokens present in ${failure.referenceBrand}:`)
    lines.push(...failure.missing.map((token) => `  ${token}`))
    lines.push('')
  }

  return `${lines.join('\n')}\n`
}

function formatPath(path) {
  return relative(repoRoot, resolve(repoRoot, path))
}
