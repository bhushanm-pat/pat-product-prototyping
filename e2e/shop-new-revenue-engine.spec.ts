import { cp, mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { expect, test, type Locator, type Page } from '@playwright/test'
import sharp from 'sharp'

const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR ?? 'screenshots/shop-new-revenue-engine'
const RUNTIME_SCREENSHOT_DIR = join(tmpdir(), 'chain-offer-mock-shop-new-revenue-engine', String(process.pid))
const TARGET_BRANDS = ['megabonanza', 'jackpota'] as const
type TargetBrand = (typeof TARGET_BRANDS)[number]

/** Harness Phone Size selections covering small, mid, and flagship widths. */
const RESPONSIVE_DEVICES = [
  { id: 'galaxy-s24', width: 360 },
  { id: 'iphone-se', width: 375 },
  { id: 'iphone-16-pro-max', width: 440 },
] as const

async function openShop(page: Page, brand: TargetBrand, path = '/shop') {
  await page.setViewportSize({ width: 1280, height: 920 })
  await page.goto(`${path}?m=fe&b=${brand}&lp=0&rp=0&w=390&vm=fixed`, { waitUntil: 'domcontentloaded' })
  await expect(page.locator('.shop-new-page')).toBeVisible({ timeout: 20_000 })
  const storefront = brand === 'megabonanza' ? 'mb-storefront' : 'jackpota-storefront'
  await expect(page.getByTestId(storefront)).toBeVisible({ timeout: 20_000 })
}

async function openShopOnDevice(page: Page, brand: TargetBrand, deviceId: string) {
  // Seed the persisted harness layout so AppContainer renders the exact
  // phone viewport for this device (same as picking it in Phone Size).
  await page.addInitScript((id) => {
    localStorage.setItem(
      'demo-ui-layout',
      JSON.stringify({ state: { viewportMode: 'device', selectedDeviceId: id }, version: 0 }),
    )
  }, deviceId)
  await page.setViewportSize({ width: 1280, height: 920 })
  await page.goto(`/shop?m=fe&b=${brand}&lp=0&rp=0`, { waitUntil: 'domcontentloaded' })
  await expect(page.locator('.shop-new-page')).toBeVisible({ timeout: 20_000 })
  const storefront = brand === 'megabonanza' ? 'mb-storefront' : 'jackpota-storefront'
  await expect(page.getByTestId(storefront)).toBeVisible({ timeout: 20_000 })
}

async function expectNoHorizontalOverflow(page: Page) {
  // Shared daily strip springs in from x:-40 on brands that still render it;
  // wait for the settled layout when present.
  await page.waitForFunction(() => {
    const root = document.querySelector('.shop-new-page')
    if (!root) return false
    const daily = document.querySelector('.sn-daily')
    if (!daily) return true
    return daily.getBoundingClientRect().left >= root.getBoundingClientRect().left - 1
  })
  await page.waitForTimeout(150)

  const overflowing = await page.evaluate(() => {
    const offenders: string[] = []

    const describe = (element: Element) =>
      element.className && typeof element.className === 'string' ? element.className : element.tagName

    // Children of horizontally scrollable tracks (carousels, swimlanes)
    // legitimately sit beyond the page edges; only their visible clipping
    // container must stay inside.
    const insideHorizontalScroller = (element: Element, boundary: Element): boolean => {
      for (let node = element.parentElement; node && node !== boundary; node = node.parentElement) {
        const overflowX = getComputedStyle(node).overflowX
        if ((overflowX === 'auto' || overflowX === 'scroll') && node.scrollWidth > node.clientWidth + 1) {
          return true
        }
      }
      return false
    }

    const scan = (container: Element, scope: string, tolerance: number) => {
      const containerRect = container.getBoundingClientRect()
      for (const element of container.querySelectorAll('*')) {
        const rect = element.getBoundingClientRect()
        if (rect.width === 0) continue
        const overflowEnd = rect.right - containerRect.right
        const overflowStart = containerRect.left - rect.left
        if ((overflowEnd > tolerance || overflowStart > tolerance) && !insideHorizontalScroller(element, container)) {
          offenders.push(
            `${scope} > ${describe(element)}: start ${overflowStart.toFixed(1)}px / end ${overflowEnd.toFixed(1)}px`,
          )
        }
      }
    }

    const root = document.querySelector('.shop-new-page')
    if (!root) return ['missing .shop-new-page']

    // Page-level: nothing may cross the page edges.
    scan(root, 'page', 1.5)

    // Card-level: text/amounts must stay inside their own card, not just
    // inside the page (catches nowrap value lines clipping at card edges).
    const cardSelector =
      '[data-testid="mb-package-card"], [data-testid="jp-package-tile"], [data-testid="bundle-card-buy"]'
    for (const card of root.querySelectorAll(cardSelector)) {
      scan(card, describe(card), 2)
    }

    return offenders
  })

  expect(overflowing).toEqual([])
}

async function openLegacyShop(page: Page, brand: TargetBrand) {
  await page.setViewportSize({ width: 1280, height: 920 })
  await page.goto(`/shop-old?m=fe&b=${brand}&lp=0&rp=0&w=390&vm=fixed`, { waitUntil: 'domcontentloaded' })
  await expect(page.locator('.shop-new-page')).toHaveCount(0)

  if (brand === 'megabonanza') {
    await expect(page.locator('.mb-shop')).toBeVisible({ timeout: 20_000 })
    return
  }

  await expect(page.locator('.shop-page')).toBeVisible({ timeout: 20_000 })
}

function bottomNavForBrand(page: Page, brand: TargetBrand): Locator {
  return brand === 'jackpota' ? page.getByTestId('jackpota-bottom-bar') : page.getByTestId('mbbottom-bar-navigation')
}

async function expectBottomNavVisible(page: Page, brand: TargetBrand): Promise<Locator> {
  const bottomNav = bottomNavForBrand(page, brand)
  await expect(bottomNav).toBeVisible({ timeout: 6_000 })

  const navBox = await bottomNav.boundingBox()
  expect(navBox).not.toBeNull()
  expect(navBox!.height).toBeGreaterThan(40)

  return bottomNav
}

async function expectElementAboveBottomNav(page: Page, brand: TargetBrand, element: Locator) {
  const bottomNav = await expectBottomNavVisible(page, brand)
  const [elementBox, navBox] = await Promise.all([element.boundingBox(), bottomNav.boundingBox()])

  expect(elementBox).not.toBeNull()
  expect(navBox).not.toBeNull()
  // 1.5px tolerance: the mock phone renders inside a CSS transform scale, so
  // boundingBox returns scaled sub-pixel values that can overshoot by <0.2px.
  expect(elementBox!.y + elementBox!.height).toBeLessThanOrEqual(navBox!.y + 1.5)
}

async function screenshotViewport(page: Page, name: string) {
  await mkdir(RUNTIME_SCREENSHOT_DIR, { recursive: true })
  const viewport = page.locator('.app-scaler').first()
  await expect(viewport).toBeVisible({ timeout: 20_000 })
  await page.waitForFunction(() => document.fonts?.status === 'loaded')
  await page.waitForFunction(() => {
    const shopPage = document.querySelector('.shop-new-page')
    const gameSpin = document.querySelector('[data-testid="slot-controls-spin"]')
    const scaler = document.querySelector('.app-scaler')
    if ((!shopPage && !gameSpin) || !scaler) return false

    const scalerBox = scaler.getBoundingClientRect()
    // Shop screenshots validate content bounds, while game captures only need the shared scaler.
    if (shopPage) {
      const shopBox = shopPage.getBoundingClientRect()
      return shopBox.width > 270 && shopBox.height > 500 && scalerBox.width > 270 && scalerBox.height > 520
    }

    // Game screen thresholds tolerate device-mode preview scaling of small phones.
    return scalerBox.width > 270 && scalerBox.height > 520
  })
  await page.waitForTimeout(250)

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const box = await viewport.boundingBox()
    if (box) {
      const buffer = await page.screenshot({
        clip: box,
        animations: 'allow',
      })
      const stats = await sharp(buffer).stats()
      const colorRange = Math.max(...stats.channels.slice(0, 3).map((channel) => channel.max - channel.min))

      if (colorRange > 24) {
        await writeFile(`${RUNTIME_SCREENSHOT_DIR}/${name}.png`, buffer)
        return
      }
    }

    await page.waitForTimeout(250)
  }

  throw new Error(`Unable to capture app viewport screenshot: ${name}`)
}

