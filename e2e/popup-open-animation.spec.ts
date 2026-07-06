import { test, expect, type Page } from '@playwright/test'
import { PHONE_VIEWPORT, waitForApp } from './helpers'

const POPUP_ATTACH_TIMEOUT_MS = 10_000

/** Reads the popup open animation store state from the running app. */
async function readPopupOpenState(page: Page) {
  return page.evaluate(async () => {
    const { usePopupOpenAnimationStore } = await import('/src/app/stores/core/usePopupOpenAnimationStore.ts')
    const { style, intensity, durationMs, contentRevealAt } = usePopupOpenAnimationStore.getState()
    return { style, intensity, durationMs, contentRevealAt }
  })
}

/** Configures the popup open animation store directly. */
async function configurePopupOpen(page: Page, style: string, durationMs: number) {
  await page.evaluate(
    async ({ style, durationMs }) => {
      const { usePopupOpenAnimationStore } = await import('/src/app/stores/core/usePopupOpenAnimationStore.ts')
      const state = usePopupOpenAnimationStore.getState()
      state.setStyle(style as never)
      state.setDurationMs(durationMs)
    },
    { style, durationMs },
  )
}

/** Reads the animated popup element's flight state. */
async function readFlightState(page: Page) {
  return page.evaluate(() => {
    const el = document.querySelector('[data-popup-open-style]')
    return el
      ? {
          style: el.getAttribute('data-popup-open-style'),
          phase: el.getAttribute('data-popup-open-phase'),
          transform: (el as HTMLElement).style.transform,
        }
      : null
  })
}

async function openHomeWithPresets(page: Page) {
  await page.goto('/?m=fe&lp=0&rp=0')
  await waitForApp(page)
  await page.evaluate(async () => {
    const { reinitializePresets } = await import('/src/app/hooks/useAutoInitOffers.ts')
    reinitializePresets()
  })
}

async function clickFeatureIcon(page: Page, testId: string) {
  const icon = page.getByTestId(testId)
  await expect(icon).toBeVisible({ timeout: 10_000 })
  await icon.click()
}

async function expectPopupStyle(page: Page, style: string) {
  await expect(page.locator(`[data-popup-open-style="${style}"]`)).toBeAttached({
    timeout: POPUP_ATTACH_TIMEOUT_MS,
  })
}

async function clickFeatureIconForPopup(page: Page, testId: string, style: string) {
  await clickFeatureIcon(page, testId)
  try {
    await expectPopupStyle(page, style)
  } catch {
    await clickFeatureIcon(page, testId)
    await expectPopupStyle(page, style)
  }
}

