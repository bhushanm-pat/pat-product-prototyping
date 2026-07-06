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

  // Find all scrollable elements
  const scrollInfo = await page.evaluate(() => {
    const elements = Array.from(document.querySelectorAll('*'))
    const scrollable = elements
      .filter((el) => {
        const style = window.getComputedStyle(el)
        return (style.overflowY === 'auto' || style.overflowY === 'scroll') && el.scrollHeight > el.clientHeight
      })
      .map((el) => ({
        tag: el.tagName,
        className: el.className,
        id: el.id,
        scrollHeight: el.scrollHeight,
        clientHeight: el.clientHeight,
      }))
    return scrollable
  })

  console.log('Scrollable elements:', JSON.stringify(scrollInfo, null, 2))

  // Try to find main content area - look for data attributes or main/article tags
  const mainContent = await page.evaluate(() => {
    // Try various selectors that might be the main content
    const selectors = ['[data-playfame]', 'main', 'article', '[role="main"]', '.page-content', '.main-content']

    for (const selector of selectors) {
      const el = document.querySelector(selector)
      if (el) {
        const style = window.getComputedStyle(el)
        if (style.overflowY === 'auto' || style.overflowY === 'scroll') {
          return {
            selector,
            scrollHeight: el.scrollHeight,
            clientHeight: el.clientHeight,
          }
        }
        // Check children
        const scrollableChild = el.querySelector('*')
        if (scrollableChild) {
          const childStyle = window.getComputedStyle(scrollableChild)
          if (childStyle.overflowY === 'auto' || childStyle.overflowY === 'scroll') {
            return {
              selector: selector + ' > *',
              scrollHeight: scrollableChild.scrollHeight,
              clientHeight: scrollableChild.clientHeight,
            }
          }
        }
      }
    }
    return null
  })

  console.log('Main content:', JSON.stringify(mainContent, null, 2))

  await browser.close()
})()