// Vite dev-server HMR artifact: a file save during the run re-executes the
// entry module, and React logs a duplicate-createRoot error that cannot occur
// in a production build. Ignore exactly that message, nothing else.
const HMR_REROOT_ERROR = /createRoot\(\) on a container that has already been passed/

async function assertNoBrowserErrors(page: Page, run: () => Promise<void>) {
  const errors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error' && !HMR_REROOT_ERROR.test(msg.text())) errors.push(msg.text())
  })
  page.on('pageerror', (error) => {
    errors.push(`PAGE ERROR: ${error.message}`)
  })

  await run()

  expect(errors).toEqual([])
}

async function confirmCheckoutSuccess(page: Page) {
  await expect(page.locator('.qp__state-title')).toHaveText('Thank you for your purchase!', { timeout: 10_000 })
  await expect(page.getByTestId('checkout-confirm-purchase')).toBeVisible()
  await page.waitForTimeout(350)
  await page.getByTestId('checkout-confirm-purchase').click()
}

async function completePurchaseFlow(page: Page, brand: TargetBrand, expectedGC: string, expectedSC: string) {
  await expect(page.locator('.qp')).toBeVisible()
  await expect(page.locator('.qp__offer')).toContainText(`GC ${expectedGC}`)
  await expect(page.locator('.qp__offer')).toContainText(`Free SC ${expectedSC}`)
  await expect(page.locator('.qp__legal')).toContainText('No purchase necessary')
  await screenshotViewport(page, `shop-new-${brand}-checkout`)

  const payButton = page.getByTestId('checkout-dialog-pay')
  await expect(payButton).toBeVisible({ timeout: 6_000 })
  await payButton.click()
  await confirmCheckoutSuccess(page)

  await expect(page.locator('.qp')).not.toBeVisible({ timeout: 4_000 })
  await expect(page.getByTestId('purchase-success-complete')).toBeVisible({ timeout: 6_000 })
  await expect(page.getByTestId('purchase-success-complete')).toHaveText('Play now')
  await page.waitForTimeout(1_000)
  await screenshotViewport(page, `shop-new-${brand}-success`)
  await page.getByTestId('purchase-success-complete').click()
  await expect(page).toHaveURL(/\/game\//)
  await expect(page).toHaveURL(new RegExp(`[?&]b=${brand}`))
  await expect(page.getByTestId('slot-controls-spin')).toBeVisible({ timeout: 10_000 })
}

test.describe('shop-new revenue engine', () => {
  test.describe.configure({ mode: 'serial' })
  test.setTimeout(90_000)

  test.afterAll(async () => {
    await mkdir(RUNTIME_SCREENSHOT_DIR, { recursive: true })
    await mkdir(SCREENSHOT_DIR, { recursive: true })
    await cp(RUNTIME_SCREENSHOT_DIR, SCREENSHOT_DIR, { recursive: true })
  })

  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.clear()
    })
  })

  test('renders the MegaBonanza conversion grid with playbook hierarchy', async ({ page }) => {
    await assertNoBrowserErrors(page, async () => {
      await openShop(page, 'megabonanza')
      await expectBottomNavVisible(page, 'megabonanza')
      await expectNoHorizontalOverflow(page)

      // Featured first-purchase offer on top, daily claim below it (playbook §2.1)
      await expect(page.getByTestId('mb-featured-offer')).toBeVisible()
      await expect(page.getByTestId('mb-featured-offer')).toContainText('FIRST PURCHASE OFFER')
      await expect(page.getByTestId('mb-featured-offer')).toContainText('60% OFF')
      await expect(page.getByTestId('mb-featured-offer')).toContainText('10,000,000')
      await expect(page.getByTestId('mb-featured-offer')).toContainText('One-time offer')
      // MegaBonanza opens its bespoke daily-login view from this entry (no inline grant).
      await expect(page.getByTestId('mbsf-daily-entry')).toBeVisible()
      await expect(page.getByTestId('mbsf-daily-entry')).toContainText('Free Daily Reward')
      await expect(page.getByTestId('mbsf-daily-entry')).toContainText('GC 500')

      const [featuredBox, dailyBox] = await Promise.all([
        page.getByTestId('mb-featured-offer').boundingBox(),
        page.getByTestId('mbsf-daily-entry').boundingBox(),
      ])
      expect(featuredBox).not.toBeNull()
      expect(dailyBox).not.toBeNull()
      expect(featuredBox!.y).toBeLessThan(dailyBox!.y)

      // Six grid cards; anchor top-right, Best Value in the bottom thumb zone
      const cards = page.getByTestId('mb-package-card')
      await expect(cards).toHaveCount(6)
      await expect(cards.nth(1)).toContainText('60,000,000')
      await expect(cards.nth(1)).toContainText('VIP')
      await expect(cards.nth(2)).toContainText('MOST POPULAR')
      await expect(cards.nth(4)).toContainText('9,000,000')
      await expect(cards.nth(4)).toContainText('BEST VALUE')

      // Honest industry-scale economy: SC near 1:1, millions of GC.
      // MB cards render the SC chip as "+N Free SC" (jackpota uses "Free SC N").
      await expect(cards.nth(4)).toContainText('+22 Free SC')
      await expect(cards.nth(1)).toContainText('+115 Free SC')

      await screenshotViewport(page, 'shop-new-megabonanza-top')

      // Scroll to the grid bottom + bundles below the grid (§3.3 mixed bundling)
      await cards.nth(4).scrollIntoViewIfNeeded()
      await page.waitForTimeout(400)
      await screenshotViewport(page, 'shop-new-megabonanza-grid')

      await expect(page.getByTestId('bundle-card-buy')).toHaveCount(3)
      await page.getByTestId('bundle-card-buy').first().scrollIntoViewIfNeeded()
      await page.waitForTimeout(400)
      await screenshotViewport(page, 'shop-new-megabonanza-bundles')
    })
  })

  test('renders the Jackpota prize-vault grid with playbook placement', async ({ page }) => {
    await assertNoBrowserErrors(page, async () => {
      await openShop(page, 'jackpota')
      await expectBottomNavVisible(page, 'jackpota')
      await expectNoHorizontalOverflow(page)

      // Hero featured offer with chest stage
      await expect(page.getByTestId('jp-hero-offer')).toBeVisible()
      await expect(page.getByTestId('jp-hero-offer')).toContainText('FIRST PURCHASE OFFER')
      await expect(page.getByTestId('jp-hero-offer')).toContainText('10,000,000')
      await expect(page.getByTestId('jp-hero-offer')).toContainText('Available until your first purchase')
      await expect(page.getByTestId('jp-daily-entry')).toBeVisible()
      await expect(page.getByTestId('jp-daily-entry')).toContainText('Prize Vault')
      await expect(page.getByTestId('jp-daily-entry')).toContainText('200,000 GC')

      // Six tiles; anchor top-right (premium is 2nd in DOM). Jackpota tiles
      // carry value notes instead of badge stacks; only premium gets a badge.
      const tiles = page.getByTestId('jp-package-tile')
      await expect(tiles).toHaveCount(6)
      await expect(tiles.nth(1)).toContainText('60,000,000')
      await expect(tiles.nth(1)).toContainText('BEST FREE SC')
      await expect(tiles.nth(4)).toContainText('9,000,000')
      await expect(tiles.nth(4)).toContainText('+78% GC bonus')
      await expect(tiles.nth(2)).toContainText('4,000,000')
      await expect(tiles.nth(2)).toContainText('+59% GC bonus')

      await screenshotViewport(page, 'shop-new-jackpota-top')

      await tiles.nth(4).scrollIntoViewIfNeeded()
      await page.waitForTimeout(400)
      await screenshotViewport(page, 'shop-new-jackpota-grid')

      // Bundles below the grid (§3.3 mixed bundling)
      await expect(page.getByTestId('bundle-card-buy')).toHaveCount(3)
      await page.getByTestId('bundle-card-buy').first().scrollIntoViewIfNeeded()
      await page.waitForTimeout(400)
      await screenshotViewport(page, 'shop-new-jackpota-bundles')
    })
  })

  // Responsive review routine: every Phone Size selection must render the
  // full storefront without horizontal overflow, top to legal footer.
  for (const brand of TARGET_BRANDS) {
    for (const device of RESPONSIVE_DEVICES) {
      test(`renders ${brand} storefront on ${device.id} (${device.width}px) without overflow`, async ({ page }) => {
        await assertNoBrowserErrors(page, async () => {
          await openShopOnDevice(page, brand, device.id)
          await expectNoHorizontalOverflow(page)

          const featured = brand === 'megabonanza' ? 'mb-featured-offer' : 'jp-hero-offer'
          await expect(page.getByTestId(featured)).toBeVisible()
          await screenshotViewport(page, `shop-new-${brand}-${device.id}-top`)

          // Below the fold: grid bottom row, bundles, legal footer
          const cardTestId = brand === 'megabonanza' ? 'mb-package-card' : 'jp-package-tile'
          await page.getByTestId(cardTestId).nth(4).scrollIntoViewIfNeeded()
          await page.waitForTimeout(400)
          await expectNoHorizontalOverflow(page)
          await screenshotViewport(page, `shop-new-${brand}-${device.id}-grid`)

          await page.getByTestId('bundle-card-buy').first().scrollIntoViewIfNeeded()
          await page.waitForTimeout(400)
          await screenshotViewport(page, `shop-new-${brand}-${device.id}-bundles`)

          const terms = brand === 'megabonanza' ? page.locator('.mbsf__terms-text') : page.locator('.jpsf__terms-text')
          await terms.first().scrollIntoViewIfNeeded()
          await page.waitForTimeout(400)
          await expectNoHorizontalOverflow(page)
          await screenshotViewport(page, `shop-new-${brand}-${device.id}-bottom`)
        })
      })
    }
  }

  for (const brand of TARGET_BRANDS) {
    test(`routes actual and legacy shops correctly for ${brand}`, async ({ page }) => {
      await assertNoBrowserErrors(page, async () => {
        await openShop(page, brand, '/gold-coins')
        await expect(page.locator('.shop-new-page')).toBeVisible()

        await openLegacyShop(page, brand)
      })
    })
  }

  test('MegaBonanza buys directly from a package card through checkout', async ({ page }) => {
    await assertNoBrowserErrors(page, async () => {
      await openShop(page, 'megabonanza')
      await expectBottomNavVisible(page, 'megabonanza')

      const bestValueCard = page.getByTestId('mb-package-card').filter({ hasText: '9,000,000' })
      await bestValueCard.scrollIntoViewIfNeeded()
      await bestValueCard.getByTestId('mb-package-card-buy').click()

      await completePurchaseFlow(page, 'megabonanza', '9,000,000', '22')
    })
  })

  test('completes a two-tap express purchase (§7.4) on MegaBonanza', async ({ page }) => {
    await assertNoBrowserErrors(page, async () => {
      await openShop(page, 'megabonanza')

      // Tap 1: the offer card
      const starterCard = page.getByTestId('mb-package-card').filter({ hasText: '250,000' })
      await starterCard.scrollIntoViewIfNeeded()
      await starterCard.getByTestId('mb-package-card-buy').click()

      await expect(page.locator('.qp')).toBeVisible()
      await expect(page.getByTestId('checkout-express-pay')).toBeVisible()
      await expect(page.locator('.qp__express-note')).toContainText('Face ID')
      await screenshotViewport(page, 'shop-new-megabonanza-checkout-express')

      // Tap 2: express pay — no CVV, no card form
      await page.getByTestId('checkout-express-pay').click()
      await confirmCheckoutSuccess(page)
      await expect(page.getByTestId('purchase-success-complete')).toBeVisible({ timeout: 6_000 })
      await expect(page.getByTestId('purchase-success-complete')).toHaveText('Play now')
    })
  })

  test('Jackpota selects a tile into the compare bar, then buys through checkout', async ({ page }) => {
    await assertNoBrowserErrors(page, async () => {
      await openShop(page, 'jackpota')
      await expectBottomNavVisible(page, 'jackpota')

      // Tile tap selects into the sticky compare bar
      const bestValueTile = page.getByTestId('jp-package-tile').filter({ hasText: '9,000,000' })
      await bestValueTile.scrollIntoViewIfNeeded()
      await bestValueTile.click()

      const selectedBar = page.getByTestId('selected-offer-bar')
      await expect(selectedBar).toBeVisible({ timeout: 6_000 })
      await expect(selectedBar).toContainText('9,000,000 Gold Coins')
      await expect(selectedBar).toContainText('22 Free SC')
      // Let the slide-up spring settle before measuring the bar's bottom edge.
      await page.waitForTimeout(450)
      await expectElementAboveBottomNav(page, 'jackpota', selectedBar)
      await screenshotViewport(page, 'shop-new-jackpota-selected-offer')

      // Clearing restores the grid
      await page.getByTestId('selected-offer-clear').click()
      await expect(selectedBar).not.toBeVisible()

      // Re-select and buy from the bar
      await bestValueTile.click()
      await expect(selectedBar).toBeVisible({ timeout: 6_000 })
      await page.getByTestId('selected-offer-buy').click()

      await completePurchaseFlow(page, 'jackpota', '9,000,000', '22')
    })
  })

  for (const brand of TARGET_BRANDS) {
    test(`delivers bundle extras through wheel and card packs for ${brand}`, async ({ page }) => {
      await assertNoBrowserErrors(page, async () => {
        await openShop(page, brand)

        // §7.6 — unclaimed daily reward badges the Get Coins entry point
        const navDot =
          brand === 'megabonanza'
            ? page.locator('.mb-bottom-bar__cta-dot')
            : page.locator('.jackpota-bottom-bar__cta-dot')
        await expect(navDot).toBeVisible()

        // Buy the random-reward bundle (Jackpota rebrands it High Roller,
        // MegaBonanza sells the random reward as a Frontier Chest)
        const bundleTitle = brand === 'jackpota' ? 'High Roller Reward Bundle' : 'Frontier Chest Bundle'
        const bundle = page.getByTestId('bundle-card-buy').filter({ hasText: bundleTitle })
        await bundle.scrollIntoViewIfNeeded()
        await bundle.getByTestId('bundle-card').click()

        await expect(page.locator('.qp')).toBeVisible()
        await expect(page.locator('.qp__offer')).toContainText('GC 14,000,000')
        await expect(page.locator('.qp__offer')).toContainText('Free SC 40')
        const payButton = page.getByTestId('checkout-dialog-pay')
        await expect(payButton).toBeVisible({ timeout: 6_000 })
        await payButton.click()
        await confirmCheckoutSuccess(page)

        await expect(page.getByTestId('purchase-success-complete')).toBeVisible({ timeout: 6_000 })
        await page.getByTestId('purchase-success-complete').click()

        if (brand === 'megabonanza') {
          // Frontier Chest discloses the prize pool, then delivers one prize
          await expect(page.getByTestId('mb-chest-reveal-dialog')).toBeVisible({ timeout: 6_000 })
          await expect(page.getByTestId('mb-chest-contents')).toContainText('Free SC Spins')
          await page.waitForTimeout(600)
          await screenshotViewport(page, `shop-new-${brand}-bundle-chest`)
          await page.getByTestId('mb-chest-open').click()
          await expect(page.getByTestId('mb-chest-continue')).toBeVisible({ timeout: 10_000 })
          await expect(page.locator('.mb-chest__result')).toContainText('You won!')
          await page.waitForTimeout(500)
          await screenshotViewport(page, `shop-new-${brand}-bundle-chest-result`)
          await page.getByTestId('mb-chest-continue').click()
        } else {
          // Wheel spin delivers a real prize before the card packs
          await expect(page.getByTestId('bonus-wheel-dialog')).toBeVisible({ timeout: 6_000 })
          await page.waitForTimeout(600)
          await screenshotViewport(page, `shop-new-${brand}-bundle-wheel`)
          await page.getByTestId('bonus-wheel-spin').click()
          await expect(page.getByTestId('bonus-wheel-continue')).toBeVisible({ timeout: 10_000 })
          await expect(page.locator('.sn-wheel__result')).toContainText('You won!')
          await page.waitForTimeout(500)
          await screenshotViewport(page, `shop-new-${brand}-bundle-wheel-result`)
          await page.getByTestId('bonus-wheel-continue').click()
        }

        // Card pack reveal — Jackpota's High Roller bundle ships no packs and
        // continues straight into play; MegaBonanza flips packs first.
        if (brand === 'megabonanza') {
          await expect(page.getByTestId('card-pack-reveal-dialog')).toBeVisible({ timeout: 6_000 })
          await page.getByTestId('card-pack-reveal-card').first().click()
          await expect(page.getByTestId('card-pack-reveal-reveal-all')).toBeVisible({ timeout: 6_000 })
          await page.getByTestId('card-pack-reveal-reveal-all').click()
          await expect(page.getByTestId('card-pack-reveal-close')).toBeVisible({ timeout: 8_000 })
          await expect(page.getByTestId('card-pack-reveal-close')).toHaveText('Play now')
          await page.waitForTimeout(800)
          await screenshotViewport(page, `shop-new-${brand}-bundle-packs`)
          await page.getByTestId('card-pack-reveal-close').click()
        }

        await expect(page).toHaveURL(/\/game\//)
        await expect(page).toHaveURL(new RegExp(`[?&]b=${brand}`))
        await expect(page.getByTestId('slot-controls-spin')).toBeVisible({ timeout: 10_000 })
        await page.waitForTimeout(400)
        await screenshotViewport(page, `shop-new-${brand}-bundle-play-now-game`)
      })
    })
  }

  test('Jackpota daily reward entry opens the prize vault; claiming clears the nav badge', async ({ page }) => {
    await assertNoBrowserErrors(page, async () => {
      await openShop(page, 'jackpota')

      const navDot = page.locator('.jackpota-bottom-bar__cta-dot')
      await expect(navDot).toBeVisible()

      await page.getByTestId('jp-daily-entry').click()
      await expect(page.getByTestId('jp-daily-login')).toBeVisible({ timeout: 10_000 })
      await expect(page.getByTestId('mb-daily-login')).toHaveCount(0)
      await page.getByTestId('jp-daily-login-claim').click({ force: true })
      await expect(page.getByTestId('jp-daily-login-claimed')).toBeVisible({ timeout: 5_000 })
      await expect(page.getByTestId('jp-daily-login-play-now')).toBeVisible()
      await expect(navDot).toHaveCount(0)
      await screenshotViewport(page, 'shop-new-jackpota-daily-claimed')

      await page.getByTestId('jp-daily-login-play-now').click()
      await expect(page).toHaveURL(/\/game\//)
      await expect(page).toHaveURL(/[?&]b=jackpota/)
      await expect(page.getByTestId('slot-controls-spin')).toBeVisible({ timeout: 10_000 })
    })
  })

  test('MegaBonanza daily reward entry opens the login view; claiming clears the nav badge', async ({ page }) => {
    await assertNoBrowserErrors(page, async () => {
      await openShop(page, 'megabonanza')

      const navDot = page.locator('.mb-bottom-bar__cta-dot')
      await expect(navDot).toBeVisible()

      // The entry opens the daily-login view rather than granting inline.
      await page.getByTestId('mbsf-daily-entry').click()
      await expect(page.getByTestId('mb-daily-login')).toBeVisible({ timeout: 10_000 })
      await page.getByTestId('mb-daily-login-claim').click({ force: true })
      await expect(page.getByTestId('mb-daily-login-claimed')).toBeVisible({ timeout: 5_000 })
      await expect(page.getByTestId('mb-daily-login-play-now')).toBeVisible()
      await expect(navDot).toHaveCount(0)
      await screenshotViewport(page, 'shop-new-megabonanza-daily-claimed')

      await page.getByTestId('mb-daily-login-play-now').click()
      await expect(page).toHaveURL(/\/game\//)
      await expect(page).toHaveURL(/[?&]b=megabonanza/)
      await expect(page.getByTestId('slot-controls-spin')).toBeVisible({ timeout: 10_000 })
    })
  })

  test('PlayFame daily reward keeps the baseline claimed state without Play now', async ({ page }) => {
    await assertNoBrowserErrors(page, async () => {
      await page.setViewportSize({ width: 1280, height: 920 })
      await page.goto('/shop?m=fe&b=playfame&lp=0&rp=0&w=390&vm=fixed', { waitUntil: 'domcontentloaded' })
      await expect(page.locator('.shop-new-page')).toBeVisible({ timeout: 20_000 })

      await page.getByTestId('daily-reward-claim').click()
      await expect(page.locator('.sn-daily')).toContainText('Claimed!', { timeout: 6_000 })
      await expect(page.getByTestId('daily-reward-play-now')).toHaveCount(0)
      await expect(page.locator('.sn-daily__check')).toHaveText('OK')
    })
  })
})