test.describe('Popup open/close animation', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(PHONE_VIEWPORT)
    await page.addInitScript(() => {
      localStorage.clear()
    })
  })

  test('editor section configures style and applies intensity groups', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 844 })
    await page.goto('/?m=fe&lp=animations&rp=0')
    await waitForApp(page)

    const section = page.getByTestId('popup-open-section')
    await expect(section).toBeVisible({ timeout: 10_000 })

    await page.getByTestId('popup-open-style-select').selectOption('fly-in')

    const extremePreset = page.getByTestId('popup-open-preset-extreme')
    await expect(extremePreset).toBeVisible()
    await extremePreset.click()

    await expect
      .poll(async () => readPopupOpenState(page))
      .toEqual({ style: 'fly-in', intensity: 1, durationMs: 400, contentRevealAt: 72 })
  })

  test('chain offer popup flies in from its feature icon, reveals, and flies back on close', async ({ page }) => {
    await openHomeWithPresets(page)
    await configurePopupOpen(page, 'fly-in', 1200)

    await clickFeatureIconForPopup(page, 'feature-icon-chain-offer-preset-chain-offer', 'fly-in')

    const opened = await readFlightState(page)
    expect(opened?.style).toBe('fly-in')

    // The open animation completes and triggers the reveal: gated content becomes visible.
    await expect(page.getByTestId('chain-offer-map-lock-badge').first()).toBeVisible({ timeout: 10_000 })
    await expect(page.locator('[data-popup-open-phase="open"]')).toBeVisible({ timeout: 5_000 })

    // Closing spawns the ghost flight back into the icon, then everything is gone.
    await page.getByTestId('modal-close-modal').click()
    await expect(page.locator('[data-popup-close-ghost]')).toBeVisible({ timeout: 2_000 })
    await expect(page.getByTestId('chain-offer-map-lock-badge')).toHaveCount(0, { timeout: 5_000 })
    await expect(page.locator('[data-popup-close-ghost]')).toHaveCount(0, { timeout: 5_000 })
  })

  test('lottery and questline popups engage transform styles from their icons', async ({ page }) => {
    await openHomeWithPresets(page)

    await configurePopupOpen(page, 'slam-down', 1200)
    await clickFeatureIconForPopup(page, 'feature-icon-lottery', 'slam-down')
    await page.keyboard.press('Escape')
    await expect(page.locator('[data-popup-open-style]')).toHaveCount(0, { timeout: 5_000 })

    await configurePopupOpen(page, 'bubble-pop', 1200)
    const questIcon = page.getByTestId('feature-icon-questline-preset-questline')
    await expect(questIcon).toBeVisible({ timeout: 10_000 })
    await questIcon.click()
    await expectPopupStyle(page, 'bubble-pop')
  })

  test('slingshot launches from the icon and whips back into it on close', async ({ page }) => {
    await openHomeWithPresets(page)
    await configurePopupOpen(page, 'slingshot', 1200)

    await clickFeatureIconForPopup(page, 'feature-icon-lottery', 'slingshot')
    await expect(page.locator('[data-popup-open-phase="open"]')).toBeAttached({ timeout: POPUP_ATTACH_TIMEOUT_MS })

    // The close plays the slingshot's own ghost flight back into the icon.
    await page.keyboard.press('Escape')
    await expect(page.locator('[data-popup-close-ghost="slingshot"]')).toBeVisible({ timeout: 2_000 })
    await expect(page.locator('[data-popup-close-ghost]')).toHaveCount(0, { timeout: 5_000 })
  })

  test('card deal launches from the icon and is swept back into it on close', async ({ page }) => {
    await openHomeWithPresets(page)
    await configurePopupOpen(page, 'card-deal', 1200)

    await clickFeatureIconForPopup(page, 'feature-icon-lottery', 'card-deal')
    await expect(page.locator('[data-popup-open-phase="open"]')).toBeAttached({ timeout: POPUP_ATTACH_TIMEOUT_MS })

    // The close plays the card-deal's own ghost flight back into the icon.
    await page.keyboard.press('Escape')
    await expect(page.locator('[data-popup-close-ghost="card-deal"]')).toBeVisible({ timeout: 2_000 })
    await expect(page.locator('[data-popup-close-ghost]')).toHaveCount(0, { timeout: 5_000 })
  })

  test('charge burst launches from the icon and is sucked back into it on close', async ({ page }) => {
    await openHomeWithPresets(page)
    await configurePopupOpen(page, 'charge-burst', 1200)

    await clickFeatureIconForPopup(page, 'feature-icon-lottery', 'charge-burst')
    await expect(page.locator('[data-popup-open-phase="open"]')).toBeAttached({ timeout: POPUP_ATTACH_TIMEOUT_MS })

    // The close plays the charge-burst's own ghost flight back into the icon.
    await page.keyboard.press('Escape')
    await expect(page.locator('[data-popup-close-ghost="charge-burst"]')).toBeVisible({ timeout: 2_000 })
    await expect(page.locator('[data-popup-close-ghost]')).toHaveCount(0, { timeout: 5_000 })
  })

  test('random reward wheel engages fly-in from its icon', async ({ page }) => {
    await openHomeWithPresets(page)
    await configurePopupOpen(page, 'fly-in', 1200)

    const icon = page.locator('[data-testid^="feature-icon-random-reward-"]').first()
    await expect(icon).toBeVisible({ timeout: 10_000 })
    await icon.click()
    await expectPopupStyle(page, 'fly-in')
  })

  test('content reveal follows the configured reveal point', async ({ page }) => {
    const measureRevealStart = async (revealAt: number) => {
      await page.goto('/?m=fe&lp=0&rp=0')
      await waitForApp(page)
      await page.evaluate(async () => {
        const { reinitializePresets } = await import('/src/app/hooks/useAutoInitOffers.ts')
        reinitializePresets()
      })
      await page.evaluate(
        async ({ revealAt }) => {
          const { usePopupOpenAnimationStore } = await import('/src/app/stores/core/usePopupOpenAnimationStore.ts')
          const state = usePopupOpenAnimationStore.getState()
          state.setStyle('fly-in')
          state.setDurationMs(3000)
          state.setContentRevealAt(revealAt)
        },
        { revealAt },
      )

      const icon = page.getByTestId('feature-icon-chain-offer-preset-chain-offer')
      await expect(icon).toBeVisible({ timeout: 10_000 })
      await icon.click()
      await expect(page.locator('[data-popup-open-style]')).toBeAttached({ timeout: POPUP_ATTACH_TIMEOUT_MS })

      return page.evaluate(async () => {
        const effectiveOpacity = (el: Element, root: Element): number => {
          let opacity = 1
          let current: Element | null = el
          while (current && current !== root) {
            opacity *= parseFloat(getComputedStyle(current).opacity) || 0
            current = current.parentElement
          }
          return opacity
        }
        const start = performance.now()
        while (performance.now() - start < 4000) {
          const root = document.querySelector('[data-popup-open-style]')
          const headerImg = root?.querySelector('img')
          if (root && headerImg && effectiveOpacity(headerImg, root) > 0.05) {
            return Math.round(performance.now() - start)
          }
          await new Promise((resolve) => setTimeout(resolve, 20))
        }
        return undefined
      })
    }

    // 10% of a 3000ms open: content appears early in the flight, not at landing.
    const early = await measureRevealStart(10)
    expect(early).toBeDefined()
    expect(early!).toBeLessThan(900)

    // 90%: content appears only near the end of the settle.
    const late = await measureRevealStart(90)
    expect(late).toBeDefined()
    expect(late!).toBeLessThan(3400)
    expect(late! - early!).toBeGreaterThanOrEqual(1500)
  })

  test('lottery close hands off to the ghost without a visible gap', async ({ page }) => {
    await page.goto('/?m=fe&lp=0&rp=0')
    await waitForApp(page)

    await clickFeatureIcon(page, 'feature-icon-lottery')
    await expect(page.locator('[data-popup-open-phase="open"]')).toBeAttached({ timeout: POPUP_ATTACH_TIMEOUT_MS })

    // Sample the swap continuously: at no point may BOTH the live popup be
    // hidden/detached AND the ghost be absent (that would be a visible gap).
    const samples = await page.evaluate(async () => {
      const collected: { t: number; liveVisible: boolean; ghost: boolean }[] = []
      const start = performance.now()

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))

      while (performance.now() - start < 700) {
        const live = document.querySelector('[data-popup-open-style]')
        const liveVisible = live instanceof HTMLElement && live.isConnected && live.style.opacity !== '0'
        const ghost = !!document.querySelector('[data-popup-close-ghost]')
        collected.push({ t: Math.round(performance.now() - start), liveVisible, ghost })
        await new Promise((resolve) => setTimeout(resolve, 16))
      }
      return collected
    })

    const ghostAppearedAt = samples.find((s) => s.ghost)?.t
    expect(ghostAppearedAt).toBeDefined()
    expect(ghostAppearedAt!).toBeLessThan(150)
    const gapSamples = samples.filter((s) => !s.liveVisible && !s.ghost && s.t < ghostAppearedAt!)
    expect(gapSamples).toHaveLength(0)
  })

  test('popups opened without a feature icon click keep the default animation', async ({ page }) => {
    await page.goto('/?m=fe&lp=0&rp=0&d=figmachainoffer&ft=dynamic')

    await expect(page.getByTestId('chain-offer-viewer')).toBeVisible({ timeout: 10_000 })
    await expect(page.locator('[data-popup-open-style]')).toHaveCount(0)
  })
})
