import { chromium } from 'playwright'

const URL = 'https://chain-offer-mock.localhost:1355/?m=fe&b=megabonanza&w=390&vm=mobile&lp=0&rp=0'
const OUT = process.env.OUT_DIR ?? '/tmp/mb-slim-diag'

async function run() {
  const b = await chromium.launch({ headless: true })
  const ctx = await b.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1280, height: 980 } })
  const p = await ctx.newPage()
  await p.addInitScript(() => {
    localStorage.clear()
  })
  await p.goto(URL, { waitUntil: 'load' })
  await p.waitForTimeout(4000)

  await p.evaluate(async () => {
    const { reinitializePresets } = await import('/src/app/hooks/useAutoInitOffers.ts')
    reinitializePresets()
  })
  await p.waitForTimeout(800)

  const later = p.getByTestId('town-event-announce').getByRole('button', { name: /later/i })
  if (await later.isVisible().catch(() => false)) await later.click()
  await p.waitForTimeout(400)

  await p.getByTestId('feature-icon-sequentialSlim-preset-sequential-slim-quest').click()
  await p.waitForTimeout(1800)

  const diag = await p.evaluate(() => {
    const pick = (el, props) => {
      if (!el) return null
      const cs = getComputedStyle(el)
      const r = el.getBoundingClientRect()
      const out = { rect: { w: Math.round(r.width), h: Math.round(r.height) } }
      for (const prop of props) out[prop] = cs.getPropertyValue(prop)
      return out
    }
    const dialog = document.querySelector('.sequential-slim-dialog')
    const content = document.querySelector('.sequential-slim-dialog__content')
    const questIndex = document.querySelector('.sequential-slim-dialog__quest-index')
    const headerImg = document.querySelector('.sequential-slim-dialog__header-image')
    const lockedBadge = document.querySelector('.sequential-slim-dialog__locked-badge')
    const infoButton = document.querySelector('[data-testid="sequential-slim-info"]')
    const firstTitle = document.querySelector('.sequential-slim-dialog__quest-title')
    const rewardImgs = [...document.querySelectorAll('.sequential-slim-dialog__reward-rail img')].map((img) => {
      const r = img.getBoundingClientRect()
      const cs = getComputedStyle(img)
      return { w: cs.width, h: cs.height, rect: { w: Math.round(r.width), h: Math.round(r.height) } }
    })
    const rewardTexts = [...document.querySelectorAll('.sequential-slim-dialog__reward-text')].map((el) =>
      el.textContent.trim(),
    )
    return {
      dialog: pick(dialog, ['background-color', 'background-image', 'border-width', 'border-color', 'border-radius']),
      content: pick(content, ['background-color', 'border-width', 'border-color', 'box-shadow']),
      dataBrandAncestor: Boolean(dialog?.closest('[data-brand="megabonanza"]')),
      questIndexDisplay: questIndex ? getComputedStyle(questIndex).display : 'not-in-dom',
      headerSrc: headerImg?.getAttribute('src') ?? null,
      lockedBadge: lockedBadge ? pick(lockedBadge, ['width', 'height']) : null,
      hasInfoButton: Boolean(infoButton),
      firstQuestTitle: firstTitle?.textContent.trim() ?? null,
      rewardImgs,
      rewardTexts,
    }
  })
  console.log(JSON.stringify(diag, null, 2))

  await p.locator('.app-viewport').screenshot({ path: `${OUT}/dialog.png` })

  await p.getByTestId('sequential-slim-info').hover()
  await p.waitForTimeout(500)
  await p.locator('.app-viewport').screenshot({ path: `${OUT}/dialog-tooltip.png` })

  await b.close()
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
