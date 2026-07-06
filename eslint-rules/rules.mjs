import { dirname, resolve, sep } from 'node:path'

/**
 * Local ESLint rules for the chain-offer-mock project.
 * Animation-specific rules (no-viewport-units, no-css-animations-in-framer, etc.)
 * are omitted — they are only relevant to the animations repo.
 */

// Matchers that assert existence/type but not correctness — they catch zero real bugs.
const noShallowAssertions = {
  meta: {
    type: 'problem',
    docs: { description: 'Disallow shallow test matchers that assert existence or type instead of correctness.' },
    schema: [],
  },
  create(context) {
    const MSG =
      'Shallow useless test. Delete test! Do not try to rewrite it just to make it pass. It is fundamentally useless.'
    const SHALLOW_MATCHERS = {
      toBeDefined: true,
      toBeTruthy: true,
      toBeFalsy: true,
      toBeUndefined: true,
    }

    return {
      CallExpression(node) {
        // 1. Block expect(typeof x), expect(Array.isArray), expect(!!x), expect(x !== null), expect(el.tagName)
        if (node.callee.type === 'Identifier' && node.callee.name === 'expect') {
          const arg = node.arguments[0]
          if (arg) {
            if (arg.type === 'UnaryExpression' && arg.operator === 'typeof') {
              context.report({ node, message: MSG })
            }
            if (
              arg.type === 'CallExpression' &&
              arg.callee.type === 'MemberExpression' &&
              arg.callee.object.name === 'Array' &&
              arg.callee.property.name === 'isArray'
            ) {
              context.report({ node, message: MSG })
            }
            if (arg.type === 'UnaryExpression' && arg.operator === '!') {
              context.report({ node, message: MSG })
            }
            if (arg.type === 'CallExpression' && arg.callee.name === 'Boolean') {
              context.report({ node, message: MSG })
            }
            if (arg.type === 'BinaryExpression' && ['!==', '!=', '===', '==', 'in'].includes(arg.operator)) {
              context.report({ node, message: MSG })
            }
            if (
              arg.type === 'MemberExpression' &&
              (arg.property.name === 'tagName' || arg.property.name === 'nodeName')
            ) {
              context.report({ node, message: MSG })
            }
          }
        }

        if (node.callee.type !== 'MemberExpression') return

        // 2. Block expect.any(), expect.objectContaining(), etc.
        if (node.callee.object.name === 'expect') {
          const prop = node.callee.property.name
          if (['any', 'objectContaining', 'arrayContaining', 'stringContaining', 'stringMatching'].includes(prop)) {
            context.report({ node: node.callee.property, message: MSG })
          }
        }

        const methodName = node.callee.property.name
        if (!methodName) return

        let isShallow = false

        const isNot = node.callee.object.type === 'MemberExpression' && node.callee.object.property.name === 'not'

        if (SHALLOW_MATCHERS[methodName]) {
          isShallow = true
        } else if (methodName === 'toBeNull' && isNot) {
          isShallow = true
        } else if (methodName === 'toBe') {
          if (node.arguments.length === 1) {
            const arg = node.arguments[0]
            if (arg.type === 'Identifier' && arg.name === 'undefined') {
              isShallow = true
            } else if (
              arg.type === 'Literal' &&
              ['string', 'object', 'boolean', 'number', 'function', 'symbol'].includes(arg.value)
            ) {
              isShallow = true
            } else if (isNot && arg.type === 'Literal' && (arg.value === 0 || arg.value === '')) {
              isShallow = true
            }
          }
        } else if (methodName === 'toBeGreaterThan' || methodName === 'toBeGreaterThanOrEqual') {
          if (node.arguments.length === 1 && node.arguments[0].type === 'Literal') {
            isShallow = true
          }
        } else if (methodName === 'toMatch') {
          const arg = node.arguments[0]
          if (arg?.type === 'Literal' && arg.regex) {
            const pattern = arg.regex.pattern
            if (pattern.includes('.+') || pattern.includes('[a-zA-Z]') || pattern === '.*') {
              isShallow = true
            }
          }
        } else if (methodName === 'toBeInstanceOf') {
          isShallow = true
        } else if (methodName === 'toHaveProperty' && node.arguments.length === 1) {
          isShallow = true
        } else if (
          isNot &&
          methodName === 'toHaveLength' &&
          node.arguments[0]?.type === 'Literal' &&
          node.arguments[0].value === 0
        ) {
          isShallow = true
        } else if (isNot && methodName === 'toBeNaN') {
          isShallow = true
        }

        if (!isShallow) return

        // Walk up the member-expression chain to find expect()
        let obj = node.callee.object
        while (obj.type === 'CallExpression' && obj.callee.type === 'MemberExpression') {
          obj = obj.callee.object
        }
        if (obj.type === 'MemberExpression' && obj.property.name === 'not') {
          obj = obj.object
        }

        if (obj.type === 'CallExpression' && obj.callee.type === 'Identifier' && obj.callee.name === 'expect') {
          context.report({
            node: node.callee.property,
            message: MSG,
          })
        }
      },
    }
  },
}

