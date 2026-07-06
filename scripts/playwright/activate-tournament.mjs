/**
 * Playwright script to activate a tournament for testing the widget
 */

import { chromium } from 'playwright'

async function main() {
  const browser = await chromium.launch({ headless: false })
  const page = await browser.newPage()

  console.log('Navigating to game page...')
  await page.goto('http://localhost:3004/game/fruit-frenzy')
  await page.waitForTimeout(1000)

  // Click Toggle Data button to open sidebar
  console.log('Opening sidebar...')
  const toggleDataBtn = page.locator('button:has-text("Toggle Data")')
  await toggleDataBtn.click()
  await page.waitForTimeout(500)

  // Click Tournament tab
  console.log('Clicking Tournament tab...')
  const tournamentTab = page.locator('button:has-text("Tournament")')
  await tournamentTab.first().click()
  await page.waitForTimeout(500)

  // Click on the second row (New Year Multiplie... which is Joined)
  console.log('Selecting New Year Multiplier tournament...')
  const tableRows = page.locator('tr')
  const rows = await tableRows.all()
  console.log(`Found ${rows.length} table rows`)

  // Find and click the row with "Joined" status
  for (const row of rows) {
    const text = await row.textContent()
    if (text?.includes('Joined')) {
      console.log('Found Joined row, clicking...')
      await row.click()
      break
    }
  }
  await page.waitForTimeout(500)

  // Take screenshot to verify selection
  await page.screenshot({ path: 'screenshots/tournament-selected.png' })
  console.log('Screenshot saved to screenshots/tournament-selected.png')

  // Click "Set as Active" button
  console.log('Looking for Set as Active button...')
  const setActiveBtn = page.locator('button:has-text("Set as Active")')
  const isVisible = await setActiveBtn.isVisible()
  if (isVisible) {
    console.log('Clicking Set as Active...')
    await setActiveBtn.click()
    await page.waitForTimeout(500)
  } else {
    console.log('Set as Active button not visible, checking for other buttons...')
    // Maybe need to scroll down?
    const allButtons = page.locator('button')
    const buttonCount = await allButtons.count()
    console.log(`Found ${buttonCount} buttons`)
    for (let i = 0; i < buttonCount; i++) {
      const btn = allButtons.nth(i)
      const btnText = await btn.textContent()
      console.log(`Button ${i}: ${btnText}`)
    }
  }

  // Take final screenshot to see the widget
  await page.screenshot({ path: 'screenshots/tournament-widget-test.png' })
  console.log('Final screenshot saved to screenshots/tournament-widget-test.png')

  // Keep browser open for manual inspection
  console.log('Keeping browser open for 30 seconds...')
  await page.waitForTimeout(30000)

  await browser.close()
}

main().catch(console.error)
