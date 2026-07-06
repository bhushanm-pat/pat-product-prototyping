/**
 * Lint Config Integrity Test
 *
 * Enforces that no ESLint rule is set to 'warn' in eslint.config.mjs.
 *
 * WHY: This is a vibecoding project maintained by AI agents. AI agents treat
 * lint warnings as invisible — they only respond to errors (exit code !== 0).
 * A rule set to 'warn' is functionally identical to 'off' because no agent
 * will ever fix it. Every rule must be 'error' or 'off'.
 *
 * See: docs/adr/adr-lint-errors-not-warnings.md
 *
 * This test exists as CODE, not as a prompt instruction, specifically because
 * AI agents can ignore instructions but cannot ignore failing tests.
 */

import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

describe('ESLint config integrity', () => {
  const configPath = resolve(__dirname, '../../eslint.config.mjs')
  const configContent = readFileSync(configPath, 'utf-8')

  it('no rule is set to warn — warnings are invisible to AI agents', () => {
    // Match patterns like: 'rule-name': 'warn' or "rule-name": "warn"
    // Also matches: 'warn', (with trailing comma)
    const warnMatches = configContent.match(/:\s*['"]warn['"]/g)

    if (warnMatches !== null && warnMatches.length > 0) {
      // Find the actual lines for a helpful error message
      const lines = configContent.split('\n')
      const warnLines: string[] = []
      for (let i = 0; i < lines.length; i++) {
        if (/:\s*['"]warn['"]/.test(lines[i]!)) {
          warnLines.push(`  Line ${String(i + 1)}: ${lines[i]!.trim()}`)
        }
      }
      throw new Error(
        `ESLint rules set to 'warn' detected. In this vibecoding project, warnings are invisible to AI agents.\n` +
          `Change to 'error' (to enforce) or 'off' (to disable). Never 'warn'.\n` +
          `See: docs/adr/adr-lint-errors-not-warnings.md\n\n` +
          `Violations:\n${warnLines.join('\n')}`,
      )
    }
  })

  it('--max-warnings 0 is set in the lint script', () => {
    const packageJsonPath = resolve(__dirname, '../../package.json')
    const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf-8')) as {
      scripts?: Record<string, string>
    }

    const lintScript = packageJson.scripts?.['lint'] ?? ''
    expect(lintScript).toContain('--max-warnings 0')
  })

  it('validate runs CSS lint because style rules are mandatory', () => {
    const packageJsonPath = resolve(__dirname, '../../package.json')
    const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf-8')) as {
      scripts?: Record<string, string>
    }

    const validateScript = packageJson.scripts?.['validate'] ?? ''
    expect(validateScript).toContain('pnpm run lint:css')
  })

  it('validate runs generated-contract checks before build', () => {
    const packageJsonPath = resolve(__dirname, '../../package.json')
    const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf-8')) as {
      scripts?: Record<string, string>
    }

    const validateScript = packageJson.scripts?.['validate'] ?? ''
    expect(validateScript).toContain('pnpm run check:brand-tokens')
    expect(validateScript).toContain('pnpm run check:retool-css-modules')
    expect(validateScript).toContain('pnpm run check:bundle')
  })

  it('ownership guards forbid broad production barrels', () => {
    expect(configContent).toContain("name: '@/app/stores'")
    expect(configContent).toContain("name: '@/app/components/layout'")
    expect(configContent).toContain("name: '@/app/components/profile'")
    expect(configContent).toContain("name: '@/app/components/game'")
    expect(configContent).toContain("name: '@/app/components/livestream'")
  })
})
