# Testing Guide for LLM Coding Agents

**Purpose**: Test placement, commands, and bug-detecting templates.
**Read This When**: Adding or changing tests, stores, components, routes, or user flows.
**Stack**: Vitest 4.1 + Testing Library + happy-dom + Playwright 1.61.

## Test Selection

| Change | Required verification |
|-|-|
| Pure utility | Focused Vitest for utility |
| Zustand store | Store tests plus impacted integration tests |
| Component | Component test for behavior and focused ESLint |
| Dialog/user flow | Component/integration test; E2E if browser behavior matters |
| Route/navigation | Route test and/or Playwright flow |
| CSS/theme | `pnpm run lint:css`, visual/browser check when visible |
| Brand token | `pnpm run check:brand-tokens` |
| Broad shared behavior | `pnpm run validate` |

## Commands

```bash
pnpm test
pnpm test src/tests/stores/useWalletStore.test.ts
pnpm run test:coverage
pnpm run test:e2e
pnpm run test:e2e -- e2e/dialogs.spec.ts
pnpm run test:e2e -- --update-snapshots
```

`pnpm test` runs `vitest run`; do not use watch mode in automation. Playwright starts an isolated Vite server on `127.0.0.1:3333` by default, uses one CI worker or four local workers, and does not reuse existing servers. Do not start the dev server manually for e2e. For manual browser checks against `pnpm run dev`, use the URL printed by Portless or query it with `pnpm exec portless get chain-offer-mock`.

## Test Placement

| Testing | Location | Pattern |
|-|-|-|
| Store | `src/tests/stores/` or owner `__tests__` | `useMyStore.test.ts` |
| Component | `src/tests/components/` | `MyComponent.test.tsx` |
| Utility | `src/tests/` or owner `__tests__` | `myUtil.test.ts` |
| Integration | `src/tests/integration/` | `myFlow.test.tsx` |
| E2E | `e2e/` | `myFeature.spec.ts` |

## Store Test Template

```ts
import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useMyActions, useMyData, useMyStore } from '@/app/stores/features/useMyStore'

describe('useMyStore', () => {
  beforeEach(() => useMyStore.getState().reset())
  afterEach(() => useMyStore.getState().reset())

  it('updates value through action', () => {
    useMyStore.getState().setValue(42)
    expect(useMyStore.getState().value).toBe(42)
  })

  it('updates selected hook data when store changes', () => {
    const { result } = renderHook(() => useMyData())
    act(() => useMyStore.getState().setValue(100))
    expect(result.current.value).toBe(100)
  })

  it('actions returned by hook mutate state', () => {
    const { result } = renderHook(() => useMyActions())
    act(() => result.current.setValue(7))
    expect(useMyStore.getState().value).toBe(7)
  })
})
```

## Component Test Template

```tsx
import { fireEvent, render, screen } from '@testing-library/react'
import { LazyMotion, domAnimation } from 'motion/react'
import { describe, expect, it, vi } from 'vitest'
import { MyButton } from '@/app/components/ui/MyButton/MyButton'

function renderWithMotion(ui: React.ReactNode) {
  return render(<LazyMotion features={domAnimation}>{ui}</LazyMotion>)
}

describe('MyButton', () => {
  it('calls handler when enabled and clicked', () => {
    const handleClick = vi.fn()
    renderWithMotion(<MyButton onClick={handleClick}>Buy</MyButton>)

    fireEvent.click(screen.getByRole('button', { name: 'Buy' }))

    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it('blocks handler when disabled', () => {
    const handleClick = vi.fn()
    renderWithMotion(<MyButton disabled onClick={handleClick}>Buy</MyButton>)

    fireEvent.click(screen.getByRole('button', { name: 'Buy' }))

    expect(handleClick).not.toHaveBeenCalled()
  })
})
```

## E2E Template

```ts
import { expect, test } from '@playwright/test'

test.describe('Dialog flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/?m=fe&b=playfame&lp=0&rp=0')
  })

  test('opens and closes dialog', async ({ page }) => {
    await page.getByRole('button', { name: /chain offer/i }).click()
    await expect(page.getByRole('dialog')).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).not.toBeVisible()
  })
})
```

## Vitest Config Contract

```ts
test: {
  globals: true,
  environment: 'happy-dom',
  setupFiles: ['./src/tests/setup.ts'],
  exclude: ['**/node_modules/**', '**/dist/**', '**/e2e/**'],
}
```

`src/tests/setup.ts` imports Testing Library matchers such as `toBeInTheDocument`, `toBeVisible`, `toBeDisabled`, and `toHaveText`.

## Test Quality Rules

- Test user-visible behavior, state transitions, and edge cases.
- Prefer `getByRole`, `getByText`, and `getByLabelText`.
- Use real components; mock only external systems or expensive boundaries.
- Reset mutable stores in `beforeEach` and `afterEach`.
- Clean timers, subscriptions, and listeners after tests.
- Keep Playwright flows deterministic; wait for visible behavior, not arbitrary timeouts.

## What Not To Test

- Default prop values without behavior.
- `expect(result).toBeDefined()`.
- `expect(typeof fn).toBe('function')`.
- CSS class names when behavior or accessible state is available.
- "renders without crashing" without a bug-catching assertion.

## Common Mistakes

- **Don't**: Import stores from `@/app/stores` in test templates. **Do**: import from the owning store module.
- **Don't**: Start dev server before Playwright. **Do**: let Playwright config manage Vite.
- **Don't**: Assert implementation details. **Do**: assert user-visible behavior and state.
- **Don't**: Run broad suites repeatedly. **Do**: run focused tests, then broaden once when risk requires.

## On-Demand References

| Detail | Serena Memory |
|-|-|
| Full test templates | `test_templates` |
| Completion check matrix | `task_completion_checklist` |
| Component and store templates | `component_templates` |
