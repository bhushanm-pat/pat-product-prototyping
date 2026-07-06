import { chromium } from 'playwright'

const BASE_URL = 'http://localhost:3001'
const BRAND_STORAGE = JSON.stringify({ state: { activeBrandId: 'jackpota' }, version: 0 })
const BAD_TEXT = [
  'Daily GC Reward',
  'Quest SC Bonus',
  'Hourly Draw',
  'Quest Challenge',
  'Claim coins and bonus chances every day.',
  'Collect tickets while playing SC sessions.',
  'Complete tasks and unlock milestone rewards.',
]

async function assertNoBadText(page) {
  const bodyText = await page.locator('body').innerText()
  const matches = BAD_TEXT.filter((text) => bodyText.includes(text))
  if (matches.length > 0) {
    throw new Error(`Found invented Jackpota copy: ${matches.join(', ')}`)
  }
}

async function waitForTransformSettled(page, selector) {
  await page.waitForFunction((targetSelector) => {
    const element = document.querySelector(targetSelector)
    if (!element) return false
    const transform = window.getComputedStyle(element).transform
    return transform === 'none' || transform === 'matrix(1, 0, 0, 1, 0, 0)'
  }, selector)
}

async function assertNoBorder(locator, label) {
  const border = await locator.evaluate((el) => {
    const styles = window.getComputedStyle(el)
    return {
      borderBottomWidth: styles.borderBottomWidth,
      borderLeftWidth: styles.borderLeftWidth,
      borderRightWidth: styles.borderRightWidth,
      borderTopWidth: styles.borderTopWidth,
    }
  })
  if (Object.values(border).some((width) => width !== '0px')) {
    throw new Error(`${label} has button border: ${JSON.stringify(border)}`)
  }
}

async function assertBox(locator, label, expected) {
  const box = await locator.evaluate((el) => {
    const rect = el.getBoundingClientRect()
    return { width: Math.round(rect.width), height: Math.round(rect.height) }
  })
  if (box.width !== expected.width || box.height !== expected.height) {
    throw new Error(`${label} has wrong box: ${JSON.stringify(box)}, expected ${JSON.stringify(expected)}`)
  }
}

async function assertBackground(locator, label, expectedColor) {
  const background = await locator.evaluate((el) => window.getComputedStyle(el).backgroundColor)
  if (background !== expectedColor) {
    throw new Error(`${label} has wrong background: ${background}, expected ${expectedColor}`)
  }
}

async function assertInsideAppViewport(page, selector, label) {
  const rects = await page.evaluate((targetSelector) => {
    const viewport = document.querySelector('.app-viewport')
    const target = document.querySelector(targetSelector)
    if (!viewport || !target) return null

    const viewportRect = viewport.getBoundingClientRect()
    const targetRect = target.getBoundingClientRect()
    return {
      viewport: {
        top: viewportRect.top,
        right: viewportRect.right,
        bottom: viewportRect.bottom,
        left: viewportRect.left,
      },
      target: {
        top: targetRect.top,
        right: targetRect.right,
        bottom: targetRect.bottom,
        left: targetRect.left,
        width: targetRect.width,
        height: targetRect.height,
      },
    }
  }, selector)

  if (!rects) {
    throw new Error(`${label} or app viewport not found`)
  }

  const tolerance = 1
  const failures = []
  if (rects.target.width <= 0 || rects.target.height <= 0) failures.push('has no visible size')
  if (rects.target.left < rects.viewport.left - tolerance) failures.push('escapes left edge')
  if (rects.target.right > rects.viewport.right + tolerance) failures.push('escapes right edge')
  if (rects.target.top < rects.viewport.top - tolerance) failures.push('escapes top edge')
  if (rects.target.bottom > rects.viewport.bottom + tolerance) failures.push('escapes bottom edge')

  if (failures.length > 0) {
    throw new Error(`${label} ${failures.join(', ')}: ${JSON.stringify(rects)}`)
  }
}

