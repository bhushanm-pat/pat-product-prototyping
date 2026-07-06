import { chromium } from 'playwright'

const URL = 'https://chain-offer-mock.localhost:1355/?m=fe&b=megabonanza&w=390&vm=mobile&t=l&lp=0&rp=0'
const OUT = process.env.OUT_DIR ?? 'logs/ui-overhaul-20260610_204947'

async function run() {
  const b = await chromium.launch({ headless: true })
  const ctx = await b.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1280, height: 980 } })
  const p = await ctx.newPage()
  await p.goto(URL, { waitUntil: 'load' })
  await p.waitForTimeout(4500)

  // Dismiss town event announce if present
  const later = p.getByTestId('town-event-announce').getByRole('button', { name: /later/i })
  if (await later.isVisible().catch(() => false)) await later.click()
  await p.waitForTimeout(800)

  // Structural map: section order with offsets inside the scroll container
  const map = await p.evaluate(() => {
    const sc = document.querySelector('[data-testid="app-scroll-container"]')
    if (!sc) return 'no scroll container'
    const scTop = sc.getBoundingClientRect().top
    const sels = [
      ['hero', '.mb-hero-banner'],
      ['feature-rail', '[data-testid="feature-swimlane-section"]'],
      ['category-nav', '.mb-category-nav'],
      ['trail-plan', '[data-testid="trail-plan-card"]'],
      ['play-pace', '[data-testid="play-pace-card"]'],
      ['return-ticket', '[data-testid="return-ticket-card"]'],
      ['style-series', '[data-testid="style-series-rail"]'],
      ['journal-tile', '[data-testid="frontier-journal-tile"]'],
      ['jackpots', '.mb-jackpot-banners, [class*="jackpot"]'],
      ['big-win', '[class*="big-win"], [class*="bigwin"]'],
    ]
    const rows = [...document.querySelectorAll('.game-row')].slice(0, 6).map((el, i) => {
      const r = el.getBoundingClientRect()
      const title = el.querySelector('h2,h3,[class*=title]')?.textContent?.slice(0, 30) ?? ''
      return { name: `game-row-${String(i)} ${title}`, y: Math.round(r.top - scTop + sc.scrollTop), h: Math.round(r.height) }
    })
    const named = sels
      .map(([name, sel]) => {
        const el = document.querySelector(sel)
        if (!el) return { name, y: -1, h: 0 }
        const r = el.getBoundingClientRect()
        return { name, y: Math.round(r.top - scTop + sc.scrollTop), h: Math.round(r.height) }
      })
    return [...named, ...rows].filter((e) => e.y >= 0).sort((a, b) => a.y - b.y)
  })
  console.log(JSON.stringify(map, null, 2))

  // Captures: top, then scrolled to the meta wall
  const phone = p.locator('.app-viewport')
  await phone.screenshot({ path: `${OUT}/lobby-baseline-top.png` })
  await p.evaluate(() => {
    const sc = document.querySelector('[data-testid="app-scroll-container"]')
    const meta = document.querySelector('[data-testid="trail-plan-card"]')
    if (sc && meta) sc.scrollTop = meta.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - 60
  })
  await p.waitForTimeout(900)
  await phone.screenshot({ path: `${OUT}/lobby-baseline-meta-wall-1.png` })
  await p.evaluate(() => {
    const sc = document.querySelector('[data-testid="app-scroll-container"]')
    if (sc) sc.scrollTop += 700
  })
  await p.waitForTimeout(900)
  await phone.screenshot({ path: `${OUT}/lobby-baseline-meta-wall-2.png` })
  await b.close()
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
