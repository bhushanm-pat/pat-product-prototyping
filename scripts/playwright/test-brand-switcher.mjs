/**
 * Playwright script to verify MegaBonanza brand switching.
 */

import { chromium } from 'playwright'

const BASE_URL = 'http://localhost:3000'

async function run() {
  const b = await chromium.launch({
    headless: true,
    args: ['--enable-unsafe-webgpu', '--enable-features=Vulkan,UseSkiaRenderer'],
  })
  // Desktop viewport so the toolbar is fully visible
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } })

  console.log('1. Loading app...')
  await p.goto(BASE_URL, { waitUntil: 'load' })
  await p.waitForSelector('[data-testid="top-bar"]', { timeout: 10000 })

  // Wait for brand switcher dropdown to be present
  await p.waitForSelector('#brand-switcher', { timeout: 5000 }).catch(() => null)
  const hasSwitcher = (await p.locator('#brand-switcher').count()) > 0
  console.log(`   Brand switcher (#brand-switcher): ${hasSwitcher ? 'FOUND' : 'MISSING'}`)

  if (!hasSwitcher) {
    // Try to find brand button by text
    const brandBtn = p
      .locator('button')
      .filter({ hasText: /PLAYFAME|MEGABONANZA/i })
      .first()
    const found = (await brandBtn.count()) > 0
    console.log(`   Brand button by text: ${found ? 'FOUND' : 'MISSING'}`)
    if (!found) {
      await p.screenshot({ path: 'screenshots/brand-switcher-not-found.png', fullPage: true })
      await b.close()
      return
    }
  }

  // Find and click brand trigger
  const brandTrigger = p
    .locator('button')
    .filter({ hasText: /PLAYFAME|MEGABONANZA/i })
    .first()
  const brandText = await brandTrigger.textContent()
  console.log(`   Current brand: "${brandText?.trim()}"`)

  // Open dropdown
  await brandTrigger.click()
  await p.waitForTimeout(300)

  // Screenshot the dropdown
  await p.screenshot({ path: 'screenshots/brand-dropdown-open.png', fullPage: true })

  // Click MegaBonanza
  const megaItem = p.getByText('MegaBonanza').first()
  const hasMega = (await megaItem.count()) > 0
  console.log(`   MegaBonanza option: ${hasMega ? 'FOUND' : 'MISSING'}`)

  if (!hasMega) {
    await b.close()
    return
  }

  console.log('\n2. Switching to MegaBonanza...')
  await megaItem.click()
  await p.waitForTimeout(1000)

  // Verify brand changed
  const updatedText = await p
    .locator('button')
    .filter({ hasText: /PLAYFAME|MEGABONANZA/i })
    .first()
    .textContent()
  console.log(`   Brand button: "${updatedText?.trim()}"`)

  // Check localStorage
  const stored = await p.evaluate(() => localStorage.getItem('playfame-active-brand'))
  console.log(`   localStorage: ${stored}`)

  // Check data-brand attribute
  const dataBrand = await p.evaluate(() => {
    const el = document.querySelector('[data-brand]')
    return el ? el.getAttribute('data-brand') : 'not found'
  })
  console.log(`   data-brand: "${dataBrand}"`)

  const switchPass = updatedText?.trim().includes('MEGABONANZA') || dataBrand === 'megabonanza'
  console.log(`   Switch result: ${switchPass ? 'PASS' : 'FAIL'}`)

  await p.screenshot({ path: 'screenshots/brand-megabonanza.png', fullPage: true })

  // Switch back to PlayFame
  console.log('\n3. Switching back to PlayFame...')
  await p
    .locator('button')
    .filter({ hasText: /PLAYFAME|MEGABONANZA/i })
    .first()
    .click()
  await p.waitForTimeout(300)
  const pfItem = p.getByText('PlayFame').first()
  if ((await pfItem.count()) > 0) {
    await pfItem.click()
    await p.waitForTimeout(1000)

    const restored = await p
      .locator('button')
      .filter({ hasText: /PLAYFAME|MEGABONANZA/i })
      .first()
      .textContent()
    console.log(`   Brand button: "${restored?.trim()}"`)
    const restoredBrand = await p.evaluate(() => {
      const el = document.querySelector('[data-brand]')
      return el ? el.getAttribute('data-brand') : 'not found'
    })
    console.log(`   data-brand: "${restoredBrand}"`)
    console.log(
      `   Restore result: ${restored?.trim().includes('PLAYFAME') || restoredBrand === 'playfame' ? 'PASS' : 'FAIL'}`,
    )

    await p.screenshot({ path: 'screenshots/brand-playfame-restored.png', fullPage: true })
  }

  await b.close()
  console.log('\nDone.')
}

run().catch(console.error)
