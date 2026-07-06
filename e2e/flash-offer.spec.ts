/**
 * Flash Offer E2E Tests
 *
 * Tests the full flash offer dialog lifecycle.
 * Uses the `d=flashoffer&fot=<tier>` URL param to auto-open the dialog.
 */

import { test, expect } from '@playwright/test'

/**
 * Click the buy button using dispatchEvent to avoid Playwright's click
 * landing on the modal backdrop during entry animations under parallel load.
 */
async function clickBuyButton(page: import('@playwright/test').Page) {
  const buyBtn = page.getByTestId('flash-offer-dialog-start-checkout')
  await expect(buyBtn).toBeVisible()
  await buyBtn.dispatchEvent('click')
}

/** Navigate to flash offer and wait for dialog to fully render (including stagger animations) */
async function openFlashOffer(page: import('@playwright/test').Page, tier?: number) {
  const fot = tier !== undefined ? `&fot=${tier}` : ''
  await page.goto(`/?m=fe&d=flashoffer${fot}&lp=0&rp=0`)
  // Wait for the dismiss button (last stagger item) to be visible — ensures all animations have completed
  await expect(page.getByTestId('flash-offer-dialog-dismiss')).toBeVisible({ timeout: 10_000 })
}

test.describe('Flash Offer Dialog', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.clear()
    })
  })

  test('renders offer view with 2-reward grid (tier 0)', async ({ page }) => {
    await openFlashOffer(page, 0)

    await expect(page.getByTestId('flash-offer-title')).toHaveText('Quick Deal')
    await expect(page.getByTestId('flash-offer-tagline')).toHaveText('LIMITED TIME!')

    // Timer visible
    await expect(page.getByTestId('flash-offer-timer')).toBeVisible()
    await expect(page.getByTestId('flash-offer-timer').locator('svg')).toHaveCount(0)

    // 2-reward grid (tier 0: GC + SC only)
    const rewardItems = page.getByTestId('flash-offer-reward-item')
    await expect(rewardItems).toHaveCount(2)
    await expect(rewardItems.nth(0)).toHaveAttribute('data-reward-type', 'gc')
    await expect(rewardItems.nth(1)).toHaveAttribute('data-reward-type', 'sc')

    // Discount badge
    await expect(page.getByTestId('flash-offer-discount-badge')).toBeVisible()
    await expect(page.getByTestId('flash-offer-discount-badge')).toHaveText('50% OFF')

    // Pricing and savings
    await expect(page.getByTestId('flash-offer-pricing')).toBeVisible()
    await expect(page.getByTestId('flash-offer-savings')).toBeVisible()

    // Benefits bar
    const benefits = page.getByTestId('flash-offer-benefits')
    await expect(benefits).toBeVisible()
    await expect(benefits.locator('img')).toHaveCount(0)
    await expect(benefits.locator('svg')).toHaveCount(0)
    await expect(benefits.locator('.flash-offer__benefit-marker')).toHaveText(['Chat', 'VIP'])

    // Buy button follows Jira copy
    const buyButton = page.getByTestId('flash-offer-dialog-start-checkout')
    await expect(buyButton).toBeVisible()
    const buttonText = await buyButton.textContent()
    expect(buttonText).toContain('BUY NOW')
    expect(buttonText).toContain('—')

    // Dismiss button
    await expect(page.getByTestId('flash-offer-dialog-dismiss')).toBeVisible()
  })

  test('renders 2-reward grid (tier 1)', async ({ page }) => {
    await openFlashOffer(page, 1)

    const rewardItems = page.getByTestId('flash-offer-reward-item')
    await expect(rewardItems).toHaveCount(2)
    await expect(rewardItems.nth(0)).toHaveAttribute('data-reward-type', 'gc')
    await expect(rewardItems.nth(1)).toHaveAttribute('data-reward-type', 'sc')

    const grid = page.getByTestId('flash-offer-reward-grid')
    await expect(grid).toHaveClass(/flash-offer__reward-grid--2col/)
  })

  test('renders 3-reward grid (tier 2)', async ({ page }) => {
    await openFlashOffer(page, 2)

    const rewardItems = page.getByTestId('flash-offer-reward-item')
    await expect(rewardItems).toHaveCount(3)
    await expect(rewardItems.nth(0)).toHaveAttribute('data-reward-type', 'gc')
    await expect(rewardItems.nth(1)).toHaveAttribute('data-reward-type', 'sc')
    await expect(rewardItems.nth(2)).toHaveAttribute('data-reward-type', 'free-spins')

    const grid = page.getByTestId('flash-offer-reward-grid')
    await expect(grid).toHaveClass(/flash-offer__reward-grid--3/)
  })

  test('element order: timer above tagline above title', async ({ page }) => {
    await openFlashOffer(page, 0)

    await expect
      .poll(
        async () => {
          const timerBox = await page.getByTestId('flash-offer-timer').boundingBox()
          const taglineBox = await page.getByTestId('flash-offer-tagline').boundingBox()
          const titleBox = await page.getByTestId('flash-offer-title').boundingBox()

          return Boolean(timerBox && taglineBox && titleBox && timerBox.y < taglineBox.y && taglineBox.y < titleBox.y)
        },
        { timeout: 5_000 },
      )
      .toBe(true)
  })

  test('benefits bar order: Live Chat first, Exclusive GC second', async ({ page }) => {
    await openFlashOffer(page, 0)

    await expect(page.getByTestId('flash-offer-benefits')).toBeVisible()
    const benefitTexts = await page
      .getByTestId('flash-offer-benefits')
      .locator('.flash-offer__benefit-text')
      .allTextContents()
    expect(benefitTexts).toEqual(['Live Chat Access', 'Exclusive GC Games'])
  })

  test('dismiss closes the dialog', async ({ page }) => {
    await openFlashOffer(page, 0)

    await page.getByTestId('flash-offer-dialog-dismiss').click()
    await expect(page.getByTestId('flash-offer-title')).not.toBeVisible({ timeout: 2000 })
  })

  test('buy button transitions to checkout view', async ({ page }) => {
    await openFlashOffer(page, 0)

    await clickBuyButton(page)
    await expect(page.getByTestId('flash-offer-checkout-view')).toBeVisible({ timeout: 10_000 })
    await expect(page.getByTestId('flash-offer-checkout-view')).toContainText('Timer paused')
    await expect(page.getByTestId('flash-offer-dialog-confirm-purchase')).toBeVisible()
    await expect(page.getByTestId('flash-offer-dialog-cancel-checkout')).toBeVisible()
  })

  test('cancel checkout returns to offer view', async ({ page }) => {
    await openFlashOffer(page, 0)

    await clickBuyButton(page)
    await expect(page.getByTestId('flash-offer-checkout-view')).toBeVisible({ timeout: 10_000 })

    await page.getByTestId('flash-offer-dialog-cancel-checkout').click()
    await expect(page.getByTestId('flash-offer-title')).toBeVisible()
  })

  test('confirm purchase shows processing view', async ({ page }) => {
    await openFlashOffer(page, 0)

    await clickBuyButton(page)
    await expect(page.getByTestId('flash-offer-checkout-view')).toBeVisible({ timeout: 10_000 })
    await page.getByTestId('flash-offer-dialog-confirm-purchase').click()

    await expect(page.locator('.flash-offer__processing')).toBeVisible()
    await expect(page.locator('.flash-offer__processing-text')).toHaveText('Processing your purchase...')
  })

  test('checkout view shows all configured rewards in order summary (tier 2)', async ({ page }) => {
    await openFlashOffer(page, 2)

    await clickBuyButton(page)
    await expect(page.getByTestId('flash-offer-checkout-view')).toBeVisible({ timeout: 10_000 })

    const checkout = page.getByTestId('flash-offer-checkout-view')
    await expect(checkout).toContainText('Gold Coins')
    await expect(checkout).toContainText('Free Sweepstake Coins')
    await expect(checkout).toContainText('Free Spins')
    await expect(checkout).toContainText('Live Chat Access')
    await expect(checkout).toContainText('Exclusive GC Games')
    await expect(checkout).toContainText('Total')
  })

  test('random tier opens when no fot param specified', async ({ page }) => {
    await openFlashOffer(page)

    const rewardItems = page.getByTestId('flash-offer-reward-item')
    const count = await rewardItems.count()
    expect(count).toBeGreaterThanOrEqual(2)
    expect(count).toBeLessThanOrEqual(3)
  })
})
