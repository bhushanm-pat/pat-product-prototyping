import { expect, test, type Page } from '@playwright/test'

const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR ?? 'screenshots/brand-parity'
const DAY_MS = 86_400_000

/**
 * Brand-parity captures: prototype surfaces rendered with each target
 * brand's own tokens (welcome-back brief + frames picker on ace/spindoo —
 * jackpota/megabonanza are covered by the feature specs).
 */
async function seedOnce(page: Page, key: string, entries: Array<[string, unknown]>) {
  await page.addInitScript(
    ({ payload, marker }) => {
      if (window.localStorage.getItem(marker) !== null) return
      window.localStorage.setItem(marker, '1')
      for (const [k, v] of payload as Array<[string, unknown]>) {
        window.localStorage.setItem(k, JSON.stringify(v))
      }
    },
    { payload: entries, marker: `__bp-${key}` },
  )
}

for (const brand of ['ace', 'spindoo'] as const) {
  test(`welcome-back brief renders brand-correct on ${brand}`, async ({ page }) => {
    const now = Date.now()
    await seedOnce(page, `wb-${brand}`, [
      [
        'welcome-back-state',
        { state: { brands: { [brand]: { lastSeenAt: now - 5 * DAY_MS, episode: null } } }, version: 1 },
      ],
      [
        'cosmetics-state',
        { state: { facts: { [brand]: { bankedResult: true, bestRank: 1 } }, equippedFrame: 'champion' }, version: 1 },
      ],
    ])
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(`/home?b=${brand}`, { waitUntil: 'domcontentloaded' })
    const brief = page.getByTestId('welcome-back-brief')
    await expect(brief).toBeVisible({ timeout: 20_000 })
    await expect(brief.getByTestId('series-framed-avatar')).toHaveAttribute('data-frame', 'champion')
    await brief.screenshot({ path: `${SCREENSHOT_DIR}/welcome-back-${brand}.png` })

    await page.getByTestId('welcome-back-dismiss').click()
    await page.getByTestId('style-series-rail-join').click()
    await page.getByTestId('style-series-identity').click()
    await expect(page.getByTestId('series-frame-picker')).toBeVisible()
    await page.screenshot({ path: `${SCREENSHOT_DIR}/frames-picker-${brand}.png` })
  })
}
