import { chromium } from 'playwright'
;(async () => {
  const browser = await chromium.launch({ headless: true })
  const context = await browser.newContext()
  const page = await context.newPage()

  console.log('Test 3: Icons disappearing during use should NOT trigger auto-reset')

  // Navigate to the page first
  await page.goto('http://localhost:3001/')
  await page.waitForTimeout(1000)

  // Check initial icon count
  const initialIconCount = await page.evaluate(() => {
    const icons = document.querySelectorAll('.feature-icons-item')
    return icons.length
  })
  console.log(`Initial feature icon count: ${initialIconCount}`)

  // Simulate user action that removes all items (e.g., completing all quests, claiming all rewards)
  // We'll directly modify the stores to simulate this happening during runtime
  const afterClearCount = await page.evaluate(() => {
    // Access the zustand stores via window (they may be exposed in dev mode)
    // Or we can just manipulate the DOM/localStorage and wait

    // Clear all registries via localStorage
    const rrKey = 'randomreward-registry'
    const qlKey = 'questline-registry'
    const coKey = 'chainoffer-registry'

    // Clear each registry
    ;[rrKey, qlKey, coKey].forEach((key) => {
      const stored = localStorage.getItem(key)
      if (stored) {
        const data = JSON.parse(stored)
        if (data.state) {
          // Set hasInitialized to true but clear items
          data.state.hasInitialized = true
          data.state.userClearedAll = false
          if (data.state.rewards) data.state.rewards = []
          if (data.state.questlines) data.state.questlines = []
          if (data.state.offers) data.state.offers = []
          localStorage.setItem(key, JSON.stringify(data))
        }
      }
    })

    console.log('Cleared all registries via localStorage during runtime')
    return 0 // We cleared everything
  })

  console.log('Cleared all items from registries during runtime (simulating user actions)')

  // Wait a bit to simulate time passing during normal app use
  await page.waitForTimeout(1000)

  // Now check - the UI should update but auto-init should NOT have run again
  // (because hasRunRef prevents it from running more than once per mount)

  // Force a re-render by navigating to another route and back (simulates user navigation)
  // Actually let's just wait and then check if new items appeared

  await page.waitForTimeout(500)

  // Check the current icon count
  const currentIconCount = await page.evaluate(() => {
    const icons = document.querySelectorAll('.feature-icons-item')
    return icons.length
  })

  console.log(`Feature icon count after clearing during use: ${currentIconCount}`)

  // We expect 0 icons since auto-init should NOT trigger during use
  // Only on page reload should it trigger
  if (currentIconCount === 0) {
    console.log('✓ TEST PASSED: Auto-init did NOT trigger during runtime (icons remained cleared)')
  } else {
    console.log(`✗ TEST FAILED: Auto-init incorrectly triggered during runtime (${currentIconCount} icons appeared)`)
  }

  // Take screenshot
  await page.screenshot({ path: 'screenshots/no-auto-reset-during-use.png' })
  console.log('Screenshot saved')

  await browser.close()
})()
