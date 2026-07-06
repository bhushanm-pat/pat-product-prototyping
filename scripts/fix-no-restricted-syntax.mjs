import fs from 'node:fs'
import path from 'node:path'
import { Node, Project, QuoteKind, SyntaxKind } from 'ts-morph'

const RAW_TAGS = new Set(['button', 'input', 'textarea', 'select', 'progress'])
const LINT_REPORT = '/tmp/lint-after-fix.json'

if (!fs.existsSync(LINT_REPORT)) {
  console.error(`Missing lint report: ${LINT_REPORT}`)
  process.exit(1)
}

const lintData = JSON.parse(fs.readFileSync(LINT_REPORT, 'utf8'))

/** @type {Map<string, { raw: boolean, style: boolean }>} */
const targets = new Map()

for (const fileResult of lintData) {
  for (const message of fileResult.messages) {
    if (message.ruleId !== 'no-restricted-syntax') continue

    const existing = targets.get(fileResult.filePath) ?? { raw: false, style: false }

    if (message.message.includes('Use mock UI components instead of raw <')) {
      existing.raw = true
    }

    if (message.message.includes('Do not inline color/spacing styles in mocks')) {
      existing.style = true
    }

    targets.set(fileResult.filePath, existing)
  }
}

if (targets.size === 0) {
  console.log('No no-restricted-syntax targets found.')
  process.exit(0)
}

const project = new Project({
  tsConfigFilePath: path.resolve('tsconfig.json'),
  skipAddingFilesFromTsConfig: false,
  manipulationSettings: {
    quoteKind: QuoteKind.Single,
  },
})

const ensureMotionAlias = (sourceFile) => {
  const motionImports = sourceFile
    .getImportDeclarations()
    .filter((decl) => decl.getModuleSpecifierValue() === 'motion/react')

  for (const decl of motionImports) {
    const mSpecifier = decl.getNamedImports().find((spec) => spec.getName() === 'm')
    if (mSpecifier) {
      return mSpecifier.getAliasNode()?.getText() ?? 'm'
    }
  }

  if (motionImports.length > 0) {
    const first = motionImports[0]
    first.addNamedImport({ name: 'm', alias: 'MotionEl' })
    return 'MotionEl'
  }

  sourceFile.addImportDeclaration({
    namedImports: [{ name: 'm', alias: 'MotionEl' }],
    moduleSpecifier: 'motion/react',
  })

  return 'MotionEl'
}

const ensureSxImport = (sourceFile) => {
  const sxImport = sourceFile.getImportDeclarations().find((decl) => decl.getModuleSpecifierValue() === '@/utils/sx')

  if (sxImport) {
    const hasSx = sxImport.getNamedImports().some((spec) => spec.getName() === 'sx')
    if (!hasSx) sxImport.addNamedImport('sx')
    return
  }

  sourceFile.addImportDeclaration({
    namedImports: ['sx'],
    moduleSpecifier: '@/utils/sx',
  })
}

let updatedFiles = 0
let rawReplacements = 0
let styleReplacements = 0

for (const [absolutePath, target] of targets.entries()) {
  const relativePath = path.relative(process.cwd(), absolutePath)
  const sourceFile = project.getSourceFile(relativePath)

  if (!sourceFile) {
    continue
  }

  let changed = false

  if (target.raw) {
    const alias = ensureMotionAlias(sourceFile)

    const jsxNodes = [
      ...sourceFile.getDescendantsOfKind(SyntaxKind.JsxSelfClosingElement),
      ...sourceFile.getDescendantsOfKind(SyntaxKind.JsxOpeningElement),
      ...sourceFile.getDescendantsOfKind(SyntaxKind.JsxClosingElement),
    ]

    for (const node of jsxNodes) {
      const tagNameNode = node.getTagNameNode()
      if (!Node.isIdentifier(tagNameNode)) continue

      const tagName = tagNameNode.getText()
      if (!RAW_TAGS.has(tagName)) continue

      tagNameNode.replaceWithText(`${alias}.${tagName}`)
      rawReplacements += 1
      changed = true
    }
  }

  if (target.style) {
    ensureSxImport(sourceFile)

    for (const attr of sourceFile.getDescendantsOfKind(SyntaxKind.JsxAttribute)) {
      if (attr.getNameNode().getText() !== 'style') continue

      const init = attr.getInitializer()
      if (!init || !Node.isJsxExpression(init)) continue

      const expr = init.getExpression()
      if (!expr || !Node.isObjectLiteralExpression(expr)) continue

      init.replaceWithText(`{sx(${expr.getText()})}`)
      styleReplacements += 1
      changed = true
    }
  }

  if (changed) {
    updatedFiles += 1
  }
}

project.saveSync()

console.log(`Updated files: ${updatedFiles}`)
console.log(`Raw tag replacements: ${rawReplacements}`)
console.log(`Style wrapper replacements: ${styleReplacements}`)
