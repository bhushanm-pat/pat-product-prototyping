import { chromium } from '@playwright/test'

const BASE = process.env.SEQSLIM_BASE ?? 'https://chain-offer-mock.localhost:1355'
const brands = process.env.SEQSLIM_BRANDS?.split(',') ?? ['jackpota', 'ace', 'spindoo', 'megabonanza']

const browser = await chromium.launch()
for (const brand of brands) {
  const ctx = await browser.newContext({
    ignoreHTTPSErrors: true,
    viewport: { width: 1200, height: 1100 },
    deviceScaleFactor: 2,
  })
  const page = await ctx.newPage()
  try {
    await page.goto(`${BASE}/?m=fe&b=${brand}&lp=0&rp=0`, { waitUntil: 'domcontentloaded', timeout: 30_000 })
    await page.waitForTimeout(2000)
    await page.evaluate(async () => {
      const offers = await import('/src/app/hooks/useAutoInitOffers.ts')
      if (typeof offers.reinitializePresets === 'function') offers.reinitializePresets()
    })
    // Real user path: click the home feature-icon launcher.
    const icon = page.getByTestId('feature-icon-sequentialSlim-preset-sequential-slim-quest')
    await icon.waitFor({ state: 'visible', timeout: 15_000 })
    await page.screenshot({ path: `/tmp/seqslim-${brand}-home.png` })
    await icon.click()
    const dialog = page.getByTestId('sequential-slim-dialog')
    await dialog.waitFor({ state: 'visible', timeout: 15_000 })
    await page.waitForTimeout(1100)
    await dialog.screenshot({ path: `/tmp/seqslim-${brand}.png` })
    await page.screenshot({ path: `/tmp/seqslim-${brand}-full.png` })
    // Open the info tooltip (hover opens it) and capture it for the colour sweep.
    await page.getByTestId('sequential-slim-info').hover()
    await page.getByTestId('sequential-slim-info-tooltip').waitFor({ state: 'visible', timeout: 5_000 })
    await page.waitForTimeout(300)
    await dialog.screenshot({ path: `/tmp/seqslim-${brand}-tooltip.png` })
    console.log(`OK ${brand} (launcher click)`)
  } catch (err) {
    console.log(`FAIL ${brand}: ${err.message}`)
    await page.screenshot({ path: `/tmp/seqslim-${brand}-full.png` }).catch(() => {})
  } finally {
    await ctx.close()
  }
}
await browser.close()