// Enforce data-testid on interactive elements and visibility landmarks for Playwright e2e testing.
const requireTestidOnInteractive = {
  meta: {
    type: 'suggestion',
    fixable: 'code',
    docs: {
      description:
        'Require data-testid on interactive JSX elements (onClick, onSubmit, Link) and ARIA landmark/widget roles.',
    },
    schema: [],
  },
  create(context) {
    const INTERACTIVE_PROPS = new Set(['onClick', 'onSubmit'])
    const TESTID_ROLES = new Set([
      'button',
      'link',
      'menuitem',
      'dialog',
      'alertdialog',
      'navigation',
      'banner',
      'alert',
      'tabpanel',
      'menu',
      'tab',
    ])
    const INTERACTIVE_COMPONENTS = new Set(['Link', 'NavLink'])
    const PASSTHROUGH_HANDLERS = new Set(['onClick', 'onSubmit', 'onChange', 'onPress', 'onClose'])

    // Per-file deduplication
    const usedTestIds = new Map()

    function toKebabCase(str) {
      return str
        .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
        .replace(/[^a-zA-Z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .toLowerCase()
    }

    function hasTestId(openingEl) {
      return openingEl.attributes.some(
        (attr) => attr.type === 'JSXAttribute' && attr.name && attr.name.name === 'data-testid',
      )
    }

    function getElementName(nameNode) {
      if (nameNode.type === 'JSXIdentifier') return nameNode.name
      if (nameNode.type === 'JSXMemberExpression') return nameNode.property.name
      return null
    }

    function getAttrStringValue(attr) {
      if (!attr.value) return null
      if (attr.value.type === 'Literal') return String(attr.value.value)
      return null
    }

    function getFileBase() {
      const parts = context.filename.split('/')
      const raw = parts[parts.length - 1].replace(/\.tsx?$/, '')
      // Use parent directory name for index files
      if (raw === 'index' && parts.length >= 2) return toKebabCase(parts[parts.length - 2])
      return toKebabCase(raw)
    }

    function extractHandlerName(attr) {
      if (!attr.value || attr.value.type !== 'JSXExpressionContainer') return null
      const expr = attr.value.expression

      // Direct identifier: onClick={handleBack} → 'back'
      if (expr.type === 'Identifier') {
        if (PASSTHROUGH_HANDLERS.has(expr.name)) return null
        let name = expr.name
        if (name.startsWith('handle')) name = name.slice(6)
        else if (name.startsWith('on')) name = name.slice(2)
        return name.length > 0 ? toKebabCase(name) : null
      }

      // Arrow function: onClick={() => handleBack()} or onClick={() => { handleBack() }}
      if (expr.type === 'ArrowFunctionExpression') {
        let body = expr.body
        if (body.type === 'BlockStatement' && body.body.length === 1 && body.body[0].type === 'ExpressionStatement') {
          body = body.body[0].expression
        }
        if (body.type === 'CallExpression') {
          let calleeName = null
          if (body.callee.type === 'Identifier') calleeName = body.callee.name
          else if (body.callee.type === 'MemberExpression' && body.callee.property.type === 'Identifier')
            calleeName = body.callee.property.name
          if (calleeName) {
            if (calleeName.startsWith('handle')) calleeName = calleeName.slice(6)
            else if (calleeName.startsWith('set')) calleeName = calleeName.slice(3)
            else if (calleeName.startsWith('on')) calleeName = calleeName.slice(2)
            return calleeName.length > 0 ? toKebabCase(calleeName) : null
          }
        }
      }

      return null
    }

    function extractToPath(node) {
      const attr = node.attributes.find((a) => a.type === 'JSXAttribute' && a.name && a.name.name === 'to')
      if (!attr) return null
      const value = getAttrStringValue(attr)
      if (!value) return null
      if (value === '/') return 'home'
      const cleaned = value.replace(/^\//, '').replace(/\//g, '-')
      return toKebabCase(cleaned)
    }

    function extractAriaLabel(node) {
      const attr = node.attributes.find((a) => a.type === 'JSXAttribute' && a.name && a.name.name === 'aria-label')
      if (!attr) return null
      const value = getAttrStringValue(attr)
      return value ? toKebabCase(value) : null
    }

    function getUniqueTestId(base) {
      const count = usedTestIds.get(base) || 0
      usedTestIds.set(base, count + 1)
      return count === 0 ? base : `${base}-${String(count + 1)}`
    }

    function generateTestId(node, trigger) {
      const fileBase = getFileBase()

      // Interactive handler — extract context from handler name
      if (trigger.type === 'handler') {
        const handlerName = extractHandlerName(trigger.attr)
        if (handlerName) return getUniqueTestId(`${fileBase}-${handlerName}`)
      }

      // Link/NavLink — use `to` path
      if (trigger.type === 'component') {
        const toPath = extractToPath(node)
        if (toPath) return getUniqueTestId(`${fileBase}-${toPath}-link`)
        return getUniqueTestId(`${fileBase}-link`)
      }

      // Role — use role value, avoid redundancy with fileBase
      if (trigger.type === 'role') {
        const roleBase = toKebabCase(trigger.role)
        if (fileBase.endsWith(roleBase) || fileBase === roleBase) return getUniqueTestId(fileBase)
        return getUniqueTestId(`${fileBase}-${roleBase}`)
      }

      // Try aria-label for context
      const ariaLabel = extractAriaLabel(node)
      if (ariaLabel) return getUniqueTestId(`${fileBase}-${ariaLabel}`)

      // Fallback: element type
      const elName = getElementName(node.name)
      const suffix = elName === 'button' ? 'btn' : toKebabCase(elName || 'action')
      return getUniqueTestId(`${fileBase}-${suffix}`)
    }

    return {
      JSXOpeningElement(node) {
        if (hasTestId(node)) return

        const elementName = getElementName(node.name)
        let trigger = null

        // 1. Inherently interactive component (Link, NavLink)
        if (elementName && INTERACTIVE_COMPONENTS.has(elementName)) {
          trigger = { type: 'component' }
        }

        // 2. Interactive event handler props
        if (!trigger) {
          for (const attr of node.attributes) {
            if (attr.type === 'JSXAttribute' && attr.name && INTERACTIVE_PROPS.has(attr.name.name)) {
              trigger = { type: 'handler', attr }
              break
            }
          }
        }

        // 3. ARIA roles
        if (!trigger) {
          for (const attr of node.attributes) {
            if (attr.type === 'JSXAttribute' && attr.name && attr.name.name === 'role') {
              const roleValue = getAttrStringValue(attr)
              if (roleValue && TESTID_ROLES.has(roleValue)) {
                trigger = { type: 'role', role: roleValue }
                break
              }
            }
          }
        }

        if (!trigger) return

        const testId = generateTestId(node, trigger)
        const reason =
          trigger.type === 'handler'
            ? `Element with ${trigger.attr.name.name} needs data-testid for e2e testing.`
            : trigger.type === 'component'
              ? `<${elementName}> is interactive and needs data-testid for e2e testing.`
              : `Element with role="${trigger.role}" needs data-testid for e2e testing.`

        context.report({
          node,
          message: reason,
          fix(fixer) {
            return fixer.insertTextAfter(node.name, ` data-testid='${testId}'`)
          },
        })
      },
    }
  },
}

// Ban relative imports that go up 2+ directories (../../). Forces @/ alias usage.
const noDeepRelativeImports = {
  meta: {
    type: 'problem',
    fixable: 'code',
    docs: { description: 'Ban relative imports traversing 2+ parent directories. Use @/ alias instead.' },
    schema: [],
  },
  create(context) {
    const SRC_MARKER = `${sep}src${sep}`

    function check(node) {
      const source = node.source
      if (!source || typeof source.value !== 'string') return
      const importPath = source.value
      if (!importPath.startsWith(`..${sep}..${sep}`) && !importPath.startsWith('../../')) return

      context.report({
        node: source,
        message: 'Import traverses 2+ parent directories. Use the @/ alias instead.',
        fix(fixer) {
          const fileDir = dirname(context.filename)
          const resolved = resolve(fileDir, importPath)
          const srcIdx = resolved.lastIndexOf(SRC_MARKER)
          if (srcIdx === -1) return null
          const aliasPath = `@/${resolved
            .slice(srcIdx + SRC_MARKER.length)
            .split(sep)
            .join('/')}`
          const quote = source.raw?.[0] ?? "'"
          return fixer.replaceText(source, `${quote}${aliasPath}${quote}`)
        },
      })
    }

    return {
      ImportDeclaration: check,
      ExportNamedDeclaration: check,
      ExportAllDeclaration: check,
    }
  },
}

function hasNonEmptyTsdoc(sourceCode, node) {
  const comments = sourceCode.getCommentsBefore(node)
  for (let i = comments.length - 1; i >= 0; i--) {
    const comment = comments[i]
    if (comment.type !== 'Block') continue
    if (!comment.value.startsWith('*')) continue
    const content = comment.value.replace(/^\*\s?/gm, '').replace(/\s/g, '')
    return content.length > 0
  }
  return false
}

function getDeclarationName(node) {
  if (node.id?.name) return node.id.name
  if (node.key?.name) return node.key.name
  if (node.declarations?.[0]?.id?.name) return node.declarations[0].id.name
  const decl = node.declaration
  if (decl?.id?.name) return decl.id.name
  if (decl?.declarations?.[0]?.id?.name) return decl.declarations[0].id.name
  return '<anonymous>'
}

function shouldDocumentVariableDeclaration(declaration) {
  const name = declaration.id?.name
  const initType = declaration.init?.type
  return (
    initType === 'ArrowFunctionExpression' ||
    initType === 'FunctionExpression' ||
    (typeof name === 'string' && /^use[A-Z]/.test(name))
  )
}

// Require documentation on exported declarations that form readable module APIs.
const requireTsdoc = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Require non-empty TSDoc (/** ... */) on exported runtime APIs: functions, component/hook consts, and classes.',
    },
    schema: [],
    messages: {
      missingDoc: '{{kind}} "{{name}}" is missing a TSDoc comment. Add /** ... */ with a non-empty description.',
    },
  },
  create(context) {
    const sourceCode = context.sourceCode ?? context.getSourceCode()

    function checkNode(node, kind) {
      if (hasNonEmptyTsdoc(sourceCode, node)) return
      context.report({
        node,
        messageId: 'missingDoc',
        data: { kind, name: getDeclarationName(node) },
      })
    }

    return {
      ExportNamedDeclaration(node) {
        if (!node.declaration) return
        const decl = node.declaration
        if (decl.type === 'FunctionDeclaration') {
          checkNode(node, 'Exported function')
        } else if (decl.type === 'VariableDeclaration') {
          const shouldDocument = decl.declarations.some(shouldDocumentVariableDeclaration)
          if (shouldDocument) checkNode(node, 'Exported const')
        } else if (decl.type === 'ClassDeclaration') {
          checkNode(node, 'Exported class')
        }
      },
    }
  },
}

export const rules = {
  'no-shallow-assertions': noShallowAssertions,
  'require-testid-on-interactive': requireTestidOnInteractive,
  'no-deep-relative-imports': noDeepRelativeImports,
  'require-tsdoc': requireTsdoc,
}
