import { chromium } from 'playwright'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

;(async () => {
  const browser = await chromium.launch()
  const page = await browser.newPage()

  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('http://localhost:3002/shop-new')
  await page.waitForTimeout(2000)

  const scrollContainer = '.playfame-scroll-container'

  // Get scroll info
  const scrollInfo = await page.evaluate((selector) => {
    const el = document.querySelector(selector)
    return {
      scrollHeight: el.scrollHeight,
      clientHeight: el.clientHeight,
    }
  }, scrollContainer)

  console.log('Scroll info:', scrollInfo)

  // Calculate number of screenshots needed
  const step = Math.floor(scrollInfo.clientHeight * 0.8) // 80% overlap
  const positions = []
  for (let pos = 0; pos < scrollInfo.scrollHeight; pos += step) {
    positions.push(Math.min(pos, scrollInfo.scrollHeight - scrollInfo.clientHeight))
  }

  console.log(`Will capture ${positions.length} screenshots at positions:`, positions)

  // Capture screenshots at each position
  for (let i = 0; i < positions.length; i++) {
    const pos = positions[i]
    console.log(`Capturing screenshot ${i + 1}/${positions.length} at scroll position ${pos}...`)

    // Scroll to position
    await page.evaluate(
      ({ selector, position }) => {
        const el = document.querySelector(selector)
        el.scrollTop = position
      },
      { selector: scrollContainer, position: pos },
    )

    await page.waitForTimeout(500) // Wait for animations/lazy loading

    // Take screenshot
    await page.screenshot({
      path: path.join(__dirname, `../../screenshots/shop-scroll-${String(i + 1).padStart(2, '0')}.png`),
      fullPage: false,
    })
  }

  console.log('All screenshots captured!')
  await browser.close()
})()
