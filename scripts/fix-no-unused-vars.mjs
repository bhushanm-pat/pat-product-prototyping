import fs from 'node:fs'
import path from 'node:path'
import { Node, Project, QuoteKind, SyntaxKind } from 'ts-morph'

const LINT_REPORT = '/tmp/lint-current.json'

if (!fs.existsSync(LINT_REPORT)) {
  console.error(`Missing lint report: ${LINT_REPORT}`)
  process.exit(1)
}

const lintData = JSON.parse(fs.readFileSync(LINT_REPORT, 'utf8'))

const issuesByFile = new Map()
for (const fileResult of lintData) {
  const issues = fileResult.messages.filter((m) => m.ruleId === '@typescript-eslint/no-unused-vars')
  if (issues.length > 0) {
    issuesByFile.set(path.relative(process.cwd(), fileResult.filePath), issues)
  }
}

if (issuesByFile.size === 0) {
  console.log('No no-unused-vars issues found.')
  process.exit(0)
}

const project = new Project({
  tsConfigFilePath: path.resolve('tsconfig.json'),
  skipAddingFilesFromTsConfig: false,
  manipulationSettings: {
    quoteKind: QuoteKind.Single,
  },
})

const lineColToPos = (text, line, column) => {
  const lines = text.split(/\r?\n/)
  let pos = 0
  for (let i = 1; i < line; i += 1) {
    pos += lines[i - 1].length + 1
  }
  return pos + column - 1
}

const isWhitespace = (ch) => ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r'

const expandCommaSeparatedRange = (text, start, end) => {
  let rangeStart = start
  let rangeEnd = end

  let prev = rangeStart - 1
  while (prev >= 0 && isWhitespace(text[prev])) prev -= 1

  if (prev >= 0 && text[prev] === ',') {
    rangeStart = prev
  } else {
    let next = rangeEnd
    while (next < text.length && isWhitespace(text[next])) next += 1
    if (next < text.length && text[next] === ',') {
      rangeEnd = next + 1
    }
  }

  while (rangeStart > 0 && text[rangeStart - 1] === ' ') {
    rangeStart -= 1
  }

  while (rangeEnd < text.length && text[rangeEnd] === ' ') {
    rangeEnd += 1
  }

  return [rangeStart, rangeEnd]
}

const findRemovableNode = (sourceFile, pos) => {
  let node = sourceFile.getDescendantAtPos(pos)
  if (!node) return null

  if (Node.isIdentifier(node)) {
    node = node.getParent()
  }

  while (node) {
    const kind = node.getKind()
    if (
      kind === SyntaxKind.BindingElement ||
      kind === SyntaxKind.Parameter ||
      kind === SyntaxKind.VariableDeclaration ||
      kind === SyntaxKind.FunctionDeclaration ||
      kind === SyntaxKind.TypeAliasDeclaration ||
      kind === SyntaxKind.TypeParameter
    ) {
      return node
    }

    node = node.getParent()
  }

  return null
}

let updatedFiles = 0
let removedNodes = 0

for (const [relativePath, issues] of issuesByFile.entries()) {
  const sourceFile = project.getSourceFile(relativePath)
  if (!sourceFile) continue

  const text = sourceFile.getFullText()
  const ranges = []

  for (const issue of issues) {
    const pos = lineColToPos(text, issue.line, issue.column)
    const node = findRemovableNode(sourceFile, pos)
    if (!node) continue

    if (Node.isBindingElement(node) || Node.isParameterDeclaration(node) || Node.isVariableDeclaration(node)) {
      const [start, end] = expandCommaSeparatedRange(text, node.getStart(), node.getEnd())
      ranges.push([start, end])
      continue
    }

    if (Node.isFunctionDeclaration(node) || Node.isTypeAliasDeclaration(node)) {
      let start = node.getStartLinePos()
      let end = node.getEnd()
      while (end < text.length && text[end] !== '\n') end += 1
      if (end < text.length) end += 1
      ranges.push([start, end])
      continue
    }

    if (Node.isTypeParameterDeclaration(node)) {
      const [start, end] = expandCommaSeparatedRange(text, node.getStart(), node.getEnd())
      ranges.push([start, end])
    }
  }

  if (ranges.length === 0) continue

  const uniqueRanges = new Map()
  for (const [start, end] of ranges) {
    uniqueRanges.set(`${start}-${end}`, [start, end])
  }

  const sortedRanges = [...uniqueRanges.values()].sort((a, b) => b[0] - a[0])
  for (const [start, end] of sortedRanges) {
    sourceFile.replaceText([start, end], '')
    removedNodes += 1
  }

  updatedFiles += 1
}

project.saveSync()

console.log(`Updated files: ${updatedFiles}`)
console.log(`Removed nodes: ${removedNodes}`)
