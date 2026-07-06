import { chromium } from 'playwright'

const BASE = 'https://chain-offer-mock.localhost:1355'
const URL = `${BASE}/shop?m=fe&b=megabonanza&w=390&vm=mobile&t=l&lp=0&rp=0`
const OUT = process.env.OUT_DIR ?? 'screenshots/ui-overhaul-20260611_051452'

async function run() {
  const b = await chromium.launch({ headless: true })
  const ctx = await b.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1280, height: 980 } })
  const p = await ctx.newPage()
  const issues = []
  p.on('console', (msg) => {
    if (msg.type() === 'error' || msg.type() === 'warning') issues.push(`${msg.type()}: ${msg.text()}`)
  })
  await p.goto(URL, { waitUntil: 'load' })
  await p.waitForTimeout(3500)

  // Buy the Frontier Chest bundle
  const bundle = p.getByTestId('bundle-card-buy').filter({ hasText: 'Frontier Chest Bundle' })
  await bundle.scrollIntoViewIfNeeded()
  await bundle.getByTestId('bundle-card').click()
  await p.waitForTimeout(900)
  await p.getByTestId('checkout-dialog-pay').click()
  await p.getByTestId('checkout-confirm-purchase').click({ timeout: 12_000 })
  await p.waitForTimeout(1800)

  const phone = p.locator('.app-viewport')
  await phone.screenshot({ path: `${OUT}/shop-f5-1-success-receipt.png` })

  await p.getByTestId('purchase-success-complete').click()
  await p.waitForTimeout(900)
  await phone.screenshot({ path: `${OUT}/shop-f5-2-chest-pool.png` })
  await p.getByTestId('mb-chest-open').click()
  await p.waitForTimeout(2200)
  await phone.screenshot({ path: `${OUT}/shop-f5-3-chest-won.png` })

  // Returning-user shop state (purchaseCount > 0 → daily deal featured card).
  // Stores are not persisted, so navigate back in-app instead of reloading.
  const chestContinue = p.getByTestId('mb-chest-continue')
  if (await chestContinue.isVisible().catch(() => false)) {
    await chestContinue.click()
    await p.waitForTimeout(1500)
  }
  const packCard = p.getByTestId('card-pack-reveal-card').first()
  if (await packCard.isVisible().catch(() => false)) {
    await packCard.click()
    await p.getByTestId('card-pack-reveal-reveal-all').click({ timeout: 8000 })
    await p.getByTestId('card-pack-reveal-close').click({ timeout: 10_000 })
    await p.waitForTimeout(1800)
  }
  await p.locator('.app-viewport').getByText('Get Coins', { exact: true }).last().click()
  await p.waitForTimeout(1800)
  await p.evaluate(() => {
    const sc = document.querySelector('[data-testid="app-scroll-container"]')
    if (sc) sc.scrollTop = 0
  })
  await p.waitForTimeout(500)
  await phone.screenshot({ path: `${OUT}/shop-f5-4-returning-top.png` })

  console.log('console issues:', issues.length === 0 ? 'none' : issues.join('\n'))
  await b.close()
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
