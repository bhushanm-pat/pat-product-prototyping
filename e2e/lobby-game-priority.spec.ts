import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

import { expect, test, type Page } from '@playwright/test'

import { dismissTownEventAnnounce, openApp } from './helpers'

const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR ?? 'logs/screenshots/lobby-game-priority'
const REMOVED_LOBBY_CARD_TEST_IDS = [
  'return-ticket-card',
  'last-game-reentry-card',
  'favorite-hotlist',
  'welcome-back-brief',
  'feature-swimlane-section',
]

// MB keeps the brand feature icon rail ('feature-swimlane-section') above the
// game rows by design. The Return Ticket planner moved OUT of the MB lobby to
// a session-exit prompt (game → lobby return), and Play Pace moved to the
// sidebar drawer (user direction 2026-06-11): session bookkeeping does not
// occupy conversion real estate.
const MB_KEPT_LOBBY_CARD_TEST_IDS = new Set(['feature-swimlane-section'])
const MB_REMOVED_LOBBY_CARD_TEST_IDS = REMOVED_LOBBY_CARD_TEST_IDS.filter((id) => !MB_KEPT_LOBBY_CARD_TEST_IDS.has(id))

async function gotoLobby(page: Page, brandId: 'jackpota' | 'megabonanza'): Promise<void> {
  await openApp(page, `/home?m=fe&b=${brandId}&lp=0&rp=0&w=390&vm=fixed`, { brand: brandId })
}

async function assertRemovedLobbyCardsAreAbsent(
  page: Page,
  testIds: readonly string[] = REMOVED_LOBBY_CARD_TEST_IDS,
): Promise<void> {
  for (const testId of testIds) {
    await expect(page.getByTestId(testId)).toHaveCount(0)
  }
}

async function assertMegaBonanzaMetaAccentsBelowSecondGameRow(page: Page): Promise<void> {
  const secondGameRow = page.locator('.game-row').nth(1)
  await expect(secondGameRow).toBeVisible()
  const secondGameRowBox = await secondGameRow.boundingBox()
  expect(secondGameRowBox).not.toBeNull()
  if (!secondGameRowBox) return
  const secondGameRowBottom = secondGameRowBox.y + secondGameRowBox.height

  for (const testId of ['frontier-journal-tile', 'trail-plan-card', 'style-series-rail']) {
    const accent = page.getByTestId(testId)
    await expect(accent).toHaveCount(1, { timeout: 10_000 })
    const accentBox = await accent.boundingBox()
    expect(accentBox).not.toBeNull()
    if (accentBox) {
      expect(accentBox.y).toBeGreaterThan(secondGameRowBottom - 1)
    }
  }
}

async function assertMegaBonanzaSessionToolsLiveOffLobby(page: Page): Promise<void> {
  // No exit prompt on a fresh visit without play
  await expect(page.getByTestId('return-ticket-exit-prompt')).toHaveCount(0)

  // Play Pace lives only inside the sidebar drawer with account context:
  // hidden while the drawer is closed, visible once it opens
  await expect(page.getByTestId('play-pace-card')).toBeHidden()
  await page.getByTestId('mbbottom-bar-menu').click()
  await expect(page.getByTestId('play-pace-card')).toBeVisible()
  await page.keyboard.press('Escape')
}

async function assertFirstGameRowAboveBottomNav(page: Page, bottomNavTestId: string): Promise<void> {
  const firstGameRow = page.locator('.game-row').first()
  const bottomNav = page.getByTestId(bottomNavTestId)

  await expect(firstGameRow).toBeVisible({ timeout: 10_000 })
  await expect(firstGameRow).toBeInViewport({ ratio: 0.35 })

  const gameRowBox = await firstGameRow.boundingBox()
  const bottomNavBox = await bottomNav.boundingBox()
  expect(gameRowBox).not.toBeNull()
  expect(bottomNavBox).not.toBeNull()

  if (gameRowBox && bottomNavBox) {
    expect(gameRowBox.y).toBeLessThan(bottomNavBox.y - 24)
  }
}

