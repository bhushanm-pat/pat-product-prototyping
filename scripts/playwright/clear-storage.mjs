import { chromium } from 'playwright'

const browser = await chromium.connectOverCDP('http://localhost:9222')
const contexts = browser.contexts()
if (contexts.length > 0) {
  const page = contexts[0].pages()[0]
  await page.evaluate(() => {
    localStorage.clear()
    console.log('localStorage cleared')
  })
  console.log('Cleared localStorage, reloading...')
  await page.reload()
  await page.waitForTimeout(1000)
  console.log('Page reloaded')
}
await browser.close()
