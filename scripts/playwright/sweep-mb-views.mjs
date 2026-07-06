import { chromium } from 'playwright'

const BASE = 'https://chain-offer-mock.localhost:1355'
const Q = 'm=fe&b=megabonanza&w=390&vm=mobile&t=l&lp=0&rp=0'
const OUT = 'logs/prototype-20260610_152200/audit/sweep'

const b = await chromium.launch({ headless: true })
const ctx = await b.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1280, height: 980 } })
const p = await ctx.newPage()

async function dismiss() {
  const later = p.getByTestId('town-event-announce-later')
  if (await later.isVisible().catch(() => false)) await later.click()
  const close = p.getByTestId('modal-close-modal')
  if (await close.isVisible().catch(() => false)) await close.click().catch(() => {})
}

async function shot(name) {
  await p.locator('.app-viewport').screenshot({ path: `${OUT}/${name}.png` })
  console.log(name)
}

async function go(path, name, scrolls = 0) {
  await p.goto(`${BASE}${path}${path.includes('?') ? '&' : '?'}${Q}`, { waitUntil: 'load' })
  await p.waitForTimeout(2800)
  await dismiss()
  await p.waitForTimeout(400)
  await shot(`${name}-0`)
  for (let i = 1; i <= scrolls; i++) {
    await p.evaluate(() => {
      const sc = document.querySelector('[data-testid="app-scroll-container"]')
      if (sc) sc.scrollTop += 640
    })
    await p.waitForTimeout(700)
    await shot(`${name}-${String(i)}`)
  }
}

await go('/', 'lobby', 5)
await go('/game/rp_69', 'game', 1)
await go('/promotions', 'promotions', 3)
await go('/shop', 'shop', 3)
await go('/albums', 'journal', 2)
await go('/redeem', 'redeem', 1)
await go('/profile', 'profile', 2)
await go('/search', 'search', 1)
await go('/transactions', 'transactions', 1)
await b.close()
