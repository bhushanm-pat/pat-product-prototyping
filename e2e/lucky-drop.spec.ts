import { expect, test, type Page } from '@playwright/test'
import { screenshotApp as captureApp } from './helpers'

const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR ?? 'screenshots/lucky-drop'

const BUY_BUTTON_BY_BRAND: Record<string, string> = {
  jackpota: 'jp-package-tile-buy',
  megabonanza: 'mb-package-card-buy',
  ace: 'package-card-buy',
  spindoo: 'package-card-buy',
  playfame: 'package-card-buy',
}

async function openShop(page: Page, brand: string) {
  await page.setViewportSize({ width: 1280, height: 920 })
  await page.goto(`/shop?m=fe&b=${brand}&lp=0&rp=0&w=390&vm=fixed`, { waitUntil: 'domcontentloaded' })
  await expect(page.locator('.shop-new-page')).toBeVisible({ timeout: 20_000 })
}

/** Queues deterministic Lucky Drop outcomes inside the app bundle. */
async function queueDrops(page: Page, outcomes: (number | null)[]) {
  await page.evaluate(async (queued) => {
    const mod = (await import('/src/app/stores/offers/useLuckyDropStore.ts')) as {
      useLuckyDropStore: {
        getState: () => {
          reset: () => void
          queueForcedDrops: (o: (number | null)[]) => void
        }
      }
    }
    mod.useLuckyDropStore.getState().reset()
    mod.useLuckyDropStore.getState().queueForcedDrops(queued)
  }, outcomes)
}

async function getWalletGC(page: Page): Promise<number> {
  return page.evaluate(async () => {
    const mod = (await import('/src/app/stores/core/useWalletStore.ts')) as {
      useWalletStore: { getState: () => { gc: number } }
    }
    return mod.useWalletStore.getState().gc
  })
}

/** Clicks the first package buy button and completes checkout to the success overlay. */
async function buyFirstPackage(page: Page, brand: string) {
  const buyId = BUY_BUTTON_BY_BRAND[brand] ?? 'package-card-buy'
  const buyButton = page.getByTestId(buyId).first()
  await buyButton.scrollIntoViewIfNeeded()
  await buyButton.click()

  await expect(page.locator('.qp')).toBeVisible({ timeout: 10_000 })
  const standardPay = page.getByTestId('checkout-dialog-pay')
  const expressPay = page.getByTestId('checkout-express-pay')
  await expect(standardPay.or(expressPay).first()).toBeVisible({ timeout: 6_000 })
  if (await standardPay.isVisible()) {
    await standardPay.click()
  } else {
    await expressPay.click()
  }

  const confirmButton = page.getByTestId('checkout-confirm-purchase')
  const successButton = page.getByTestId('purchase-success-complete')
  await expect(confirmButton.or(successButton).first()).toBeVisible({ timeout: 10_000 })
  if (await confirmButton.isVisible()) {
    await page.waitForTimeout(350)
    await confirmButton.click()
  }
  await expect(successButton).toBeVisible({ timeout: 6_000 })
}

function parseAmount(text: string): number {
  return Number.parseInt(text.replaceAll(/[^\d]/g, ''), 10)
}

async function screenshotApp(page: Page, name: string) {
  await captureApp(page, SCREENSHOT_DIR, name)
}

