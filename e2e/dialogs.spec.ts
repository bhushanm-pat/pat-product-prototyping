import { test, expect } from '@playwright/test'
import { waitForApp } from './helpers'

test.describe('Chain Offer and Questline Dialogs', () => {
  test('should display Chain Offer dialog via URL param', async ({ page }) => {
    await page.goto('/?m=fe&lp=0&rp=0&d=figmachainoffer&ft=dynamic')
    await expect(page.getByTestId('chain-offer-viewer')).toBeVisible({ timeout: 10_000 })
  })

  test('should display Questline dialog via feature icon', async ({ page }) => {
    await page.goto('/')
    await waitForApp(page)

    // Click a quest feature icon if available
    const questIcon = page.locator('[data-testid^="feature-icon-quest-"]').first()
    if (await questIcon.isVisible({ timeout: 5_000 }).catch(() => false)) {
      await questIcon.click()
      await expect(page.getByTestId('quest-line-dialog-close-modal')).toBeVisible({ timeout: 10_000 })
    }
  })

  test('should open and close Chain Offer dialog', async ({ page }) => {
    await page.goto('/?m=fe&lp=0&rp=0&d=figmachainoffer&ft=dynamic')
    const viewer = page.getByTestId('chain-offer-viewer')
    await expect(viewer).toBeVisible({ timeout: 10_000 })

    // Standardized shared CloseButton: accessible name + one decorative icon.
    const closeBtn = page.getByTestId('chain-offer-viewer-close')
    await expect(closeBtn).toBeVisible({ timeout: 10_000 })
    await expect(closeBtn).toHaveAttribute('aria-label', 'Close')
    await expect(closeBtn.locator('svg')).toHaveAttribute('aria-hidden', 'true')
    await closeBtn.click()
    await expect(viewer).not.toBeVisible({ timeout: 5_000 })
  })

  test('standard Chain Offer uses text lock badges and dividers instead of SVG assets', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.clear()
    })
    await page.goto('/?m=fe&lp=0&rp=0')

    await page.evaluate(async () => {
      const { reinitializePresets } = await import('/src/app/hooks/useAutoInitOffers.ts')
      reinitializePresets()
    })

    await page.getByTestId('feature-icon-chain-offer-preset-chain-offer').click()

    const lockedBadge = page.getByTestId('chain-offer-map-lock-badge').first()
    await expect(lockedBadge).toBeVisible({ timeout: 10_000 })
    await expect(lockedBadge).toHaveText('Locked')
    await expect(lockedBadge.locator('svg')).toHaveCount(0)

    const divider = page.getByTestId('chain-offer-arrow-divider').first()
    await expect(divider).toBeVisible()
    await expect(divider).toHaveText('Next')
    await expect(divider.locator('img')).toHaveCount(0)
    await expect(divider.locator('svg')).toHaveCount(0)

    await expect(page.getByTestId('chain-offer-map-item-button-click').first()).toBeVisible()
  })

  test('standard Questline scrolls to lower quests with the standard close control', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.clear()
    })
    await page.goto('/?m=fe&lp=0&rp=0')

    await page.evaluate(async () => {
      const { reinitializePresets } = await import('/src/app/hooks/useAutoInitOffers.ts')
      reinitializePresets()
    })

    const questIcon = page.getByTestId('feature-icon-questline-preset-questline')
    await expect(questIcon).toBeVisible({ timeout: 10_000 })
    await questIcon.click()

    const scrollRegion = page.getByTestId('quest-line-dialog-scroll')
    await expect(scrollRegion).toBeVisible({ timeout: 10_000 })
    // Standardized shared CloseButton: accessible name + one decorative icon.
    const closeBtn = page.getByTestId('quest-line-dialog-close-modal')
    await expect(closeBtn).toHaveAttribute('aria-label', /^Close/)
    await expect(closeBtn.locator('svg')).toHaveAttribute('aria-hidden', 'true')

    const hasScrollableContent = await scrollRegion.evaluate((element) => element.scrollHeight > element.clientHeight)
    expect(hasScrollableContent).toBe(true)

    await scrollRegion.evaluate((element) => {
      element.scrollTop = element.scrollHeight
    })
    await expect(scrollRegion.getByText('Quest 3:', { exact: false })).toBeVisible()
  })

  test('sequential slim Questline uses text status controls instead of SVG glyphs', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.clear()
    })
    await page.goto('/?m=fe&lp=0&rp=0')

    await page.evaluate(async () => {
      const { reinitializePresets } = await import('/src/app/hooks/useAutoInitOffers.ts')
      reinitializePresets()
    })

    const questIcon = page.getByTestId('feature-icon-sequentialSlim-preset-sequential-slim-quest')
    await expect(questIcon).toBeVisible({ timeout: 10_000 })
    await questIcon.click()

    const dialog = page.getByTestId('sequential-slim-dialog')
    await expect(dialog).toBeVisible({ timeout: 10_000 })
    const closeBtn = page.getByTestId('sequential-slim-dialog-close')
    await expect(closeBtn).toHaveAttribute('aria-label', /^Close/)
    await expect(closeBtn.locator('svg')).toHaveAttribute('aria-hidden', 'true')

    const questList = page.getByTestId('sequential-slim-quest-list')
    // Quest status controls must stay text/image based; header chrome may use SVG icons.
    await expect(questList.locator('svg')).toHaveCount(0)
    const hasScrollableContent = await questList.evaluate((element) => element.scrollHeight > element.clientHeight)
    expect(hasScrollableContent).toBe(true)

    await questList.evaluate((element) => {
      element.scrollTop = element.scrollHeight
    })
    await expect(page.getByTestId('sequential-slim-quest-card').last()).toBeVisible()
  })
})