async function assertMetaCardsBelowSecondGameRow(page: Page): Promise<void> {
  const firstGameRow = page.locator('.game-row').first()
  const secondGameRow = page.locator('.game-row').nth(1)
  const playPace = page.getByTestId('play-pace-card')
  const styleSeries = page.getByTestId('style-series-rail')

  await expect(firstGameRow).toBeVisible()
  await expect(secondGameRow).toBeVisible()
  await expect(playPace).toHaveCount(1)
  await expect(styleSeries).toHaveCount(1)

  const firstGameRowBox = await firstGameRow.boundingBox()
  const secondGameRowBox = await secondGameRow.boundingBox()
  const playPaceBox = await playPace.boundingBox()
  const styleSeriesBox = await styleSeries.boundingBox()

  expect(firstGameRowBox).not.toBeNull()
  expect(secondGameRowBox).not.toBeNull()
  expect(playPaceBox).not.toBeNull()
  expect(styleSeriesBox).not.toBeNull()

  if (firstGameRowBox && secondGameRowBox && playPaceBox && styleSeriesBox) {
    const secondGameRowBottom = secondGameRowBox.y + secondGameRowBox.height
    expect(secondGameRowBox.y).toBeGreaterThan(firstGameRowBox.y)
    expect(playPaceBox.y).toBeGreaterThan(firstGameRowBox.y + 24)
    expect(playPaceBox.y).toBeGreaterThan(secondGameRowBottom - 1)
    expect(styleSeriesBox.y).toBeGreaterThan(secondGameRowBottom - 1)
  }
}

async function assertJackpotaNativeReengagementSurfaces(page: Page): Promise<void> {
  const recently = page.getByTestId('jackpota-expandable-recently')
  const favorites = page.getByTestId('jackpota-expandable-favorites')

  await expect(recently).toBeVisible()
  await expect(favorites).toBeVisible()

  await recently.click()
  await expect(page.locator('.jackpota-expandable-cats__panel')).toBeVisible()
  await expect(page.locator('.jackpota-expandable-cats__game-thumb').first()).toBeVisible()
}

async function assertMegaBonanzaNativeReengagementSurfaces(page: Page): Promise<void> {
  const favorites = page.locator('[data-pill="/games/slots/favorites"]').getByTestId('mbcategory-navigation-a')
  const recently = page.locator('[data-pill="/games/slots/recently-played"]').getByTestId('mbcategory-navigation-a')

  await expect(favorites).toHaveAttribute('href', '/games/slots/favorites')
  await expect(recently).toHaveAttribute('href', '/games/slots/recently-played')

  await favorites.scrollIntoViewIfNeeded()
  await expect(favorites).toBeVisible()

  await recently.scrollIntoViewIfNeeded()
  await expect(recently).toBeVisible()
}

async function screenshotLobby(page: Page, name: string): Promise<void> {
  mkdirSync(SCREENSHOT_DIR, { recursive: true })
  await page.locator('[data-app-root]').screenshot({ path: join(SCREENSHOT_DIR, `${name}.png`) })
}

async function screenshotLobbyMeta(page: Page, name: string): Promise<void> {
  const playPace = page.getByTestId('play-pace-card')

  mkdirSync(SCREENSHOT_DIR, { recursive: true })
  await playPace.scrollIntoViewIfNeeded()
  await expect(playPace).toBeInViewport({ ratio: 0.45 })
  await page.locator('[data-app-root]').screenshot({ path: join(SCREENSHOT_DIR, `${name}.png`) })
}

test.describe('Lobby Game Priority', () => {
  test('Jackpota initial lobby prioritizes game rows over prototype cards', async ({ page }) => {
    await gotoLobby(page, 'jackpota')

    await assertRemovedLobbyCardsAreAbsent(page)
    await assertFirstGameRowAboveBottomNav(page, 'jackpota-bottom-bar')
    await assertMetaCardsBelowSecondGameRow(page)
    await screenshotLobby(page, 'jackpota-lobby-games-first')
    await screenshotLobbyMeta(page, 'jackpota-lobby-meta-after-games')
    await assertJackpotaNativeReengagementSurfaces(page)
  })

  test('MegaBonanza initial lobby prioritizes game rows over prototype cards', async ({ page }) => {
    await gotoLobby(page, 'megabonanza')
    await dismissTownEventAnnounce(page)

    await assertRemovedLobbyCardsAreAbsent(page, MB_REMOVED_LOBBY_CARD_TEST_IDS)
    await assertFirstGameRowAboveBottomNav(page, 'mbbottom-bar-navigation')
    await assertMegaBonanzaMetaAccentsBelowSecondGameRow(page)
    await screenshotLobby(page, 'megabonanza-lobby-games-first')
    await assertMegaBonanzaNativeReengagementSurfaces(page)
    await assertMegaBonanzaSessionToolsLiveOffLobby(page)
  })
})
