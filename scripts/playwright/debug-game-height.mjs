import { chromium } from 'playwright'
const b = await chromium.launch({ headless: true })
const ctx = await b.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1280, height: 980 } })
const p = await ctx.newPage()
await p.goto('https://chain-offer-mock.localhost:1355/game/rp_69?m=fe&b=megabonanza&w=390&vm=mobile&t=l&lp=0&rp=0', { waitUntil: 'load' })
await p.waitForTimeout(3000)
const info = await p.evaluate(() => {
  const vp = document.querySelector('.app-viewport')
  const scaler = document.querySelector('.app-scaler')
  const page = document.querySelector('.app-scaler [class*="flex-col"][style]')
  const pageEl = [...document.querySelectorAll('.app-scaler div')].find((d) => d.style.height?.includes('app-viewport-height') || d.className.includes('h-screen'))
  const sc = document.querySelector('[data-testid="app-scroll-container"]')
  const cs = pageEl ? getComputedStyle(pageEl) : null
  return {
    vpH: vp?.getBoundingClientRect().height,
    scalerH: scaler?.getBoundingClientRect().height,
    scrollH: sc?.getBoundingClientRect().height,
    scScrollHeight: sc?.scrollHeight,
    varOnVp: vp ? getComputedStyle(vp).getPropertyValue('--app-viewport-height') : null,
    pageFound: Boolean(pageEl),
    pageH: pageEl?.getBoundingClientRect().height,
    pageComputedH: cs?.height,
  }
})
console.log(JSON.stringify(info, null, 2))
await b.close()
