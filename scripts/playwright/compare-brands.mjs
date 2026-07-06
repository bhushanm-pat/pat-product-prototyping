/**
 * Screenshot both PlayFame and MegaBonanza brands side-by-side for comparison.
 */

import { chromium } from 'playwright'

const BASE_URL = 'http://localhost:3000'

async function run() {
  const b = await chromium.launch({ headless: true })
  const p = await b.newPage({ viewport: { width: 414, height: 896 } })

  // 1. Screenshot PlayFame (default)
  console.log('1. Loading PlayFame (default brand)...')
  await p.goto(BASE_URL, { waitUntil: 'load' })
  await p.waitForTimeout(2000)
  await p.screenshot({ path: 'screenshots/brand-compare-playfame.png', fullPage: true })
  console.log('   Saved: brand-compare-playfame.png')

  // 2. Switch to MegaBonanza via brand switcher
  console.log('2. Switching to MegaBonanza...')

  // Find the brand switcher button in the editor top bar
  const brandBtn = p
    .locator('button')
    .filter({ hasText: /PLAYFAME|MEGABONANZA/i })
    .first()
  const hasBrandBtn = (await brandBtn.count()) > 0

  if (hasBrandBtn) {
    await brandBtn.click()
    await p.waitForTimeout(300)

    // Click MegaBonanza option
    const megaOption = p.getByText('MegaBonanza').first()
    if ((await megaOption.count()) > 0) {
      await megaOption.click()
      await p.waitForTimeout(2000)
      await p.screenshot({ path: 'screenshots/brand-compare-megabonanza.png', fullPage: true })
      console.log('   Saved: brand-compare-megabonanza.png')
    } else {
      console.log('   MegaBonanza option not found in dropdown')
    }
  } else {
    // Try localStorage approach
    console.log('   No brand button found, setting via localStorage...')
    await p.evaluate(() => {
      localStorage.setItem('playfame-active-brand', 'megabonanza')
    })
    await p.goto(BASE_URL, { waitUntil: 'load' })
    await p.waitForTimeout(2000)
    await p.screenshot({ path: 'screenshots/brand-compare-megabonanza.png', fullPage: true })
    console.log('   Saved: brand-compare-megabonanza.png')
  }

  await b.close()
  console.log('\nDone. Compare screenshots/brand-compare-*.png')
}

run().catch(console.error)
