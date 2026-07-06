import { test, expect } from '@playwright/test'
import { waitForApp } from './helpers'

test.describe('Lobby Integration and Features', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await waitForApp(page)
  })

  test('should display Lobby Layout elements', async ({ page }) => {
    // Feature swimlane section
    await expect(page.getByTestId('feature-swimlane-section')).toBeVisible()

    // Feature icons container
    await expect(page.getByTestId('feature-icons-container')).toBeVisible()

    // Bottom navigation
    await expect(page.getByTestId('bottom-navigation')).toBeVisible()
  })

  test('should open sidebar via burger menu', async ({ page }) => {
    await page.getByTestId('bottom-nav-burger').click()
    await expect(page.getByTestId('sidebar-drawer-dialog')).toBeVisible()
  })
})
