import { expect, test, type Page } from '@playwright/test'
import { dismissTownEventAnnounce } from './helpers'

async function openLobby(page: Page, brand: string) {
  await page.setViewportSize({ width: 1280, height: 920 })
  await page.goto(`/home?m=fe&b=${brand}&lp=0&rp=0&w=390&vm=fixed`, { waitUntil: 'domcontentloaded' })
  await page.waitForSelector(`[data-app][data-brand="${brand}"]`, { timeout: 20_000 })
}

test.describe('MB Trail Plan card — meta-suite index', () => {
  test('shows four horizon rows derived from live feature state', async ({ page }) => {
    await openLobby(page, 'megabonanza')
    await dismissTownEventAnnounce(page)

    const card = page.getByTestId('trail-plan-card')
    await card.scrollIntoViewIfNeeded()
    await expect(card).toBeVisible()
    await expect(page.getByTestId('trail-plan-today')).toBeVisible()
    await expect(page.getByTestId('trail-plan-week')).toBeVisible()
    await expect(page.getByTestId('trail-plan-period')).toContainText(/% to|max level/)
    await expect(page.getByTestId('trail-plan-season')).toContainText(/54 artifacts · ends/)
  })

  test('period row opens the Loyalty Lounge ladder', async ({ page }) => {
    await openLobby(page, 'megabonanza')
    await dismissTownEventAnnounce(page)

    const period = page.getByTestId('trail-plan-period')
    await period.scrollIntoViewIfNeeded()
    await period.click()
    await expect(page.getByText('Loyalty Lounge')).toBeVisible({ timeout: 10_000 })
    await expect(page.locator('[data-testid^="loyalty-ladder-level-"]')).toHaveCount(7)
  })

  test('today row opens the daily reward when claimable', async ({ page }) => {
    await openLobby(page, 'megabonanza')
    await dismissTownEventAnnounce(page)

    // The daily-bonus store flips claimable shortly after load
    const today = page.getByTestId('trail-plan-today')
    await today.scrollIntoViewIfNeeded()
    await expect(today).toContainText(/Claim your Day/, { timeout: 10_000 })
    await today.click()
    await expect(page.getByTestId('mb-daily-login')).toBeVisible({ timeout: 10_000 })
  })

  test('season row routes to the Trail Journal', async ({ page }) => {
    await openLobby(page, 'megabonanza')
    await dismissTownEventAnnounce(page)

    const season = page.getByTestId('trail-plan-season')
    await season.scrollIntoViewIfNeeded()
    await season.click()
    await expect(page.getByTestId('frontier-journal-page-timer')).toBeVisible({ timeout: 10_000 })
  })

  test('PlayFame regression: no plan card DOM', async ({ page }) => {
    await openLobby(page, 'playfame')
    await expect(page.getByTestId('trail-plan-card')).toHaveCount(0)
  })
})
