import { chromium } from 'playwright'

const BASE = 'https://chain-offer-mock.localhost:1355'
const URL = `${BASE}/shop?m=fe&b=megabonanza&w=390&vm=mobile&t=l&lp=0&rp=0`
const OUT = process.env.OUT_DIR ?? 'screenshots/ui-overhaul-20260611_051452'
const TAG = process.env.TAG ?? 'baseline'

async function run() {
  const b = await chromium.launch({ headless: true })
  const ctx = await b.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1280, height: 980 } })
  const p = await ctx.newPage()
  const consoleErrors = []
  p.on('console', (msg) => {
    if (msg.type() === 'error' || msg.type() === 'warning') consoleErrors.push(`${msg.type()}: ${msg.text()}`)
  })
  await p.goto(URL, { waitUntil: 'load' })
  await p.waitForTimeout(4000)

  const phone = p.locator('.app-viewport')
  await phone.screenshot({ path: `${OUT}/shop-${TAG}-1-top.png` })

  // Scroll to the package grid
  await p.evaluate(() => {
    const sc = document.querySelector('[data-testid="app-scroll-container"]')
    const grid = document.querySelector('.mbsf__grid')
    if (sc && grid) sc.scrollTop = grid.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - 70
  })
  await p.waitForTimeout(900)
  await phone.screenshot({ path: `${OUT}/shop-${TAG}-2-grid.png` })

  // Scroll to bundles
  await p.evaluate(() => {
    const sc = document.querySelector('[data-testid="app-scroll-container"]')
    const bundles = document.querySelector('.sn-bundles')
    if (sc && bundles) sc.scrollTop = bundles.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - 40
  })
  await p.waitForTimeout(900)
  await phone.screenshot({ path: `${OUT}/shop-${TAG}-3-bundles.png` })

  // Scroll further through bundles + footer
  await p.evaluate(() => {
    const sc = document.querySelector('[data-testid="app-scroll-container"]')
    if (sc) sc.scrollTop += 800
  })
  await p.waitForTimeout(900)
  await phone.screenshot({ path: `${OUT}/shop-${TAG}-4-bundles2.png` })

  await p.evaluate(() => {
    const sc = document.querySelector('[data-testid="app-scroll-container"]')
    if (sc) sc.scrollTop = sc.scrollHeight
  })
  await p.waitForTimeout(900)
  await phone.screenshot({ path: `${OUT}/shop-${TAG}-5-footer.png` })

  // Open checkout from the first package card
  await p.evaluate(() => {
    const sc = document.querySelector('[data-testid="app-scroll-container"]')
    if (sc) sc.scrollTop = 0
  })
  await p.waitForTimeout(600)
  const firstBuy = p.getByTestId('mb-package-card-buy').first()
  if (await firstBuy.isVisible().catch(() => false)) {
    await firstBuy.click()
    await p.waitForTimeout(1200)
    await p.screenshot({ path: `${OUT}/shop-${TAG}-6-checkout.png`, fullPage: false })
  }

  console.log('console issues:', consoleErrors.length === 0 ? 'none' : consoleErrors.join('\n'))
  await b.close()
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
