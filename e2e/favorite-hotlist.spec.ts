import { expect, test } from '@playwright/test'
import { openApp } from './helpers'

const BRAND_GAME_CASES = [
  { brandId: 'spindoo', gameCode: 'oa_power_sun', favoriteTestId: 'spindoo-game-header-favorite' },
  { brandId: 'ace', gameCode: 'kg_5006', favoriteTestId: 'ace-game-header-favorite' },
  { brandId: 'jackpota', gameCode: 'enjoygaming_fire_express_2', favoriteTestId: 'jackpota-game-header-favorite' },
  { brandId: 'megabonanza', gameCode: 'rp_69', favoriteTestId: 'mbgame-header-toggle-favorite' },
] as const

test.describe('Favorite Hotlist non-PlayFame return flow', () => {
  for (const { brandId, gameCode, favoriteTestId } of BRAND_GAME_CASES) {
    test(`supports in-game favorite capture on ${brandId}`, async ({ page }) => {
      await openApp(page, `/game/${gameCode}?b=${brandId}`, { brand: brandId })

      const favoriteButton = page.getByTestId(favoriteTestId)

      await expect(favoriteButton).toBeVisible()
      await expect(favoriteButton).toHaveAttribute('aria-label', 'Add to favorites')

      await favoriteButton.click()

      await expect(favoriteButton).toHaveAttribute('aria-label', 'Remove from favorites')
    })
  }

  test('turns a saved Spindoo game into lobby, play, category, and fuel paths', async ({ page }) => {
    await openApp(page, '/game/oa_power_sun?b=spindoo', { brand: 'spindoo' })

    await page.getByTestId('spindoo-game-header-favorite').click()
    await expect(page.getByTestId('spindoo-game-header-favorite')).toHaveAttribute(
      'aria-label',
      'Remove from favorites',
    )

    await page.goto('/home?b=spindoo', { waitUntil: 'domcontentloaded' })

    const hotlist = page.getByTestId('favorite-hotlist')
    await expect(hotlist).toBeVisible()
    await expect(hotlist).toContainText('Power Sun')
    await expect(hotlist).not.toContainText(/creator|play together|crew|gift/i)

    await page.getByTestId('favorite-hotlist-view-all').click()
    await expect(page).toHaveURL(/\/games\/slots\/favorites/)
    await expect(page).toHaveURL(/[?&]b=spindoo/)
    await expect(page.getByAltText('Power Sun', { exact: true })).toBeVisible()

    await page.goto('/home?b=spindoo', { waitUntil: 'domcontentloaded' })
    await page.getByTestId('favorite-hotlist-fuel').click()
    await expect(page).toHaveURL(/\/gold-coins/)
    await expect(page).toHaveURL(/[?&]b=spindoo/)

    await page.goto('/home?b=spindoo', { waitUntil: 'domcontentloaded' })
    await page.getByTestId('favorite-hotlist-play').click()
    await expect(page).toHaveURL(/\/game\/oa_power_sun/)
    await expect(page).toHaveURL(/[?&]b=spindoo/)
  })

  test('does not expose Favorite Hotlist on PlayFame', async ({ page }) => {
    await openApp(page, '/home?b=playfame', { brand: 'playfame' })

    await expect(page.getByTestId('favorite-hotlist')).toHaveCount(0)
  })
})
