import { test, expect } from '@playwright/test'

import { openApp } from './helpers'

test.describe('Loyalty System', () => {
  test.describe('MegaBonanza access', () => {
    test('drawer widget opens the Loyalty Lounge ladder with the player position', async ({ page }) => {
      await openApp(page, '/home?b=megabonanza&lp=0&rp=0', { brand: 'megabonanza' })
      await page
        .getByTestId('town-event-announce-later')
        .click({ timeout: 5_000 })
        .catch(() => undefined)

      await page.getByTestId('mbbottom-bar-menu').click()
      await page.getByTestId('mbsidebar-loyalty-widget').click()

      // Drawer closes so the lounge opens unobstructed
      await expect(page.getByTestId('mbsidebar-loyalty-widget')).toBeHidden()
      await expect(page.getByText('Loyalty Lounge')).toBeVisible()
      // Full golden path: all 7 levels with the current one marked
      await expect(page.locator('[data-testid^="loyalty-ladder-level-"]')).toHaveCount(7)
      await expect(page.locator('[data-state="current"]')).toHaveCount(1)
    })

    test('in-game loyalty chip opens the lounge over the game', async ({ page }) => {
      await openApp(page, '/game/rp_69?b=megabonanza', { brand: 'megabonanza' })

      await page.getByTestId('mbgame-header-loyalty').click()
      await expect(page.getByText('Loyalty Lounge')).toBeVisible()
      await expect(page.locator('[data-testid^="loyalty-ladder-level-"]')).toHaveCount(7)
    })
  })

  test.describe('Lobby Display', () => {
    test('should display loyalty widget in lobby', async ({ page }) => {
      await page.goto('/')
      await page.waitForLoadState('networkidle')

      // Check the lobby loyalty widget is visible
      const loyaltyWidget = page.locator('.loyalty-widget-wrapper')
      await expect(loyaltyWidget).toBeVisible()

      // Check progress bar is visible
      const progressBar = page.locator('.loyalty-widget__progress-bar')
      await expect(progressBar).toBeVisible()
    })
  })

  test.describe('Game Page Integration', () => {
    test('should display loyalty icon in game header', async ({ page }) => {
      // Navigate to game page directly
      await page.goto('/game')
      await page.waitForLoadState('networkidle')

      // Check loyalty icon container is visible
      const loyaltyIcon = page.locator('.loyalty-in-game-icon')
      await expect(loyaltyIcon).toBeVisible()
    })

    test('should show InPlayHeaderIcon in game view', async ({ page }) => {
      // Navigate to game page
      await page.goto('/game')
      await page.waitForLoadState('networkidle')

      // Check img with Loyalty Level alt text is visible
      const loyaltyImg = page.locator('img[alt="Loyalty Level"]')
      await expect(loyaltyImg).toBeVisible()
    })
  })

  test.describe('Slot Machine XP Integration', () => {
    test('should have spin button in game', async ({ page }) => {
      await page.goto('/game')

      // The slot UI lazy-loads; under parallel suite load it can take a while
      const spinButton = page.getByTestId('slot-controls-spin')
      await expect(spinButton).toBeVisible({ timeout: 20_000 })
    })
  })
})
