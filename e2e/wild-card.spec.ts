import { expect, test, type Page } from '@playwright/test'
import { openApp, screenshotApp as captureApp } from './helpers'

const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR ?? 'screenshots/wild-card'
const DESKTOP_VIEWPORT = { width: 1280, height: 920 }
const MEGABONANZA_OPEN_OPTIONS = { brand: 'megabonanza', viewport: DESKTOP_VIEWPORT, timeout: 20_000 }
const PLAYFAME_OPEN_OPTIONS = { brand: 'playfame', viewport: DESKTOP_VIEWPORT, timeout: 20_000 }

async function screenshotApp(page: Page, name: string) {
  await captureApp(page, SCREENSHOT_DIR, name)
}

async function seedStars(page: Page, amount: number) {
  await page.evaluate(async (stars) => {
    const mod = (await import('/src/app/stores/albums/useAlbumStore.ts')) as {
      useAlbumStore: { getState: () => { addStars: (n: number) => void } }
    }
    mod.useAlbumStore.getState().addStars(stars)
  }, amount)
}

async function seedWildState(page: Page, state: { wildCards?: number; wildCardsUsedThisSeason?: number }) {
  await page.evaluate(async (partial) => {
    const mod = (await import('/src/app/stores/albums/useAlbumStore.ts')) as {
      useAlbumStore: { setState: (s: object) => void }
    }
    mod.useAlbumStore.setState(partial)
  }, state)
}

test.describe('Wild Horseshoe — targeted card acquisition', () => {
  test('purchase: exchange row, two-step confirm, routed choose CTA, rail chip', async ({ page }) => {
    await openApp(page, '/albums?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MEGABONANZA_OPEN_OPTIONS)
    await seedStars(page, 200)

    await page.getByTestId('journal-rail-stars').click()
    const row = page.getByTestId('wild-card-shop-row')
    await expect(row).toBeVisible()
    await expect(row).toContainText(/0 of 2 used/i)
    await expect(row).toContainText(/usable this season/i)
    // Let the exchange's entrance animation settle before capturing
    await page.waitForTimeout(600)
    await screenshotApp(page, 'mb-exchange-wild-row')

    await page.getByTestId('wild-card-buy').click()
    await expect(page.getByTestId('wild-card-confirm')).toBeVisible()
    await screenshotApp(page, 'mb-exchange-wild-confirm')
    await page.getByTestId('wild-card-confirm').click()

    const chooseCta = page.getByTestId('wild-card-choose-cta')
    await expect(chooseCta).toBeVisible()
    await screenshotApp(page, 'mb-exchange-wild-success')
    await chooseCta.click()

    // Exchange closed, journal visible, held pointer on the rail
    await expect(page.getByTestId('wild-card-shop-row')).not.toBeVisible()
    const chip = page.getByTestId('rail-wild-chip')
    await expect(chip).toBeVisible()
    await expect(chip).toContainText('1')
    await screenshotApp(page, 'mb-journal-rail-wild-chip')
  })

  test('redemption: badge, focused-cell button, confirm with card art, set completes', async ({ page }) => {
    await openApp(page, '/albums?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MEGABONANZA_OPEN_OPTIONS)
    await seedWildState(page, { wildCards: 1 })

    // Gold Rush is seeded 8/9 — open it via its wall card
    await page
      .locator('[data-testid="journal-set-card"]')
      .filter({ hasText: /gold\s*rush/i })
      .click()
    await expect(page.getByTestId('set-detail-wild-hint')).toBeVisible()
    await expect(page.getByTestId('wild-cell-badge')).toBeVisible()
    await screenshotApp(page, 'mb-set-detail-wild-hint')

    // Focus the missing card (the only cell with the badge)
    const missingCell = page
      .locator('[data-testid="album-card-cell-click"]')
      .filter({ has: page.getByTestId('wild-cell-badge') })
    await missingCell.click()
    const useButton = page.getByTestId('wild-use-button')
    await expect(useButton).toBeVisible()
    // Let the inspect spring (scale 1.4 + dim) settle before capturing
    await page.waitForTimeout(600)
    await screenshotApp(page, 'mb-set-detail-wild-focused')

    await useButton.click()
    const confirm = page.getByTestId('wild-redeem-confirm')
    await expect(confirm).toBeVisible()
    await expect(confirm).toContainText(/turn this wild horseshoe into/i)
    await screenshotApp(page, 'mb-set-detail-wild-redeem-confirm')

    // Cancel is safe
    await page.getByTestId('wild-redeem-cancel').click()
    await expect(confirm).not.toBeVisible()
    await expect(useButton).toBeVisible()

    // Redeem for real — Gold Rush completes and the claim button appears
    await useButton.click()
    await page.getByTestId('wild-redeem-do').click()
    await expect(page.getByTestId('wild-redeem-confirm')).not.toBeVisible()
    await expect(page.getByTestId('card-set-detail-play')).toBeVisible()
    await expect(page.getByTestId('set-detail-wild-hint')).toHaveCount(0)
    await screenshotApp(page, 'mb-set-detail-wild-redeemed-complete')
  })

  test('disabled purchase states carry their reasons', async ({ page }) => {
    await openApp(page, '/albums?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MEGABONANZA_OPEN_OPTIONS)

    // Unaffordable (seeded balance is 0)
    await page.getByTestId('journal-rail-stars').click()
    const row = page.getByTestId('wild-card-shop-row')
    await expect(row).toContainText(/need 150 more/i)

    // Capped
    await seedWildState(page, { wildCardsUsedThisSeason: 2 })
    await seedStars(page, 500)
    await expect(row).toContainText(/season limit reached \(2 of 2\)/i)
    await screenshotApp(page, 'mb-exchange-wild-capped')
  })

  test('recycle mode hides all wild affordances', async ({ page }) => {
    await openApp(page, '/albums?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MEGABONANZA_OPEN_OPTIONS)
    await seedWildState(page, { wildCards: 1 })

    // Wanted Outlaws is seeded with both a duplicate (recycle footer renders)
    // and missing cards (wild affordances render) — the conflict case.
    await page
      .locator('[data-testid="journal-set-card"]')
      .filter({ hasText: /wanted\s*outlaws/i })
      .click()
    await expect(page.getByTestId('set-detail-wild-hint')).toBeVisible()

    await page.getByTestId('card-set-detail-enter-recycle').click()
    await expect(page.getByTestId('set-detail-wild-hint')).toHaveCount(0)
    await expect(page.getByTestId('wild-cell-badge')).toHaveCount(0)
  })

  test('PlayFame regression: no wild surfaces even while held', async ({ page }) => {
    await openApp(page, '/albums?m=fe&b=playfame&lp=0&rp=0&w=390&vm=fixed', PLAYFAME_OPEN_OPTIONS)
    await seedWildState(page, { wildCards: 1 })

    await page.getByTestId('albums-page-shop-open').click()
    await expect(page.getByTestId('wild-card-shop-row')).toHaveCount(0)
    await page.keyboard.press('Escape')

    await page.getByTestId('albums-page-select-set').first().click()
    await expect(page.getByTestId('set-detail-wild-hint')).toHaveCount(0)
    await expect(page.getByTestId('wild-cell-badge')).toHaveCount(0)
  })
})
