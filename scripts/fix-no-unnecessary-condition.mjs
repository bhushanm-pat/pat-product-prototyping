import fs from 'node:fs'
import path from 'node:path'
import { Node, Project, QuoteKind, SyntaxKind } from 'ts-morph'

const LINT_REPORT = '/tmp/lint-after-unused.json'

if (!fs.existsSync(LINT_REPORT)) {
  console.error(`Missing lint report: ${LINT_REPORT}`)
  process.exit(1)
}

const lintData = JSON.parse(fs.readFileSync(LINT_REPORT, 'utf8'))
const issuesByFile = new Map()

for (const fileResult of lintData) {
  const issues = fileResult.messages.filter((m) => m.ruleId === '@typescript-eslint/no-unnecessary-condition')
  if (issues.length > 0) {
    issuesByFile.set(path.relative(process.cwd(), fileResult.filePath), issues)
  }
}

if (issuesByFile.size === 0) {
  console.log('No no-unnecessary-condition issues found.')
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

const findNearestBinary = (node, kinds) => {
  let current = node
  while (current) {
    if (Node.isBinaryExpression(current) && kinds.has(current.getOperatorToken().getKind())) {
      return current
    }
    current = current.getParent()
  }
  return null
}

const findConditionExpression = (node) => {
  let current = node

  while (current) {
    const parent = current.getParent()
    if (!parent) break

    if (Node.isIfStatement(parent) && parent.getExpression() === current) {
      return current
    }

    if (Node.isWhileStatement(parent) && parent.getExpression() === current) {
      return current
    }

    if (Node.isDoStatement(parent) && parent.getExpression() === current) {
      return current
    }

    if (Node.isConditionalExpression(parent) && parent.getCondition() === current) {
      return current
    }

    if (Node.isForStatement(parent) && parent.getCondition() === current) {
      return current
    }

    current = parent
  }

  return null
}

const ensureGuardsImport = (sourceFile, names) => {
  if (names.size === 0) return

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
  for (const name of names) {
    if (!existing.has(name)) {
      importDecl.addNamedImport(name)
      existing.add(name)
    }
  }
}

let updatedFiles = 0
let replacementCount = 0

for (const [relativePath, issues] of issuesByFile.entries()) {
  const sourceFile = project.getSourceFile(relativePath)
  if (!sourceFile) continue

  const sourceText = sourceFile.getFullText()
  const replacements = []
  const neededImports = new Set()

  for (const issue of issues) {
    const pos = lineColToPos(sourceText, issue.line, issue.column)
    let node = sourceFile.getDescendantAtPos(pos)
    if (!node) continue

    if (Node.isIdentifier(node)) {
      node = node.getParent()
    }

    if (issue.message.includes('left-hand side of `??` operator')) {
      const nullish = findNearestBinary(node, new Set([SyntaxKind.QuestionQuestionToken]))
      if (!nullish) continue

      replacements.push({
        start: nullish.getStart(),
        end: nullish.getEnd(),
        text: `coalesce(${nullish.getLeft().getText()}, ${nullish.getRight().getText()})`,
      })
      neededImports.add('coalesce')
      continue
    }

    if (issue.message.includes('value is always truthy') || issue.message.includes('value is always falsy')) {
      const logical = findNearestBinary(node, new Set([SyntaxKind.BarBarToken, SyntaxKind.AmpersandAmpersandToken]))
      if (logical) {
        const op = logical.getOperatorToken().getKind()
        const left = logical.getLeft().getText()
        const right = logical.getRight().getText()
        const alwaysTruthy = issue.message.includes('value is always truthy')

        let text
        if (op === SyntaxKind.BarBarToken) {
          text = alwaysTruthy ? left : right
        } else {
          text = alwaysTruthy ? right : left
        }

        replacements.push({
          start: logical.getStart(),
          end: logical.getEnd(),
          text,
        })
        continue
      }

      const conditionExpr = findConditionExpression(node)
      if (conditionExpr) {
        replacements.push({
          start: conditionExpr.getStart(),
          end: conditionExpr.getEnd(),
          text: `asBoolean(${conditionExpr.getText()})`,
        })
        neededImports.add('asBoolean')
      }

      continue
    }

    if (issue.message.includes('comparison is always true') || issue.message.includes('types have no overlap')) {
      const conditionExpr = findConditionExpression(node)
      if (conditionExpr) {
        replacements.push({
          start: conditionExpr.getStart(),
          end: conditionExpr.getEnd(),
          text: `asBoolean(${conditionExpr.getText()})`,
        })
        neededImports.add('asBoolean')
      }
    }
  }

  if (replacements.length === 0) {
    continue
  }

  const deduped = new Map()
  for (const replacement of replacements) {
    const key = `${replacement.start}-${replacement.end}`
    deduped.set(key, replacement)
  }

  const sorted = [...deduped.values()].sort((a, b) => b.start - a.start)
  for (const replacement of sorted) {
    sourceFile.replaceText([replacement.start, replacement.end], replacement.text)
    replacementCount += 1
  }

  ensureGuardsImport(sourceFile, neededImports)
  updatedFiles += 1
}

project.saveSync()

console.log(`Updated files: ${updatedFiles}`)
console.log(`Condition replacements: ${replacementCount}`)
