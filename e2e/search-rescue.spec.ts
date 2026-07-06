import { expect, test } from '@playwright/test'
import { openApp } from './helpers'

test.describe('Search Rescue no-results recovery', () => {
  test('lets a Spindoo player fuel and launch a no-results rescue set', async ({ page }) => {
    await openApp(page, '/search?b=spindoo&q=dragonzzzz', { brand: 'spindoo' })

    const rescue = page.getByTestId('search-rescue')
    await expect(rescue).toBeVisible()
    await expect(rescue.locator('svg')).toHaveCount(0)
    await expect(rescue).toContainText('No exact match')
    await expect(rescue).not.toContainText(/creator|play together|crew|gift|boost|odds|guarantee|statement/i)

    await page.getByTestId('search-rescue-fuel').click()
    await expect(page.getByText('Quick Purchase')).toBeVisible()
    await page.getByTestId('checkout-dialog-pay').click()
    await expect(page.getByText('Rescue fueled')).toBeVisible({ timeout: 5_000 })
    await expect(page.getByText(/statement/i)).toHaveCount(0)
    await page.getByTestId('checkout-confirm-purchase').click()
    await expect(page.getByTestId('search-rescue-fueled')).toContainText('Rescue set fueled')

    await page.getByTestId('search-rescue-play').click()
    await expect(page).toHaveURL(/\/game\/.*[?&]b=spindoo/)
  })

  test('keeps PlayFame no-results search plain', async ({ page }) => {
    await openApp(page, '/search?b=playfame&q=dragonzzzz', { brand: 'playfame' })

    await expect(page.getByTestId('search-rescue')).toHaveCount(0)
    const empty = page.getByTestId('search-page-empty')
    await expect(empty).toBeVisible()
    await expect(empty.locator('svg')).toHaveCount(0)
  })
})
