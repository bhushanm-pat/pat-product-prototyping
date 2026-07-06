import { expect, test, type Page } from '@playwright/test'
import { openApp, waitForApp } from './helpers'

const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR ?? 'screenshots/series-frames'

async function seedCosmetics(
  page: Page,
  facts: Record<string, { bankedResult: boolean; bestRank: number | null }>,
  equipped: string | null,
) {
  await page.addInitScript(
    ({ payload }) => {
      if (window.localStorage.getItem('__sf-e2e-seeded') !== null) return
      window.localStorage.setItem('__sf-e2e-seeded', '1')
      window.localStorage.setItem('cosmetics-state', payload)
    },
    { payload: JSON.stringify({ state: { facts, equippedFrame: equipped }, version: 1 }) },
  )
}

async function openSeriesDialog(page: Page, brand: string) {
  await openApp(page, `/home?b=${brand}`, { brand })
  await page.getByTestId('style-series-rail-join').click()
  const dialog = page.getByTestId('style-series-dialog')
  await expect(dialog).toBeVisible({ timeout: 20_000 })
  const backdrop = dialog.locator('xpath=ancestor::*[@data-testid="modal-backdrop-click"]').first()
  await expect(backdrop).toHaveCSS('opacity', '1', { timeout: 5_000 })
}

test.describe('Series Frames', () => {
  test('locked picker discloses honest rules; nothing is buyable', async ({ page }) => {
    await openSeriesDialog(page, 'jackpota')

    await page.getByTestId('style-series-identity').click()
    const picker = page.getByTestId('series-frame-picker')
    await expect(picker).toBeVisible()
    await expect(picker.getByTestId('series-frame-option-finisher')).toBeDisabled()
    await expect(picker.getByTestId('series-frame-option-champion')).toBeDisabled()
    await expect(picker).toContainText('Bank a stage result in any series week.')
    await expect(picker).toContainText('Win a series week.')
    await expect(picker).not.toContainText(/buy|price|coins|\$/i)
    await page.screenshot({ path: `${SCREENSHOT_DIR}/picker-locked-jackpota.png` })

    // Tap-target floor: identity ≥44px hit area; primary buttons ≥40px (brand chrome height).
    const identity = await page.getByTestId('style-series-identity').boundingBox()
    expect(identity ? Math.min(identity.width, identity.height) : 0).toBeGreaterThanOrEqual(44)
    const stageBtn = await page.getByTestId('style-series-open-stage').boundingBox()
    expect(stageBtn ? stageBtn.height : 0).toBeGreaterThanOrEqual(40)
  })

  test('seeded champion facts equip and ring the board row, persisting reload', async ({ page }) => {
    await seedCosmetics(page, { ace: { bankedResult: true, bestRank: 1 } }, null)
    await openSeriesDialog(page, 'jackpota')

    // Account-wide: an ace championship unlocks frames on jackpota too.
    await page.getByTestId('style-series-identity').click()
    const champion = page.getByTestId('series-frame-option-champion')
    await expect(champion).toBeEnabled()
    await champion.click()
    await expect(page.getByTestId('style-series-identity').getByTestId('series-framed-avatar')).toHaveAttribute(
      'data-frame',
      'champion',
    )
    await page.screenshot({ path: `${SCREENSHOT_DIR}/picker-equipped-jackpota.png` })

    // Board "You" row carries the ring among seeded bot faces.
    await page.getByTestId('style-series-identity').click() // collapse picker
    await page.getByTestId('style-series-open-stage').click()
    const youRow = page.locator('.style-series-dialog__board-row--you')
    await expect(youRow.getByTestId('series-framed-avatar')).toHaveAttribute('data-frame', 'champion')
    await page.screenshot({ path: `${SCREENSHOT_DIR}/board-framed-jackpota.png` })

    // Equip persists.
    await page.reload({ waitUntil: 'domcontentloaded' })
    await waitForApp(page, 'jackpota')
    await page.getByTestId('style-series-rail-standings').click()
    await expect(page.getByTestId('style-series-identity').getByTestId('series-framed-avatar')).toHaveAttribute(
      'data-frame',
      'champion',
    )
  })

  test('welcome-back greeting shows the equipped ring', async ({ page }) => {
    const DAY_MS = 86_400_000
    const now = Date.now()
    await seedCosmetics(page, { ace: { bankedResult: true, bestRank: 1 } }, 'champion')
    await page.addInitScript(
      ({ wb }) => {
        if (window.localStorage.getItem('__sfwb-e2e-seeded') !== null) return
        window.localStorage.setItem('__sfwb-e2e-seeded', '1')
        window.localStorage.setItem('welcome-back-state', wb)
      },
      {
        wb: JSON.stringify({
          state: { brands: { ace: { lastSeenAt: now - 5 * DAY_MS, episode: null } } },
          version: 1,
        }),
      },
    )
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/home?b=ace', { waitUntil: 'domcontentloaded' })

    const brief = page.getByTestId('welcome-back-brief')
    await expect(brief).toBeVisible({ timeout: 20_000 })
    await expect(brief.getByTestId('series-framed-avatar')).toHaveAttribute('data-frame', 'champion')
    await brief.screenshot({ path: `${SCREENSHOT_DIR}/welcome-back-framed-ace.png` })
  })
})