test.describe('Lucky Drop', () => {
  test('Jackpota strike x3: badge, exact receipt, wallet credit', async ({ page }) => {
    await openShop(page, 'jackpota')
    await queueDrops(page, [3])
    const gcBefore = await getWalletGC(page)

    await buyFirstPackage(page, 'jackpota')

    const badge = page.getByTestId('lucky-drop-badge')
    await expect(badge).toBeVisible({ timeout: 5_000 })
    await expect(badge).toHaveText('LUCKY DROP ×3!')

    const purchasedText = await page
      .locator('.sn-success__receipt-row', { hasText: 'Purchased' })
      .locator('dd')
      .innerText()
    const bonusText = await page.getByTestId('lucky-drop-receipt-row').locator('dd').innerText()
    const purchased = parseAmount(purchasedText)
    const bonus = parseAmount(bonusText)
    expect(bonus).toBe(2 * purchased)

    await expect(page.getByTestId('lucky-drop-bonus-line')).toBeVisible()
    await expect(page.getByTestId('lucky-drop-explainer')).toContainText('1 in 5')

    const gcAfter = await getWalletGC(page)
    expect(gcAfter - gcBefore).toBe(purchased + bonus)

    // Let the bonus count-up settle before capturing the payoff moment.
    await page.waitForTimeout(900)
    await screenshotApp(page, 'jackpota-strike-3x')
  })

  test('Jackpota no-strike stays completely silent', async ({ page }) => {
    await openShop(page, 'jackpota')
    await queueDrops(page, [null])

    await buyFirstPackage(page, 'jackpota')

    // Wait past the strike beat: nothing lucky-drop may appear.
    await page.waitForTimeout(1_400)
    await expect(page.getByTestId('lucky-drop-badge')).toHaveCount(0)
    await expect(page.getByTestId('lucky-drop-receipt-row')).toHaveCount(0)
    await expect(page.getByTestId('lucky-drop-bonus-line')).toHaveCount(0)
    await expect(page.getByTestId('lucky-drop-explainer')).toHaveCount(0)
    await screenshotApp(page, 'jackpota-no-strike')
  })

  test('MegaBonanza strike x5 renders the hero moment', async ({ page }) => {
    await openShop(page, 'megabonanza')
    await queueDrops(page, [5])

    await buyFirstPackage(page, 'megabonanza')

    const badge = page.getByTestId('lucky-drop-badge')
    await expect(badge).toBeVisible({ timeout: 5_000 })
    await expect(badge).toHaveText('LUCKY DROP ×5!')
    await expect(page.getByTestId('lucky-drop-receipt-row')).toBeVisible()

    await page.waitForTimeout(1_300)
    await screenshotApp(page, 'megabonanza-strike-5x')
  })

  // SharedStorefront pulses its best-value buy button forever (PackageCard
  // repeat:Infinity), which blocks Playwright actionability; the component
  // respects reduced motion, so these tests run under it — which also covers
  // the design's static reduced-motion strike path.
  test('Ace shared storefront: disclosure present and strike x2 works (reduced motion)', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await openShop(page, 'ace')

    const disclosure = page.getByTestId('lucky-drop-disclosure')
    await disclosure.evaluate((node) => {
      node.scrollIntoView({ block: 'center' })
    })
    await expect(disclosure).toBeVisible()
    await expect(disclosure).toContainText('1 in 5')
    await screenshotApp(page, 'ace-disclosure')

    await queueDrops(page, [2])
    await buyFirstPackage(page, 'ace')

    const badge = page.getByTestId('lucky-drop-badge')
    await expect(badge).toBeVisible({ timeout: 5_000 })
    await expect(badge).toHaveText('LUCKY DROP ×2!')
    await expect(page.getByTestId('lucky-drop-receipt-row')).toBeVisible()

    await screenshotApp(page, 'ace-strike-2x-reduced-motion')
  })

  test('Spindoo: disclosure present and strike x3 works (reduced motion)', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await openShop(page, 'spindoo')

    const disclosure = page.getByTestId('lucky-drop-disclosure')
    await disclosure.evaluate((node) => {
      node.scrollIntoView({ block: 'center' })
    })
    await expect(disclosure).toBeVisible()
    await screenshotApp(page, 'spindoo-disclosure')

    await queueDrops(page, [3])
    await buyFirstPackage(page, 'spindoo')

    const badge = page.getByTestId('lucky-drop-badge')
    await expect(badge).toBeVisible({ timeout: 5_000 })
    await expect(badge).toHaveText('LUCKY DROP ×3!')

    await screenshotApp(page, 'spindoo-strike-3x-reduced-motion')
  })

  test('PlayFame never shows Lucky Drop: no disclosure, no roll, exact wallet delta', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await openShop(page, 'playfame')

    await expect(page.getByTestId('lucky-drop-disclosure')).toHaveCount(0)

    await queueDrops(page, [5])
    const gcBefore = await getWalletGC(page)

    await buyFirstPackage(page, 'playfame')

    await page.waitForTimeout(1_400)
    await expect(page.getByTestId('lucky-drop-badge')).toHaveCount(0)
    await expect(page.getByTestId('lucky-drop-receipt-row')).toHaveCount(0)

    const purchasedText = await page
      .locator('.sn-success__receipt-row', { hasText: 'Purchased' })
      .locator('dd')
      .innerText()
    const gcAfter = await getWalletGC(page)
    expect(gcAfter - gcBefore).toBe(parseAmount(purchasedText))
    await screenshotApp(page, 'playfame-baseline')
  })

  // Strike facts are session-scoped by design (like album ownership); the
  // roll->facts link is unit-tested. Here we seed the strike on the profile
  // page itself and assert the live achievement contract.
  test('A x5 strike unlocks the Lucky Strike achievement on the profile', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 920 })
    await page.goto('/profile?m=fe&b=jackpota&lp=0&rp=0&w=390&vm=fixed', { waitUntil: 'domcontentloaded' })
    await expect(page.getByTestId('player-identity-card')).toBeVisible({ timeout: 20_000 })
    await expect(page.getByTestId('achievement-preview')).toBeVisible()

    await page.evaluate(async () => {
      const mod = (await import('/src/app/stores/offers/useLuckyDropStore.ts')) as {
        useLuckyDropStore: { setState: (s: object) => void }
      }
      mod.useLuckyDropStore.setState({ bestMultiplier: 5, strikeCount: 1 })
    })

    // Unlocking auto-opens the Badge Collection sheet with Lucky Strike featured.
    const sheet = page.getByTestId('achievement-sheet')
    if (!(await sheet.isVisible().catch(() => false))) {
      await page.getByTestId('achievement-panel-toggle').click()
    }
    await expect(sheet).toBeVisible({ timeout: 10_000 })
    await expect(sheet).toContainText('Lucky Strike')
    await expect(sheet).toContainText('Best strike ×5 · 1 strike')

    await page.waitForTimeout(400)
    await screenshotApp(page, 'jackpota-profile-lucky-strike')
  })

  test('Strike does not move or relabel the continue button', async ({ page }) => {
    await openShop(page, 'jackpota')
    await queueDrops(page, [5])

    await buyFirstPackage(page, 'jackpota')
    const continueButton = page.getByTestId('purchase-success-complete')
    await expect(continueButton).toBeVisible()
    const boxBefore = await continueButton.boundingBox()

    // Cross the strike beat; the button must not move while the badge stamps in.
    await expect(page.getByTestId('lucky-drop-badge')).toBeVisible({ timeout: 5_000 })
    await page.waitForTimeout(1_200)
    const boxAfter = await continueButton.boundingBox()

    expect(boxBefore).not.toBeNull()
    expect(boxAfter).not.toBeNull()
    expect(Math.abs((boxAfter?.y ?? 0) - (boxBefore?.y ?? 0))).toBeLessThanOrEqual(1)

    // Continue still proceeds into the game on this Play-Now brand.
    await continueButton.click()
    await expect(page).toHaveURL(/\/game\//)
  })
})
