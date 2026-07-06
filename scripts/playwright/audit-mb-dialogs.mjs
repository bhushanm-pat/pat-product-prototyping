import { chromium } from 'playwright'

const BASE = 'https://chain-offer-mock.localhost:1355'
const Q = 'm=fe&b=megabonanza&w=414&vm=mobile&t=l&lp=0&rp=0'
const OUT = 'logs/prototype-20260610_152200/audit'

const b = await chromium.launch({ headless: true })
const ctx = await b.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1280, height: 980 } })
const p = await ctx.newPage()
const errors = []
p.on('pageerror', (e) => errors.push(`pageerror: ${e.message.slice(0, 160)}`))
p.on('console', (m) => {
  if (m.type() === 'error') errors.push(`console: ${m.text().slice(0, 160)}`)
})

async function dismissAnnounce() {
  const later = p.getByTestId('town-event-announce-later')
  if (await later.isVisible().catch(() => false)) await later.click()
}

async function measure(name) {
  const geo = await p.evaluate(() => {
    const backdrops = [...document.querySelectorAll('[data-testid="modal-backdrop-click"]')]
    const top = backdrops.at(-1)
    if (!top) return null
    const content = top.querySelector('[data-testid="modal-content"]') ?? top.firstElementChild
    const br = top.getBoundingClientRect()
    const cr = content.getBoundingClientRect()
    return {
      backdropCx: Math.round(br.x + br.width / 2),
      contentCx: Math.round(cr.x + cr.width / 2),
      contentW: Math.round(cr.width),
    }
  })
  await p.locator('.app-viewport').screenshot({ path: `${OUT}/dialog-${name}.png` })
  const off = geo ? geo.contentCx - geo.backdropCx : 'n/a'
  console.log(`${name}: offset=${String(off)}px w=${String(geo?.contentW ?? '?')} errors=${String(errors.length)}`)
  errors.length = 0
}

// 1. Daily login (shop entry — read-only)
await p.goto(`${BASE}/shop?${Q}`, { waitUntil: 'load' })
await p.waitForTimeout(3500)
await dismissAnnounce()
await p.getByTestId('mbsf-daily-entry').click()
await p.waitForTimeout(1400)
await measure('daily-login')
await p.keyboard.press('Escape')

// 2. Star exchange (albums journal rail)
await p.goto(`${BASE}/albums?${Q}`, { waitUntil: 'load' })
await p.waitForTimeout(3000)
await dismissAnnounce()
await p.getByTestId('journal-rail-stars').click()
await p.waitForTimeout(1200)
await measure('star-exchange')
await p.keyboard.press('Escape')

// 3+4. Feature icons (chain offer + questline) from lobby
await p.goto(`${BASE}/?${Q}`, { waitUntil: 'load' })
await p.waitForTimeout(3500)
await dismissAnnounce()
const chain = p.locator('[data-testid^="feature-icon-chain-offer-"], [data-testid^="feature-icon-figma-chain-offer-"]').first()
if (await chain.isVisible().catch(() => false)) {
  await chain.click()
  await p.waitForTimeout(1400)
  await measure('chain-offer')
  await p.keyboard.press('Escape')
  await p.waitForTimeout(500)
}
const quest = p.locator('[data-testid^="feature-icon-questline-"], [data-testid^="feature-icon-quest"]').first()
if (await quest.isVisible().catch(() => false)) {
  await quest.click()
  await p.waitForTimeout(1400)
  await measure('questline')
  await p.keyboard.press('Escape')
  await p.waitForTimeout(500)
}

// 5. Loyalty lounge via drawer widget
await p.getByTestId('mbbottom-bar-menu').click()
await p.waitForTimeout(800)
const loyalty = p.locator('.sidebar-drawer [class*="loyalty"]').first()
if (await loyalty.isVisible().catch(() => false)) {
  await loyalty.click()
  await p.waitForTimeout(1200)
  await measure('loyalty-lounge')
}

await b.close()
