import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

import { expect, test, type Page } from '@playwright/test'

import { openApp } from './helpers'

const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR ?? 'logs/screenshots/game-encore'

const TARGETS = [
  { brand: 'jackpota', gameCode: 'kg_5009' },
  { brand: 'megabonanza', gameCode: 'rp_69' },
] as const

async function openGame(page: Page, brand: (typeof TARGETS)[number]['brand'], gameCode: string) {
  await openApp(page, `/game/${gameCode}?b=${brand}`, { brand })
  await expect(page.getByTestId('slot-controls-spin')).toBeVisible({ timeout: 10_000 })
}

async function spinOnce(page: Page) {
  await page.getByTestId('slot-controls-spin').click()
  await expect(page.getByTestId('slot-controls-spin')).toHaveText('Spin', { timeout: 15_000 })
  await expect(page.getByTestId('session-momentum-dock')).toBeVisible({ timeout: 8_000 })
}

async function screenshotApp(page: Page, name: string) {
  mkdirSync(SCREENSHOT_DIR, { recursive: true })
  await page.waitForFunction(() => document.fonts?.status === 'loaded')
  await page.waitForTimeout(350)
  await page.evaluate(() => {
    document.scrollingElement?.scrollTo({ left: 0, top: 0 })
    for (const element of document.querySelectorAll('*')) {
      if (element.scrollLeft > 0) element.scrollLeft = 0
    }
  })
  await page.locator('[data-app-root]').screenshot({ path: join(SCREENSHOT_DIR, `${name}.png`) })
}

test.describe('Game Encore', () => {
  for (const target of TARGETS) {
    test(`${target.brand} repeat spins unlock a no-plan Encore choice`, async ({ page }) => {
      await openGame(page, target.brand, target.gameCode)

      await spinOnce(page)
      await expect(page.getByTestId('session-momentum-dock')).toContainText('Encore · 1/3')
      await expect(page.getByTestId('session-momentum-dock')).toContainText('Build an encore')
      await expect(page.getByTestId('session-momentum-dock')).not.toContainText(/reward|prize|odds|boost|guarantee/i)
      await screenshotApp(page, `${target.brand}-encore-building`)

      await page.getByTestId('session-momentum-dismiss').click()
      await expect(page.getByTestId('session-momentum-dock')).toHaveCount(0)

      await spinOnce(page)
      await expect(page.getByTestId('session-momentum-dock')).toContainText('Encore · 2/3')
      await page.getByTestId('session-momentum-dismiss').click()

      await spinOnce(page)
      const readyDock = page.getByTestId('session-momentum-dock')
      await expect(readyDock).toContainText('Encore · 3/3')
      await expect(readyDock).toContainText('Encore ready')
      await expect(readyDock).toContainText('Keep spinning')
      await expect(page.getByTestId('session-momentum-fuel')).toHaveCount(0)
      await screenshotApp(page, `${target.brand}-encore-ready`)

      await page.getByTestId('session-momentum-keep-spinning').click()
      await expect(page.getByTestId('session-momentum-dock')).toHaveCount(0)

      await spinOnce(page)
      await page.getByTestId('session-momentum-next').click()
      await expect(page).toHaveURL(/\/game\//)
      await expect(page).toHaveURL(new RegExp(`[?&]b=${target.brand}`))
      await expect(page).not.toHaveURL(new RegExp(`/game/${target.gameCode}(?:[?]|$)`))
    })
  }
})
