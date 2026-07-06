import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

import { expect, test, type Page } from '@playwright/test'

import { openApp } from './helpers'

const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR ?? 'logs/screenshots/low-funds-keep-playing'

const TARGETS = [
  { brand: 'jackpota', gameCode: 'kg_5009' },
  { brand: 'megabonanza', gameCode: 'rp_69' },
] as const

async function openGameWithLowFunds(page: Page, brand: (typeof TARGETS)[number]['brand'], gameCode: string) {
  await openApp(page, `/game/${gameCode}?b=${brand}`, { brand })
  await expect(page.getByTestId('slot-controls-spin')).toBeVisible({ timeout: 10_000 })

  await page.evaluate(async () => {
    const wallet = (await import('/src/app/stores/core/useWalletStore.ts')) as {
      useWalletStore: { getState: () => { setSC: (amount: number) => void } }
    }
    wallet.useWalletStore.getState().setSC(0)
  })
}

async function screenshotApp(page: Page, name: string) {
  mkdirSync(SCREENSHOT_DIR, { recursive: true })
  await page.waitForFunction(() => document.fonts?.status === 'loaded')
  await page.locator('[data-app-root]').screenshot({ path: join(SCREENSHOT_DIR, `${name}.png`) })
}

test.describe('Low funds keep playing', () => {
  for (const target of TARGETS) {
    test(`${target.brand} returns to the same game after modal package buy`, async ({ page }) => {
      await openGameWithLowFunds(page, target.brand, target.gameCode)

      const modal = page.locator('.low-funds-modal')
      await expect(modal).toBeVisible({ timeout: 6_000 })
      await expect(modal).toContainText(/running low/i)
      if (target.brand === 'jackpota') {
        await expect(modal).not.toContainText('MEGA 1ST PURCHASE OFFER')
      }
      await screenshotApp(page, `${target.brand}-low-funds-offer`)

      await page.getByTestId('low-on-funds-dialog-buy').first().click()
      await expect(page.getByTestId('low-on-funds-dialog-continue-state')).toBeVisible({ timeout: 6_000 })
      await expect(modal).toContainText('Coins added')
      await expect(modal).toContainText('Gold Coins added')
      await expect(modal).toContainText('Free SC granted as a promotional bonus')
      await expect(page.getByTestId('low-on-funds-dialog-buy')).toHaveCount(0)
      await screenshotApp(page, `${target.brand}-low-funds-continue`)

      await page.getByTestId('low-on-funds-dialog-keep-playing').click()
      await expect(modal).toHaveCount(0)
      await expect(page).toHaveURL(new RegExp(`/game/${target.gameCode}`))
      await expect(page).toHaveURL(new RegExp(`[?&]b=${target.brand}`))
      await expect(page.getByTestId('slot-controls-spin')).toBeVisible()
    })
  }
})
