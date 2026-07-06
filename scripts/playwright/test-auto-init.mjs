import { chromium } from 'playwright'
;(async () => {
  const browser = await chromium.launch({ headless: true })
  const context = await browser.newContext()
  const page = await context.newPage()

  console.log('Test 1: Clear localStorage and verify auto-init on page load')

  // Navigate to the page first (to set the origin for localStorage)
  await page.goto('http://localhost:3001/')
  await page.waitForTimeout(1000)

  // Clear all localStorage
  await page.evaluate(() => {
    localStorage.clear()
    console.log('localStorage cleared')
  })

  console.log('localStorage cleared, reloading page...')

  // Reload the page
  await page.reload()
  await page.waitForTimeout(2000)

  // Check if feature icons are visible
  const iconCount = await page.evaluate(() => {
    const icons = document.querySelectorAll('.feature-icons-item')
    return icons.length
  })

  console.log(`Feature icons found after reload: ${iconCount}`)

  if (iconCount > 0) {
    console.log('✓ TEST PASSED: Auto-init created feature icons on page load with empty localStorage')
  } else {
    console.log('✗ TEST FAILED: No feature icons found after page load')
  }

  // Take screenshot
  await page.screenshot({ path: 'screenshots/auto-init-test-result.png' })
  console.log('Screenshot saved')

  await browser.close()
})()
