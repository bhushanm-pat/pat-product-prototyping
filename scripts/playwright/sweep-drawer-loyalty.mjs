import { chromium } from 'playwright'
const W = process.env.W ?? '390'
const OUT = 'logs/prototype-20260610_152200/audit/sweep'
const b = await chromium.launch({ headless: true })
const ctx = await b.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1280, height: 980 } })
const p = await ctx.newPage()
await p.goto(`https://chain-offer-mock.localhost:1355/?m=fe&b=megabonanza&w=${W}&vm=mobile&t=l&lp=0&rp=0`, { waitUntil: 'load' })
await p.waitForTimeout(3000)
const later = p.getByTestId('town-event-announce-later')
if (await later.isVisible().catch(() => false)) await later.click()

await p.getByTestId('mbbottom-bar-menu').click()
await p.waitForTimeout(900)
await p.locator('.app-viewport').screenshot({ path: `${OUT}/drawer-${W}-top.png` })

// Scroll drawer to bottom
await p.evaluate(() => {
  const d = document.querySelector('.sidebar-drawer .mb-drawer__content') ?? document.querySelector('.sidebar-drawer')
  if (d) d.scrollTop = d.scrollHeight
})
await p.waitForTimeout(700)
await p.locator('.app-viewport').screenshot({ path: `${OUT}/drawer-${W}-bottom.png` })

// Open loyalty lounge from the drawer widget
await p.evaluate(() => {
  const d = document.querySelector('.sidebar-drawer .mb-drawer__content') ?? document.querySelector('.sidebar-drawer')
  if (d) d.scrollTop = 0
})
await p.waitForTimeout(400)
const widget = p.locator('.sidebar-drawer [class*="loyalty"]').first()
if (await widget.isVisible().catch(() => false)) {
  await widget.click()
  await p.waitForTimeout(1400)
  await p.locator('.app-viewport').screenshot({ path: `${OUT}/loyalty-${W}-top.png` })
  // scroll inside the lounge dialog if scrollable
  await p.evaluate(() => {
    const m = [...document.querySelectorAll('[data-testid="modal-backdrop-click"]')].at(-1)
    if (m) m.scrollTop += 600
  })
  await p.waitForTimeout(600)
  await p.locator('.app-viewport').screenshot({ path: `${OUT}/loyalty-${W}-mid.png` })
}
console.log('done', W)
await b.close()
