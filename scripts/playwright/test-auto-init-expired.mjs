import { chromium } from 'playwright'
;(async () => {
  const browser = await chromium.launch({ headless: true })
  const context = await browser.newContext()
  const page = await context.newPage()

  console.log('Test 2: Items exist but all expired - should auto-reinitialize')

  // Navigate to the page first
  await page.goto('http://localhost:3001/')
  await page.waitForTimeout(1000)

  // Check current icon count
  const initialIconCount = await page.evaluate(() => {
    const icons = document.querySelectorAll('.feature-icons-item')
    return icons.length
  })
  console.log(`Initial feature icon count: ${initialIconCount}`)

  // Simulate expired items by manipulating localStorage to have expired timestamps
  // We'll set all random rewards to expired status
  await page.evaluate(() => {
    // Get current random reward registry from localStorage
    const rrKey = 'randomreward-registry'
    const stored = localStorage.getItem(rrKey)
    if (stored) {
      const data = JSON.parse(stored)
      console.log('Current random reward data:', data)

      // Mark all rewards as expired (status: 'expired')
      if (data.state && data.state.rewards) {
        data.state.rewards = data.state.rewards.map(([id, reward]) => {
          return [id, { ...reward, status: 'expired' }]
        })
        localStorage.setItem(rrKey, JSON.stringify(data))
        console.log('Set all random rewards to expired')
      }
    }

    // Also clear questlines and chain offers to simulate "all invisible"
    const qlKey = 'questline-registry'
    const coKey = 'chainoffer-registry'

    const qlStored = localStorage.getItem(qlKey)
    if (qlStored) {
      const qlData = JSON.parse(qlStored)
      if (qlData.state && qlData.state.questlines) {
        // Set all questlines to completed status
        qlData.state.questlines = qlData.state.questlines.map(([id, ql]) => {
          return [id, { ...ql, status: 'completed' }]
        })
        localStorage.setItem(qlKey, JSON.stringify(qlData))
        console.log('Set all questlines to completed')
      }
    }

    // For chain offers, just clear them since expired ones are hidden
    const coStored = localStorage.getItem(coKey)
    if (coStored) {
      const coData = JSON.parse(coStored)
      if (coData.state) {
        coData.state.offers = []
        coData.state.hasInitialized = true // Keep initialized flag
        localStorage.setItem(coKey, JSON.stringify(coData))
        console.log('Cleared chain offers')
      }
    }
  })

  console.log('Modified localStorage to simulate all items expired/invisible, reloading...')

  // Reload the page
  await page.reload()
  await page.waitForTimeout(2000)

  // Check if feature icons are visible after reload
  const afterReloadIconCount = await page.evaluate(() => {
    const icons = document.querySelectorAll('.feature-icons-item')
    return icons.length
  })

  console.log(`Feature icons after reload: ${afterReloadIconCount}`)

  if (afterReloadIconCount > 0) {
    console.log('✓ TEST PASSED: Auto-init triggered when all items were expired/invisible')
  } else {
    console.log('✗ TEST FAILED: No feature icons found - auto-init did not trigger')
  }

  // Take screenshot
  await page.screenshot({ path: 'screenshots/auto-init-expired-test.png' })
  console.log('Screenshot saved')

  await browser.close()
})()
