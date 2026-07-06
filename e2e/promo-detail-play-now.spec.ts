import { mkdir } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'

const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR ?? 'screenshots/promo-detail-play-now'

async function screenshotApp(page: Page, name: string) {
  await mkdir(SCREENSHOT_DIR, { recursive: true })
  const viewport = page.locator('.app-scaler').first()
  await expect(viewport).toBeVisible({ timeout: 20_000 })
  await page.waitForFunction(() => document.fonts?.status === 'loaded')
  await page.waitForTimeout(250)
  await viewport.screenshot({ path: `${SCREENSHOT_DIR}/${name}.png`, animations: 'allow' })
}

async function assertNoBrowserErrors(page: Page, run: () => Promise<void>) {
  const errors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.on('pageerror', (error) => {
    errors.push(`PAGE ERROR: ${error.message}`)
  })

  await run()

  expect(errors).toEqual([])
}

test.describe('promo detail Play now', () => {
  test('Jackpota Hunt detail launches a real game', async ({ page }) => {
    await assertNoBrowserErrors(page, async () => {
      await page.setViewportSize({ width: 1280, height: 920 })
      await page.goto('/promotions/jackpota-hunt?m=fe&b=jackpota&lp=0&rp=0&w=390&vm=fixed', {
        waitUntil: 'domcontentloaded',
      })
      await expect(page.locator('[data-app][data-brand="jackpota"]')).toBeVisible({ timeout: 20_000 })
      await expect(page.getByRole('heading', { name: 'Jackpota Hunt' })).toBeVisible()
      await expect(page.getByTestId('jackpota-promotion-open')).toHaveText('Play now')
      await screenshotApp(page, 'jackpota-promo-detail')

      await page.getByTestId('jackpota-promotion-open').click()
      await expect(page).toHaveURL(/\/game\//)
      await expect(page).toHaveURL(/[?&]b=jackpota/)
      await expect(page.getByTestId('slot-controls-spin')).toBeVisible({ timeout: 10_000 })
      await screenshotApp(page, 'jackpota-promo-game')
    })
  })

  test('MegaBonanza Power Chance detail launches a real game', async ({ page }) => {
    await assertNoBrowserErrors(page, async () => {
      await page.setViewportSize({ width: 1280, height: 920 })
      await page.goto('/promotions/power-chance-jackpot?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', {
        waitUntil: 'domcontentloaded',
      })
      await expect(page.locator('[data-app][data-brand="megabonanza"]')).toBeVisible({ timeout: 20_000 })
      // Detail title renders once on the card (the duplicate page-level h1 was removed)
      await expect(page.getByRole('heading', { level: 2, name: 'Playson - Power Chance Jackpot' })).toBeVisible()
      await expect(page.getByTestId('mb-promotion-detail-cta')).toHaveText('Play now')
      await screenshotApp(page, 'megabonanza-promo-detail')

      await page.getByTestId('mb-promotion-detail-cta').click()
      await expect(page).toHaveURL(/\/game\//)
      await expect(page).toHaveURL(/[?&]b=megabonanza/)
      await expect(page.getByTestId('slot-controls-spin')).toBeVisible({ timeout: 10_000 })
      await screenshotApp(page, 'megabonanza-promo-game')
    })
  })
})
