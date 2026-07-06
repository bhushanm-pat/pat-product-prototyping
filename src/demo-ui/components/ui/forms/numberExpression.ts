type MathToken = string | number

/**
 * Safely parse and evaluate a small numeric expression without eval.
 * Supports +, -, *, /, %, parentheses, unary signs, and pi/tau/e constants.
 */
export function parseNumberExpression(expression: string): number | null {
  try {
    const expr = expression
      .replace(/\bpi\b/gi, Math.PI.toString())
      .replace(/\btau\b/gi, (Math.PI * 2).toString())
      .replace(/\be\b/gi, Math.E.toString())

    const tokens = tokenize(expr)
    if (!tokens || tokens.length === 0) return null

    const result = parseTokens(tokens)
    if (result === null || !Number.isFinite(result) || isNaN(result)) return null

    return result
  } catch {
    return null
  }
}

function tokenize(expr: string): MathToken[] | null {
  const tokens: MathToken[] = []
  let i = 0

  while (i < expr.length) {
    const char = expr.charAt(i)

    if (/\s/.test(char)) {
      i++
      continue
    }

    if ('+-*/()%'.includes(char)) {
      tokens.push(char)
      i++
      continue
    }

    if (/[0-9.]/.test(char)) {
      const parsed = readNumberToken(expr, i)
      if (parsed === null) return null
      tokens.push(parsed.value)
      i = parsed.nextIndex
      continue
    }

    return null
  }

  return tokens
}

function readNumberToken(expr: string, startIndex: number): { nextIndex: number; value: number } | null {
  let i = startIndex
  let text = ''
  while (i < expr.length && /[0-9.]/.test(expr.charAt(i))) {
    text += expr.charAt(i)
    i++
  }
  const value = Number(text)
  return Number.isFinite(value) ? { nextIndex: i, value } : null
}

function parseTokens(tokens: MathToken[]): number | null {
  let pos = 0

  function peek(): MathToken | undefined {
    return tokens[pos]
  }

  function consume(): MathToken | undefined {
    return tokens[pos++]
  }

  function parseExpr(): number | null {
    let left = parseTerm()
    if (left === null) return null

    while (peek() === '+' || peek() === '-') {
      const op = consume()
      const right = parseTerm()
      if (right === null) return null
      left = op === '+' ? left + right : left - right
    }

    return left
  }

  function parseTerm(): number | null {
    let left = parseFactor()
    if (left === null) return null

    while (peek() === '*' || peek() === '/' || peek() === '%') {
      const op = consume()
      const right = parseFactor()
      if (right === null) return null
      const next = applyTermOperator(left, op, right)
      if (next === null) return null
      left = next
    }

    return left
  }

  function parseFactor(): number | null {
    if (peek() === '-') {
      consume()
      const value = parsePrimary()
      return value === null ? null : -value
    }
    if (peek() === '+') {
      consume()
    }
    return parsePrimary()
  }

  function parsePrimary(): number | null {
    const token = peek()
    if (typeof token === 'number') {
      consume()
      return token
    }

    if (token === '(') {
      consume()
      const result = parseExpr()
      if (result === null || peek() !== ')') return null
      consume()
      return result
    }

    return null
  }

  const result = parseExpr()
  return pos === tokens.length ? result : null
}

function applyTermOperator(left: number, op: MathToken | undefined, right: number): number | null {
  switch (op) {
    case '*':
      return left * right
    case '/':
      return right === 0 ? null : left / right
    case '%':
      return left % right
    default:
      return null
  }
}
