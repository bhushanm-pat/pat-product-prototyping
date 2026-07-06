import { chromium } from 'playwright'

const URL = 'https://chain-offer-mock.localhost:1355/?m=fe&b=megabonanza&w=414&vm=mobile&t=l&lp=0&rp=0'

async function run() {
  const b = await chromium.launch({ headless: true })
  const ctx = await b.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1400, height: 1000 } })
  const p = await ctx.newPage()
  await p.goto(URL, { waitUntil: 'load' })
  await p.waitForTimeout(4000)

  const announce = p.getByTestId('town-event-announce')
  const visible = await announce.isVisible().catch(() => false)
  console.log('announce visible:', visible)

  const geo = await p.evaluate(() => {
    const pick = (sel) => {
      const el = document.querySelector(sel)
      if (!el) return null
      const r = el.getBoundingClientRect()
      return { x: Math.round(r.x), w: Math.round(r.width), cx: Math.round(r.x + r.width / 2) }
    }
    return {
      viewport: pick('.app-viewport'),
      scaler: pick('.app-scaler'),
      portal: pick('.app-portal-target'),
      backdrop: pick('[data-testid="modal-backdrop-click"]'),
      content: pick('[data-testid="town-event-announce"]'),
    }
  })
  console.log(JSON.stringify(geo, null, 2))
  await p.screenshot({ path: '/tmp/popup-414.png', clip: { x: 0, y: 0, width: 1400, height: 1000 } })
  await b.close()
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
