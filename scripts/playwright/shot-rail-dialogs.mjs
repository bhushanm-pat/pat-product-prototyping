import { chromium } from 'playwright'
const b = await chromium.launch({ headless: true })
const ctx = await b.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1280, height: 980 } })
const p = await ctx.newPage()
await p.goto('https://chain-offer-mock.localhost:1355/?m=fe&b=megabonanza&w=414&vm=mobile&t=l&lp=0&rp=0', { waitUntil: 'load' })
await p.waitForTimeout(3000)
const later = p.getByTestId('town-event-announce-later')
if (await later.isVisible().catch(() => false)) await later.click()

const lotto = p.locator('[data-testid*="lottery"], [data-testid*="lotto"]').first()
if (await lotto.isVisible().catch(() => false)) {
  await lotto.click()
  await p.waitForTimeout(1500)
  await p.locator('.app-viewport').screenshot({ path: 'logs/prototype-20260610_152200/audit/sweep/dialog-lottery.png' })
  console.log('lottery')
  await p.keyboard.press('Escape')
  await p.waitForTimeout(600)
}
const wheel = p.locator('[data-testid*="random-reward"], [data-testid*="wheel"], [data-testid*="feature-icon-random"]').first()
if (await wheel.isVisible().catch(() => false)) {
  await wheel.click()
  await p.waitForTimeout(1500)
  await p.locator('.app-viewport').screenshot({ path: 'logs/prototype-20260610_152200/audit/sweep/dialog-wheel.png' })
  console.log('wheel')
}
await b.close()
