import { chromium } from 'playwright'

async function testFeatureIcons() {
  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage()

  try {
    await page.goto('http://localhost:3004', { waitUntil: 'networkidle', timeout: 30000 })

    console.log('Page loaded, testing feature icons...')

    // Screenshot before any clicks
    await page.screenshot({ path: 'screenshots/01-initial-state.png' })
    console.log('Screenshot taken: 01-initial-state.png')

    // Test ChainOfferIcon click
    const chainOfferIcon = page.locator('.RandomRewardsHomePageIcon_root__JxS_V').first()
    const chainOfferExists = (await chainOfferIcon.count()) > 0
    console.log(`ChainOfferIcon exists: ${chainOfferExists}`)

    if (chainOfferExists) {
      await chainOfferIcon.click({ timeout: 5000 })
      await page.waitForTimeout(500)

      // Check if dialog opened
      const chainOfferDialog = page
        .locator('.chain-offer-dialog, [class*="chain-offer"], [class*="ChainOffer"]')
        .first()
      const dialogVisible = await chainOfferDialog.isVisible({ timeout: 2000 }).catch(() => false)
      console.log(`ChainOffer dialog opened: ${dialogVisible}`)

      await page.screenshot({ path: 'screenshots/02-after-chain-offer-click.png' })
      console.log('Screenshot taken: 02-after-chain-offer-click.png')

      // Close dialog if opened
      if (dialogVisible) {
        const closeBtn = page.locator('button[aria-label*="close"], .close-button, [class*="close"]').first()
        if ((await closeBtn.count()) > 0) {
          await closeBtn.click()
          await page.waitForTimeout(300)
        }
      }
    }

    // Test QuestLinesIcon click
    const questLineIcon = page.locator('.QuestLinesEntryLayout_root__h1YjJ').first()
    const questLineExists = (await questLineIcon.count()) > 0
    console.log(`QuestLineIcon exists: ${questLineExists}`)

    if (questLineExists) {
      await questLineIcon.click({ timeout: 5000 })
      await page.waitForTimeout(500)

      await page.screenshot({ path: 'screenshots/03-after-questline-click.png' })
      console.log('Screenshot taken: 03-after-questline-click.png')
    }

    // Test Sidebar
    const hamburgerBtn = page
      .locator('button')
      .filter({ has: page.locator('span.w-6.h-0\\.5') })
      .first()
    const hamburgerExists = (await hamburgerBtn.count()) > 0
    console.log(`Hamburger button exists: ${hamburgerExists}`)

    if (hamburgerExists) {
      await hamburgerBtn.click()
      await page.waitForTimeout(500)

      const sidebar = page.locator('aside').first()
      const sidebarVisible = await sidebar.isVisible()
      console.log(`Sidebar visible after click: ${sidebarVisible}`)

      await page.screenshot({ path: 'screenshots/04-sidebar-open.png' })
      console.log('Screenshot taken: 04-sidebar-open.png')
    }

    console.log('\nTest completed!')
  } catch (error) {
    console.error('Test error:', error.message)
    await page.screenshot({ path: 'screenshots/error-state.png' })
  } finally {
    await browser.close()
  }
}

testFeatureIcons()
