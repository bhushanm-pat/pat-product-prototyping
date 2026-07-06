import fs from 'node:fs'
import path from 'node:path'
import { Project, QuoteKind, SyntaxKind } from 'ts-morph'

const LINT_REPORT = '/tmp/lint-after-codemod.json'

if (!fs.existsSync(LINT_REPORT)) {
  console.error(`Missing lint report: ${LINT_REPORT}`)
  process.exit(1)
}

const lintData = JSON.parse(fs.readFileSync(LINT_REPORT, 'utf8'))
const files = new Set()

for (const fileResult of lintData) {
  if (fileResult.messages.some((m) => m.ruleId === '@typescript-eslint/restrict-template-expressions')) {
    files.add(path.relative(process.cwd(), fileResult.filePath))
  }
}

if (files.size === 0) {
  console.log('No restrict-template-expressions issues found.')
  process.exit(0)
}

const project = new Project({
  tsConfigFilePath: path.resolve('tsconfig.json'),
  skipAddingFilesFromTsConfig: false,
  manipulationSettings: {
    quoteKind: QuoteKind.Single,
  },
})

let updatedFiles = 0
let replacements = 0

for (const relativePath of files) {
  const sourceFile = project.getSourceFile(relativePath)
  if (!sourceFile) continue

  let changed = false

  const expressionsToWrap = []

  for (const templateExpression of sourceFile.getDescendantsOfKind(SyntaxKind.TemplateExpression)) {
    for (const span of templateExpression.getTemplateSpans()) {
      const expression = span.getExpression()
      const expressionText = expression.getText()
      const trimmedExpression = expressionText.trim()

      if (trimmedExpression.startsWith('String(')) {
        continue
      }

      if (/\.toString\s*\(/.test(trimmedExpression)) {
        continue
      }

      expressionsToWrap.push({
        start: expression.getStart(),
        end: expression.getEnd(),
        text: expressionText,
      })
    }
  }

  expressionsToWrap.sort((a, b) => b.start - a.start)

  for (const expression of expressionsToWrap) {
    sourceFile.replaceText([expression.start, expression.end], `String(${expression.text})`)
    replacements += 1
    changed = true
  }

  if (changed) {
    updatedFiles += 1
  }
}

project.saveSync()

console.log(`Updated files: ${updatedFiles}`)
console.log(`Template expression replacements: ${replacements}`)