async function assertBottomEdgeMatches(page, selector, boundarySelector, label, boundaryEdge = 'top') {
  const rects = await page.evaluate(
    ({ targetSelector, edgeSelector, edge }) => {
      const target = document.querySelector(targetSelector)
      const boundary = document.querySelector(edgeSelector)
      if (!target || !boundary) return null

      const targetRect = target.getBoundingClientRect()
      const boundaryRect = boundary.getBoundingClientRect()
      return {
        targetBottom: targetRect.bottom,
        boundaryEdge: edge === 'bottom' ? boundaryRect.bottom : boundaryRect.top,
      }
    },
    { targetSelector: selector, edgeSelector: boundarySelector, edge: boundaryEdge },
  )

  if (!rects) {
    throw new Error(`${label} or ${boundarySelector} not found`)
  }

  if (Math.abs(rects.targetBottom - rects.boundaryEdge) > 1) {
    throw new Error(`${label} bottom edge mismatch: ${JSON.stringify(rects)}`)
  }
}

async function assertHiddenScrollbar(page, selector, label) {
  const scrollbarWidth = await page.locator(selector).evaluate((el) => window.getComputedStyle(el).scrollbarWidth)
  if (scrollbarWidth !== 'none') {
    throw new Error(`${label} has visible scrollbar: ${scrollbarWidth}`)
  }
}

