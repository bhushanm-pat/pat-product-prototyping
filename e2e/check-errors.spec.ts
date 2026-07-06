import { test, expect } from '@playwright/test'
import { waitForApp } from './helpers'

test.describe('Application health', () => {
  test('lobby loads without console errors or page crashes', async ({ page }) => {
    const errors: string[] = []

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(msg.text())
      }
    })

    page.on('pageerror', (error) => {
      errors.push(`PAGE ERROR: ${error.message}`)
    })

    await page.goto('/')
    await waitForApp(page)

    expect(errors).toEqual([])
  })
})
