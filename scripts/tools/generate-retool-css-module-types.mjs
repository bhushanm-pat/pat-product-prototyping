import { readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO_ROOT = path.resolve(fileURLToPath(new URL('../..', import.meta.url)))
const ROOT = path.join(REPO_ROOT, 'src/backoffice/retool')
const CHECK_FLAG = '--check'
const VALID_IDENTIFIER_PATTERN = /^[$A-Z_a-z][$\w]*$/u

const unknownArgs = process.argv.slice(2).filter((arg) => arg !== CHECK_FLAG)
if (unknownArgs.length > 0) {
  process.stderr.write(
    `Unknown argument(s): ${unknownArgs.join(', ')}\nUsage: node ${formatPath(import.meta.filename)} [--check]\n`,
  )
  process.exit(1)
}

const checkMode = process.argv.includes(CHECK_FLAG)

async function walk(dir) {
  const entries = (await readdir(dir, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))
  const files = []
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) files.push(...(await walk(full)))
    else if (entry.isFile() && entry.name.endsWith('.module.css')) files.push(full)
  }
  return files
}

function collectClassNames(css) {
  const names = new Set()
  const classPattern = /(?<![A-Za-z0-9_-])\.([_a-zA-Z][_a-zA-Z0-9-]*)/g
  for (const match of css.matchAll(classPattern)) names.add(match[1])
  return Array.from(names).sort((a, b) => a.localeCompare(b))
}

function buildDeclaration(names) {
  if (names.length === 0) return ['declare const classes: {}', 'export default classes', ''].join('\n')

  const lines = [
    'declare const classes: {',
    ...names.map((name) => `  readonly ${formatDeclarationKey(name)}: string`),
    '}',
    'export default classes',
    '',
  ]
  return lines.join('\n')
}

function formatDeclarationKey(name) {
  return VALID_IDENTIFIER_PATTERN.test(name) ? name : JSON.stringify(name)
}

async function readDeclaration(file) {
  try {
    return await readFile(file, 'utf8')
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT') return null
    throw error
  }
}

function formatPath(file) {
  return path.relative(REPO_ROOT, file)
}

const files = await walk(ROOT)
const drifted = []
let generated = 0
let written = 0
let unchanged = 0

for (const file of files) {
  const css = await readFile(file, 'utf8')
  const declaration = buildDeclaration(collectClassNames(css))
  const declarationFile = `${file}.d.ts`
  const existing = await readDeclaration(declarationFile)
  generated += 1

  if (existing === declaration) {
    unchanged += 1
    continue
  }

  if (checkMode) {
    drifted.push(formatPath(declarationFile))
    continue
  }

  await writeFile(declarationFile, declaration)
  written += 1
}

if (checkMode) {
  if (drifted.length > 0) {
    process.stderr.write(
      [
        'Retool CSS module declarations drifted:',
        ...drifted.map((file) => `  ${file}`),
        '',
        'Run `pnpm run generate:retool-css-modules` to update them.',
        '',
      ].join('\n'),
    )
    process.exit(1)
  }

  process.stdout.write(`Retool CSS module declarations up to date: generated ${generated}, unchanged ${unchanged}.\n`)
} else {
  process.stdout.write(
    `Retool CSS module declarations: generated ${generated}, written ${written}, unchanged ${unchanged}.\n`,
  )
}
