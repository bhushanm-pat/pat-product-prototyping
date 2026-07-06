# Test Templates

## Store Test

Location: `src/tests/stores/useMyFeatureStore.test.ts` or established domain-local `__tests__` folder.

```ts
import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useMyFeatureActions, useMyFeatureData, useMyFeatureStore } from '@/app/stores/features/useMyFeatureStore'

describe('useMyFeatureStore', () => {
  beforeEach(() => useMyFeatureStore.getState().reset())
  afterEach(() => useMyFeatureStore.getState().reset())

  it('updates value through the public action', () => {
    useMyFeatureStore.getState().setValue(42)
    expect(useMyFeatureStore.getState().value).toBe(42)
  })

  it('notifies data hook subscribers when selected data changes', () => {
    const { result } = renderHook(() => useMyFeatureData())
    act(() => useMyFeatureStore.getState().setValue(100))
    expect(result.current.value).toBe(100)
  })

  it('exposes actions that mutate store state', () => {
    const { result } = renderHook(() => useMyFeatureActions())
    act(() => result.current.setValue(7))
    expect(useMyFeatureStore.getState().value).toBe(7)
  })
})
```

Do not test only `typeof action === 'function'`; assert behavior.

## Component Test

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

  it('blocks handler while disabled', () => {
    const handleClick = vi.fn()
    renderWithMotion(
      <MyButton disabled onClick={handleClick}>
        Buy
      </MyButton>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Buy' }))

    expect(handleClick).not.toHaveBeenCalled()
  })
})
```

Prefer roles/text/labels. Use `data-testid` only when no semantic query exists.

## Utility Test

```ts
import { describe, expect, it } from 'vitest'
import { calculateRewardTotal } from '@/app/utils/calculateRewardTotal'

describe('calculateRewardTotal', () => {
  it('sums visible rewards', () => {
    expect(calculateRewardTotal([{ amount: 10 }, { amount: 15 }])).toBe(25)
  })

  it('returns zero for an empty reward list', () => {
    expect(calculateRewardTotal([])).toBe(0)
  })
})
```

## E2E Test

```ts
import { expect, test } from '@playwright/test'

test.describe('Feature flow', () => {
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

Playwright config starts Vite on `127.0.0.1:3333`; do not start a dev server manually for e2e.

## Safety Rules

- `pnpm test` already uses `vitest run`; never use watch mode in automation.
- Playwright workers: CI 1, local 4.
- Use happy-dom for unit/component tests.
- Reset mutable stores in `beforeEach` and `afterEach`.
- Clean timers/listeners after each test.
- Test user-visible behavior and state transitions, not default prop existence or CSS class names.
