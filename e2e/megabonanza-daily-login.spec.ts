import { expect, test, type Page } from '@playwright/test'
import { openApp, readDailyBonusState as dailyBonusState, readWallet as wallet } from './helpers'

const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR ?? 'screenshots/megabonanza-daily-login'

async function gotoMbShop(page: Page) {
  await openApp(page, '/shop?b=megabonanza', { brand: 'megabonanza', timeout: 15_000 })
}

async function openView(page: Page) {
  await page.getByTestId('mbsf-daily-entry').click()
  await expect(page.getByTestId('mb-daily-login')).toBeVisible({ timeout: 10_000 })
  await expect(page.getByTestId('modal-backdrop-click').last()).toHaveCSS('opacity', '1', { timeout: 5_000 })
}

test.describe('MegaBonanza Daily Login Reward', () => {
  test('shop entry opens the view (no inline grant) and shows the streak + hero + coming-up', async ({ page }) => {
    await gotoMbShop(page)

    const before = await wallet(page)
    await openView(page)
    // Opening the view must NOT grant anything (the old shop bar granted inline).
    const afterOpen = await wallet(page)
    expect(afterOpen).toEqual(before)

    // Headline, streak rail, hero, coming-up all present; no fabricated social proof.
    await expect(page.getByRole('heading', { name: /your day 3 reward/i })).toBeVisible()
    // Fabricated social proof was removed (HC-8) — assert it stays gone.
    await expect(page.getByText(/players claimed today/i)).toHaveCount(0)
    await expect(page.getByTestId('mbdl-step-3')).toHaveAttribute('data-status', 'current')
    await expect(page.getByTestId('mbdl-step-7')).toHaveAttribute('data-status', 'locked')
    await expect(page.getByTestId('mbdl-hero')).toContainText('GC 500')
    await expect(page.getByTestId('mbdl-hero')).toContainText('SC 0.25')
    await expect(page.getByTestId('mbdl-upcoming-4')).toContainText('Day 4')
    await expect(page.getByTestId('mbdl-upcoming-6')).toContainText('Day 6')
    // Streak shield is integrated into the MB view.
    await expect(page.getByTestId('streak-shield-strip')).toBeVisible()

    await page
      .getByTestId('modal-backdrop-click')
      .last()
      .screenshot({ path: `${SCREENSHOT_DIR}/01-open.png` })
  })

  test('claim grants the day-3 GC + Free SC and advances the streak', async ({ page }) => {
    await gotoMbShop(page)
    await openView(page)

    const before = await wallet(page)
    // The claim CTA breathes (infinite pulse) — force past the stability wait.
    await page.getByTestId('mb-daily-login-claim').click({ force: true })

    // Claimed state lands.
    await expect(page.getByTestId('mb-daily-login-claimed')).toBeVisible({ timeout: 5_000 })
    await page
      .getByTestId('modal-backdrop-click')
      .last()
      .screenshot({ path: `${SCREENSHOT_DIR}/02-claimed.png` })

    const after = await wallet(page)
    expect(after.gc - before.gc).toBe(500)
    expect(after.sc - before.sc).toBeCloseTo(0.25, 5)

    const state = await dailyBonusState(page)
    expect(state.currentStreak).toBe(4)
    expect(state.hasClaimed).toBe(true)
    expect(state.canClaim).toBe(false)

    // Day 3 now reads as claimed on the rail.
    await expect(page.getByTestId('mbdl-step-3')).toHaveAttribute('data-status', 'claimed')
  })

  test('Skip closes the view without granting', async ({ page }) => {
    await gotoMbShop(page)
    await openView(page)

    const before = await wallet(page)
    await page.getByTestId('mb-daily-login-skip').click()
    await expect(page.getByTestId('mb-daily-login')).not.toBeVisible({ timeout: 5_000 })
    const after = await wallet(page)
    expect(after).toEqual(before)
  })

  test('the d=dailyreward URL param deep-links straight into the MB view (frontend forced)', async ({ page }) => {
    // m=fe forces the frontend (vs m=bo backoffice); b=megabonanza selects the brand.
    await openApp(page, '/?m=fe&b=megabonanza&r=/home&d=dailyreward', { brand: 'megabonanza', timeout: 15_000 })
    await expect(page.getByTestId('mb-daily-login')).toBeVisible({ timeout: 10_000 })
    await expect(page.getByRole('heading', { name: /your day 3 reward/i })).toBeVisible()
  })

  test('PlayFame keeps the shared daily-rewards dialog', async ({ page }) => {
    await openApp(page, '/home?b=playfame', { brand: 'playfame', timeout: 15_000 })
    await page.evaluate(async () => {
      const mod = (await import('/src/app/stores/core/useUIStore.ts')) as {
        useUIStore: { getState: () => { openDialog: (name: string) => void } }
      }
      mod.useUIStore.getState().openDialog('dailyBonus')
    })
    // PlayFame still renders the shared grid dialog, not the MB view.
    await expect(page.getByText('Daily Rewards')).toBeVisible({ timeout: 10_000 })
    await expect(page.getByTestId('mb-daily-login')).toHaveCount(0)
  })
})