async function run() {
  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })

  page.on('pageerror', (error) => {
    throw error
  })

  await page.addInitScript((brandStorage) => {
    window.localStorage.setItem('playfame-active-brand', brandStorage)
  }, BRAND_STORAGE)

  await page.goto(`${BASE_URL}/home?b=jackpota`, { waitUntil: 'networkidle' })
  await page.waitForSelector('[data-app][data-brand="jackpota"]', { timeout: 10000 })
  await page.waitForSelector('[data-testid="jackpota-lobby-banner"]', { timeout: 10000 })
  await assertNoBadText(page)

  await assertNoBorder(page.getByTestId('jackpota-header-gift'), 'Lobby gift icon')
  await assertNoBorder(page.getByTestId('jackpota-bottom-notifications'), 'Bottom notifications icon')
  await assertNoBorder(page.getByTestId('jackpota-bottom-search'), 'Bottom search icon')
  await assertNoBorder(page.getByTestId('jackpota-bottom-menu'), 'Bottom menu icon')
  await assertBox(page.getByTestId('jackpota-bottom-notifications'), 'Bottom notifications icon', {
    width: 32,
    height: 32,
  })
  await assertBox(page.getByTestId('jackpota-bottom-search'), 'Bottom search icon', { width: 32, height: 32 })
  await assertBox(page.getByTestId('jackpota-bottom-menu'), 'Bottom menu icon', { width: 32, height: 32 })
  await assertBackground(page.getByTestId('jackpota-bottom-get-coins'), 'Bottom Get Coins', 'rgb(251, 180, 0)')

  for (const oldSelector of [
    'jackpota-header-back',
    'jackpota-header-search',
    'jackpota-header-shop',
    'jackpota-header-menu',
  ]) {
    if ((await page.getByTestId(oldSelector).count()) > 0) {
      throw new Error(`Found old invented lobby/page header control: ${oldSelector}`)
    }
  }

  await page.screenshot({ path: 'screenshots/jackpota-lobby-source-cleanup.png', fullPage: true })

  await page.getByTestId('jackpota-bottom-menu').click()
  await page.waitForSelector('.jackpota-drawer--open', { timeout: 5000 })
  await waitForTransformSettled(page, '.jackpota-drawer')
  await page.getByText('Social Casino').waitFor({ timeout: 5000 })
  await page.getByText('Jackpota Exclusive').first().waitFor({ timeout: 5000 })
  await page.getByText('Get Coins').first().waitFor({ timeout: 5000 })
  await page.getByText('Redeem').waitFor({ timeout: 5000 })
  await assertInsideAppViewport(page, '.jackpota-drawer', 'Lobby drawer')
  await assertInsideAppViewport(page, '.jackpota-drawer__backdrop', 'Lobby drawer backdrop')
  await assertBottomEdgeMatches(page, '.jackpota-drawer', '[data-testid="jackpota-bottom-bar"]', 'Lobby drawer')
  await assertBottomEdgeMatches(page, '.jackpota-drawer__backdrop', '[data-testid="jackpota-bottom-bar"]', 'Lobby drawer backdrop')
  await assertHiddenScrollbar(page, '.jackpota-drawer', 'Lobby drawer')
  await assertNoBadText(page)
  await page.screenshot({ path: 'screenshots/jackpota-drawer-source-cleanup.png', fullPage: true })

  await page.getByTestId('jackpota-rewards-button').click()
  await page.waitForSelector('.jackpota-reward-drawer--open', { timeout: 5000 })
  await waitForTransformSettled(page, '.jackpota-reward-drawer')
  await page.getByRole('dialog', { name: 'My Rewards' }).waitFor({ timeout: 5000 })
  await page.getByText('No rewards available right now.').waitFor({ timeout: 5000 })
  await assertNoBadText(page)
  await page.screenshot({ path: 'screenshots/jackpota-rewards-source-cleanup.png', fullPage: true })

  await page.goto(`${BASE_URL}/game/enjoygaming_fire_express_2?b=jackpota`, { waitUntil: 'networkidle' })
  await page.waitForSelector('[data-app][data-brand="jackpota"]', { timeout: 10000 })
  await page.waitForSelector('.jackpota-game-header', { timeout: 10000 })
  await page.getByTestId('jackpota-game-header-home-link').waitFor({ timeout: 5000 })
  await page.getByTestId('jackpota-game-header-get-coins').waitFor({ timeout: 5000 })
  await page.getByTestId('jackpota-game-header-special-offer').waitFor({ timeout: 5000 })
  await page.getByTestId('jackpota-game-header-menu').waitFor({ timeout: 5000 })
  await assertNoBorder(page.getByTestId('jackpota-game-header-special-offer'), 'Game special offer icon')
  await assertNoBorder(page.getByTestId('jackpota-game-header-menu'), 'Game menu icon')
  await assertBox(page.getByTestId('jackpota-game-header-special-offer'), 'Game special offer icon', {
    width: 40,
    height: 40,
  })
  await assertBox(page.getByTestId('jackpota-game-header-menu'), 'Game menu icon', { width: 32, height: 32 })
  await assertBackground(page.getByTestId('jackpota-game-header-get-coins'), 'Game Get Coins', 'rgb(251, 180, 0)')
  for (const oldSelector of [
    'jackpota-game-header-back',
    'jackpota-game-header-search',
    'jackpota-game-header-toggle-favorite',
  ]) {
    if ((await page.getByTestId(oldSelector).count()) > 0) {
      throw new Error(`Found old invented game header control: ${oldSelector}`)
    }
  }
  await page.getByTestId('jackpota-game-header-menu').click()
  await page.waitForSelector('.jackpota-drawer--open', { timeout: 5000 })
  await waitForTransformSettled(page, '.jackpota-drawer')
  await assertInsideAppViewport(page, '.jackpota-drawer', 'Game drawer')
  await assertInsideAppViewport(page, '.jackpota-drawer__backdrop', 'Game drawer backdrop')
  await assertBottomEdgeMatches(page, '.jackpota-drawer', '.app-viewport', 'Game drawer', 'bottom')
  await assertBottomEdgeMatches(page, '.jackpota-drawer__backdrop', '.app-viewport', 'Game drawer backdrop', 'bottom')
  await assertHiddenScrollbar(page, '.jackpota-drawer', 'Game drawer')
  await assertNoBadText(page)
  await page.screenshot({ path: 'screenshots/jackpota-game-header-source-cleanup.png', fullPage: true })

  await browser.close()
  console.log('Jackpota source cleanup smoke passed')
}

run().catch(async (error) => {
  console.error(error)
  process.exit(1)
})
