import { expect, test, type Locator, type Page } from '@playwright/test'
import { PHONE_VIEWPORT, waitForApp } from '@/shared/testing/e2eBrowser'

async function readFlatCtaStyles(locator: Locator) {
  return locator.evaluate((element) => {
    const app = document.querySelector('[data-app][data-brand="megabonanza"]')
    if (!(app instanceof HTMLElement)) throw new Error('MegaBonanza app root not found')

    const appStyle = getComputedStyle(app)
    const probe = document.createElement('div')
    probe.style.background = appStyle.getPropertyValue('--color-cta-bg').trim()
    probe.style.color = appStyle.getPropertyValue('--color-cta-text').trim()
    document.body.appendChild(probe)

    const buttonStyle = getComputedStyle(element)
    const probeStyle = getComputedStyle(probe)
    const result = {
      backgroundColor: buttonStyle.backgroundColor,
      backgroundImage: buttonStyle.backgroundImage,
      color: buttonStyle.color,
      expectedBackgroundColor: probeStyle.backgroundColor,
      expectedColor: probeStyle.color,
    }
    probe.remove()
    return result
  })
}

async function expectFlatMegaBonanzaCta(locator: Locator) {
  await expect(locator).toBeVisible({ timeout: 10_000 })
  const styles = await readFlatCtaStyles(locator)
  expect(styles.backgroundImage).toBe('none')
  expect(styles.backgroundColor).toBe(styles.expectedBackgroundColor)
  expect(styles.color).toBe(styles.expectedColor)
}

async function openMegaBonanzaHomeWithPresets(page: Page) {
  await page.setViewportSize(PHONE_VIEWPORT)
  await page.addInitScript(() => {
    localStorage.clear()
  })
  await page.goto('/?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', { waitUntil: 'domcontentloaded' })
  await waitForApp(page, 'megabonanza', { timeout: 15_000 })
  await page.evaluate(async () => {
    const { reinitializePresets } = await import('/src/app/hooks/useAutoInitOffers.ts')
    reinitializePresets()
  })
}

test.describe('MegaBonanza popup CTAs', () => {
  test('daily reward claim button uses flat green CTA styling', async ({ page }) => {
    await page.setViewportSize(PHONE_VIEWPORT)
    await page.addInitScript(() => {
      localStorage.clear()
    })
    await page.goto('/?m=fe&b=megabonanza&r=/home&d=dailyreward&lp=0&rp=0&w=390&vm=fixed', {
      waitUntil: 'domcontentloaded',
    })
    await waitForApp(page, 'megabonanza', { timeout: 15_000 })

    await expectFlatMegaBonanzaCta(page.getByTestId('mb-daily-login-claim'))
  })

  test('native quest popup action buttons use flat green CTA styling', async ({ page }) => {
    await openMegaBonanzaHomeWithPresets(page)

    await page.getByTestId('feature-icon-questline-preset-questline').click()

    await expectFlatMegaBonanzaCta(page.locator('.quest-card__action').first())
  })

  test('Figma popup action buttons use flat green CTA styling', async ({ page }) => {
    await page.setViewportSize(PHONE_VIEWPORT)
    await page.addInitScript(() => {
      localStorage.clear()
      sessionStorage.clear()
    })
    await page.goto('/?m=fe&b=megabonanza&lp=0&rp=0&d=figmachainoffer&ft=dynamic&w=390&vm=fixed', {
      waitUntil: 'domcontentloaded',
    })
    await waitForApp(page, 'megabonanza', { timeout: 15_000 })

    await expectFlatMegaBonanzaCta(page.locator('.button-component').first())
  })
})
