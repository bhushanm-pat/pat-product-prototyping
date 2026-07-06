/**
 * Wheel of Fortune E2E Tests
 *
 * Opens the wheel via URL param and verifies it renders.
 * Canvas-based spin interaction is tested in unit tests, not e2e,
 * since coordinate clicking on canvas is inherently fragile.
 */

import { test, expect } from '@playwright/test'

test.describe('Wheel of Fortune', () => {
  test('should open wheel dialog via URL param', async ({ page }) => {
    await page.goto('/?m=fe&lp=0&rp=0&d=wheel')
    const dialog = page.getByTestId('wheel-of-fortune-dialog')
    await expect(dialog).toBeVisible({ timeout: 10_000 })

    const canvas = dialog.locator('canvas')
    await expect(canvas).toBeVisible({ timeout: 10_000 })
  })
})
