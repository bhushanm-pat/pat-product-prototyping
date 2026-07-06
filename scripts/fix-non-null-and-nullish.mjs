import fs from 'node:fs'
import path from 'node:path'
import { Node, Project, QuoteKind, SyntaxKind } from 'ts-morph'

const LINT_REPORT = '/tmp/lint-now.json'

if (!fs.existsSync(LINT_REPORT)) {
  console.error(`Missing lint report: ${LINT_REPORT}`)
  process.exit(1)
}

const lintData = JSON.parse(fs.readFileSync(LINT_REPORT, 'utf8'))
const targetFiles = new Set()

for (const fileResult of lintData) {
  const hasTargetIssue = fileResult.messages.some(
    (m) =>
      m.ruleId === '@typescript-eslint/no-non-null-assertion' ||
      (m.ruleId === '@typescript-eslint/no-unnecessary-condition' &&
        m.message.includes('left-hand side of `??` operator')),
  )

  if (hasTargetIssue) {
    targetFiles.add(path.relative(process.cwd(), fileResult.filePath))
  }
}

if (targetFiles.size === 0) {
  console.log('No target issues found for non-null/nullish codemod.')
  process.exit(0)
}

const project = new Project({
  tsConfigFilePath: path.resolve('tsconfig.json'),
  skipAddingFilesFromTsConfig: false,
  manipulationSettings: {
    quoteKind: QuoteKind.Single,
  },
})

const ensureGuardsImport = (sourceFile, needed) => {
  if (needed.size === 0) return

  let importDecl = sourceFile
    .getImportDeclarations()
    .find((decl) => decl.getModuleSpecifierValue() === '@/utils/guards')

  if (!importDecl) {
    importDecl = sourceFile.addImportDeclaration({
      namedImports: [],
      moduleSpecifier: '@/utils/guards',
    })
  }

  const existing = new Set(importDecl.getNamedImports().map((spec) => spec.getName()))
  for (const name of needed) {
    if (!existing.has(name)) {
      importDecl.addNamedImport(name)
      existing.add(name)
    }
  }
}

let updatedFiles = 0
let nonNullReplacements = 0
let nullishReplacements = 0

for (const relativePath of targetFiles) {
  const sourceFile = project.getSourceFile(relativePath)
  if (!sourceFile) continue

  let changed = false
  const neededImports = new Set()

  const nullishNodes = sourceFile
    .getDescendantsOfKind(SyntaxKind.BinaryExpression)
    .filter((binary) => binary.getOperatorToken().getKind() === SyntaxKind.QuestionQuestionToken)

  if (nullishNodes.length > 0) {
    const replacements = nullishNodes
      .map((binary) => ({
        start: binary.getStart(),
        end: binary.getEnd(),
        left: binary.getLeft().getText(),
        right: binary.getRight().getText(),
      }))
      .sort((a, b) => b.start - a.start)

    for (const replacement of replacements) {
      sourceFile.replaceText(
        [replacement.start, replacement.end],
        `coalesce(${replacement.left}, ${replacement.right})`,
      )
      nullishReplacements += 1
      changed = true
      neededImports.add('coalesce')
    }
  }

  const nonNullNodes = sourceFile.getDescendantsOfKind(SyntaxKind.NonNullExpression)
  if (nonNullNodes.length > 0) {
    const replacements = nonNullNodes
      .map((nonNull) => ({
        start: nonNull.getStart(),
        end: nonNull.getEnd(),
        expression: nonNull.getExpression().getText(),
      }))
      .sort((a, b) => b.start - a.start)

    for (const replacement of replacements) {
      sourceFile.replaceText([replacement.start, replacement.end], `must(${replacement.expression})`)
      nonNullReplacements += 1
      changed = true
      neededImports.add('must')
    }
  }

  if (changed) {
    ensureGuardsImport(sourceFile, neededImports)
    updatedFiles += 1
  }
}

project.saveSync()

console.log(`Updated files: ${updatedFiles}`)
console.log(`Non-null assertion replacements: ${nonNullReplacements}`)
console.log(`Nullish coalescing replacements: ${nullishReplacements}`)
