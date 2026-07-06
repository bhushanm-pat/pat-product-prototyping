import { expect, test, type Page } from '@playwright/test'
import { openApp, readDailyBonusState as dailyBonusState, readWallet as wallet } from './helpers'

const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR ?? 'screenshots/jackpota-daily-login'
const DAY_3_REWARD_HEADING = /you unlocked\s+day\s+3\s+reward/i

async function gotoJpShop(page: Page) {
  await openApp(page, '/shop?b=jackpota', { brand: 'jackpota', timeout: 15_000 })
}

async function openView(page: Page) {
  await page.getByTestId('jp-daily-entry').click()
  await expect(page.getByTestId('jp-daily-login')).toBeVisible({ timeout: 10_000 })
  await expect(page.getByTestId('mb-daily-login')).toHaveCount(0)
  await expect(page.getByTestId('modal-backdrop-click').last()).toHaveCSS('opacity', '1', { timeout: 5_000 })
}

test.describe('Jackpota Daily Login Reward', () => {
  test('shop entry opens the prize vault and does not grant on open', async ({ page }) => {
    await gotoJpShop(page)

    const before = await wallet(page)
    await openView(page)
    expect(await wallet(page)).toEqual(before)

    await expect(page.getByRole('heading', { name: DAY_3_REWARD_HEADING })).toBeVisible()
    // Fabricated social proof was removed (HC-8) — assert it stays gone.
    await expect(page.getByText(/players claimed today/i)).toHaveCount(0)
    await expect(page.getByTestId('jpdl-step-3')).toHaveAttribute('data-status', 'current')
    await expect(page.getByTestId('jpdl-step-7')).toHaveAttribute('data-status', 'locked')
    await expect(page.getByTestId('jpdl-hero')).toContainText('GC 200,000')
    await expect(page.getByTestId('jpdl-hero')).toContainText('SC 1.00')
    await expect(page.getByTestId('jpdl-upcoming-6')).toContainText('Power Spins')
    await expect(page.getByTestId('streak-shield-strip')).toBeVisible()

    await page
      .getByTestId('modal-backdrop-click')
      .last()
      .screenshot({ path: `${SCREENSHOT_DIR}/01-open.png` })
  })

  test('claim grants the day-3 GC + Free SC and advances the streak', async ({ page }) => {
    await gotoJpShop(page)
    await openView(page)

    const before = await wallet(page)
    await page.getByTestId('jp-daily-login-claim').click({ force: true })

    await expect(page.getByTestId('jp-daily-login-claimed')).toBeVisible({ timeout: 5_000 })
    await page
      .getByTestId('modal-backdrop-click')
      .last()
      .screenshot({ path: `${SCREENSHOT_DIR}/02-claimed.png` })

    const after = await wallet(page)
    expect(after.gc - before.gc).toBe(200_000)
    expect(after.sc - before.sc).toBeCloseTo(1, 5)

    const state = await dailyBonusState(page)
    expect(state.currentStreak).toBe(4)
    expect(state.hasClaimed).toBe(true)
    expect(state.canClaim).toBe(false)
    await expect(page.getByTestId('jpdl-step-3')).toHaveAttribute('data-status', 'claimed')
  })

  test('Skip closes the view without granting', async ({ page }) => {
    await gotoJpShop(page)
    await openView(page)

    const before = await wallet(page)
    await page.getByTestId('jp-daily-login-skip').click()
    await expect(page.getByTestId('jp-daily-login')).not.toBeVisible({ timeout: 5_000 })
    expect(await wallet(page)).toEqual(before)
  })

  test('the d=dailyreward URL param deep-links into the Jackpota view', async ({ page }) => {
    await openApp(page, '/?m=fe&b=jackpota&r=/home&d=dailyreward', { brand: 'jackpota', timeout: 15_000 })
    await expect(page.getByTestId('jp-daily-login')).toBeVisible({ timeout: 10_000 })
    await expect(page.getByRole('heading', { name: DAY_3_REWARD_HEADING })).toBeVisible()
  })
})
