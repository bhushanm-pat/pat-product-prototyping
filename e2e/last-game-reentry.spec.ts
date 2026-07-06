import { expect, test } from '@playwright/test'
import { openApp, waitForApp } from './helpers'

test.describe('Last Game Re-entry lobby card', () => {
  test('lets a Spindoo player return from gameplay, fuel the return, and resume', async ({ page }) => {
    await openApp(page, '/game/oa_power_sun?b=spindoo', { brand: 'spindoo' })

    await page.getByTestId('slot-controls-spin').click()
    await expect(page.getByTestId('slot-controls-spin')).toHaveText('Spin', { timeout: 10_000 })

    await page.getByTestId('spindoo-game-header-home-link').click()
    await expect(page).toHaveURL(/\/home/)

    const card = page.getByTestId('last-game-reentry-card')
    await expect(card).toBeVisible({ timeout: 10_000 })
    await expect(card).toContainText('Back to game')
    await expect(card).toContainText('Power Sun')
    await expect(card).toContainText(/Last setup/i)
    await expect(card).toContainText(/90 SC total/i)
    await expect(card).not.toContainText(
      /creator|play together|crew|gift|friend|follow|profile|live|quest|mission|task|milestone|claim|progress|run|spins ready/i,
    )

    await page.getByTestId('last-game-reentry-fuel').click()
    await expect(page.getByText('Quick Purchase')).toBeVisible()
    await page.getByTestId('checkout-dialog-pay').click()
    await expect(page.getByRole('heading', { name: 'Top-up ready' })).toBeVisible({ timeout: 5_000 })
    await expect(page.getByRole('dialog')).not.toContainText(/statement|receipt|terms|rules|void|you purchased/i)
    await page.getByTestId('checkout-confirm-purchase').click()
    await expect(page.getByTestId('last-game-reentry-fueled')).toContainText('Top-up ready')

    await page.getByTestId('last-game-reentry-resume').click()
    await expect(page).toHaveURL(/\/game\/oa_power_sun/)
    await expect(page).toHaveURL(/[?&]b=spindoo/)
    await expect(page.getByTestId('slot-controls-spin')).toBeVisible({ timeout: 10_000 })
  })

  test('does not expose Last Game Re-entry on PlayFame', async ({ page }) => {
    await openApp(page, '/game/oa_coin_up_hot_fire?b=playfame', { brand: 'playfame' })
    await expect(page.getByTestId('slot-controls-spin')).toBeVisible()

    await page.goto('/home?b=playfame', { waitUntil: 'domcontentloaded' })
    await waitForApp(page, 'playfame')
    await expect(page.getByTestId('last-game-reentry-card')).toHaveCount(0)
  })
})
