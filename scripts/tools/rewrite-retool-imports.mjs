import { readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const root = path.resolve('src/backoffice/retool')
const extensions = new Set(['.ts', '.tsx', '.css'])

const replacements = [
  ['@/shared/', '@/backoffice/retool/shared/'],
  ['@/components/', '@/backoffice/retool/components/'],
  ["from '@/shared'", "from '@/backoffice/retool/shared'"],
  ["import '@/shared", "import '@/backoffice/retool/shared"],
  ["from '@/components'", "from '@/backoffice/retool/components'"],
  ["import '@/components", "import '@/backoffice/retool/components"],
]

async function files(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  const out = []
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      out.push(...(await files(full)))
      continue
    }
    if (extensions.has(path.extname(entry.name))) out.push(full)
  }
  return out
}

let changed = 0
for (const file of await files(root)) {
  const before = await readFile(file, 'utf8')
  let after = before
  for (const [from, to] of replacements) {
    after = after.split(from).join(to)
  }
  if (after !== before) {
    await writeFile(file, after)
    changed += 1
  }
}

console.log(`rewrote ${changed} files`)
