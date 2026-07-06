import { expect, test } from '@playwright/test'
import { openApp } from './helpers'

test.describe('Session Momentum after-spin flow', () => {
  test('lets a Spindoo player spin, fuel, and jump to the next game', async ({ page }) => {
    await openApp(page, '/game/oa_power_sun?b=spindoo', { brand: 'spindoo' })

    await expect(page.getByTestId('session-momentum-dock')).toHaveCount(0)

    await page.getByTestId('slot-controls-spin').click()
    const dock = page.getByTestId('session-momentum-dock')
    await expect(dock).toBeVisible({ timeout: 8_000 })
    const dockBox = await dock.boundingBox()
    const viewport = page.viewportSize()
    expect(dockBox).not.toBeNull()
    expect(viewport).not.toBeNull()
    expect(dockBox!.y).toBeLessThan(viewport!.height - 80)
    expect(dockBox!.y + dockBox!.height).toBeLessThanOrEqual(viewport!.height)
    await expect(dock).toContainText('Session Momentum')
    await expect(dock).toContainText('Try next')
    await expect(dock).not.toContainText(/creator|play together|crew|gift|boost|odds|guarantee/i)

    await page.getByTestId('session-momentum-fuel').click()
    await expect(page.getByText('Quick Purchase')).toBeVisible()
    await page.getByTestId('checkout-dialog-pay').click()
    await expect(page.getByRole('heading', { name: 'Session fueled' })).toBeVisible({ timeout: 5_000 })
    await expect(page.getByText(/statement/i)).toHaveCount(0)
    await page.getByTestId('checkout-confirm-purchase').click()
    await expect(page.getByTestId('session-momentum-fueled')).toContainText('Session fueled')

    await page.getByTestId('session-momentum-next').click()
    await expect(page).toHaveURL(/\/game\//)
    await expect(page).toHaveURL(/[?&]b=spindoo/)
    await expect(page).not.toHaveURL(/oa_power_sun/)
    await expect(page.getByTestId('session-momentum-dock')).toHaveCount(0)
  })

  test('does not expose Session Momentum on PlayFame', async ({ page }) => {
    await openApp(page, '/game/oa_coin_up_hot_fire?b=playfame', { brand: 'playfame' })

    await page.getByTestId('slot-controls-spin').click()
    await expect(page.getByTestId('slot-controls-spin')).toHaveText('Spin', { timeout: 10_000 })
    await expect(page.getByTestId('session-momentum-dock')).toHaveCount(0)
  })
})
