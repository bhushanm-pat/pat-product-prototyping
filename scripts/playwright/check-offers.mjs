import { chromium } from 'playwright'
const b = await chromium.launch({ headless: true })
const ctx = await b.newContext({ ignoreHTTPSErrors: true })
const p = await ctx.newPage()
await p.goto('https://chain-offer-mock.localhost:1355/?m=fe&b=megabonanza&w=390&vm=mobile&t=l&lp=0&rp=0', { waitUntil: 'load' })
await p.waitForTimeout(4000)
const names = await p.evaluate(async () => {
  const mod = await import('/src/app/chainoffer-simulator/index.ts')
  const store = mod.useChainOfferStore ?? null
  if (!store) return 'no store export'
  const s = store.getState()
  const entries = s.offers instanceof Map ? [...s.offers.entries()] : Object.entries(s.offers ?? {})
  return entries.map(([id, o]) => ({ id, name: o?.config?.name, expiresAt: o?.expiresAt }))
})
console.log(JSON.stringify(names, null, 2))
await b.close()
