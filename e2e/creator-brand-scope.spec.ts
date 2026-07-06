import { expect, test } from '@playwright/test'
import { openApp, waitForApp } from './helpers'

const NON_PLAYFAME_BRANDS = ['spindoo', 'ace', 'jackpota', 'megabonanza'] as const

test.describe('Creator and Play Together brand scope', () => {
  for (const brandId of NON_PLAYFAME_BRANDS) {
    test(`does not expose creator or Play Together surfaces on ${brandId}`, async ({ page }) => {
      await openApp(page, `/home?b=${brandId}&cm=1&cs=1&v=500`, { brand: brandId })
      const app = page.locator(`[data-app-root][data-brand="${brandId}"]`)

      await expect(page.getByTestId('creator-bar-open-play-together-assistant')).toHaveCount(0)
      await expect(app).not.toContainText(/Play Together|Creator Mode|My Creator Profile/i)

      await page.goto(`/new-profile?b=${brandId}`, { waitUntil: 'domcontentloaded' })
      await waitForApp(page, brandId)
      await expect(page.getByTestId('profile-creators-row')).toHaveCount(0)
      await expect(page.locator(`[data-app-root][data-brand="${brandId}"]`)).not.toContainText(
        /Creators Followed|Play Together/i,
      )

      await page.goto(`/creator/staceyslots/live?b=${brandId}`, { waitUntil: 'domcontentloaded' })
      await waitForApp(page, brandId)
      await expect(page).toHaveURL(/\/$/)
      await expect(page.locator(`[data-app-root][data-brand="${brandId}"]`)).not.toContainText(
        /Play Together|Creator Mode|Live Streams/i,
      )
    })
  }

  test('keeps creator surfaces available on PlayFame', async ({ page }) => {
    await openApp(page, '/home?b=playfame&cm=1&cs=1&v=500', { brand: 'playfame' })

    await expect(page.getByTestId('creator-bar-open-play-together-assistant')).toBeVisible()

    await page.goto('/new-profile?b=playfame', { waitUntil: 'domcontentloaded' })
    await waitForApp(page, 'playfame')
    await expect(page.getByTestId('profile-creators-row')).toBeVisible()
  })
})
