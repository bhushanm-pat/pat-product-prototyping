import { chromium } from 'playwright'
const [path, name, scroll] = process.argv.slice(2)
const b = await chromium.launch({ headless: true })
const ctx = await b.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1280, height: 980 } })
const p = await ctx.newPage()
await p.goto(`https://chain-offer-mock.localhost:1355${path}${path.includes('?') ? '&' : '?'}m=fe&b=megabonanza&w=414&vm=mobile&t=l&lp=0&rp=0`, { waitUntil: 'load' })
await p.waitForTimeout(2800)
const later = p.getByTestId('town-event-announce-later')
if (await later.isVisible().catch(() => false)) await later.click()
if (scroll) {
  await p.evaluate((px) => {
    const sc = document.querySelector('[data-testid="app-scroll-container"]')
    if (sc) sc.scrollTop += Number(px)
  }, scroll)
  await p.waitForTimeout(700)
}
await p.locator('.app-viewport').screenshot({ path: `logs/prototype-20260610_152200/audit/sweep/${name}.png` })
console.log(name)
await b.close()
