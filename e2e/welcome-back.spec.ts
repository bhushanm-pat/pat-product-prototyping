import { expect, test, type Page } from '@playwright/test'
import { dismissTownEventAnnounce, openApp, waitForApp } from './helpers'

const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR ?? 'screenshots/welcome-back'
const DAY_MS = 86_400_000

function utcDayIndex(date: Date): number {
  return (date.getUTCDay() + 6) % 7
}

function weekKeyOf(date: Date): string {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))
  d.setUTCDate(d.getUTCDate() - utcDayIndex(d) + 3)
  const isoYear = d.getUTCFullYear()
  const firstThursday = new Date(Date.UTC(isoYear, 0, 4))
  firstThursday.setUTCDate(firstThursday.getUTCDate() - utcDayIndex(firstThursday) + 3)
  const week = 1 + Math.round((d.getTime() - firstThursday.getTime()) / (7 * DAY_MS))
  return `${String(isoYear)}-W${String(week).padStart(2, '0')}`
}

interface SeedOptions {
  brandId: string
  lastSeenDaysAgo: number | null
  withLastGame?: { code: string; title: string }
  seriesUnseenResults?: boolean
}

async function seed(page: Page, options: SeedOptions) {
  const now = Date.now()
  const entries: Array<[string, unknown]> = []

  if (options.lastSeenDaysAgo !== null) {
    entries.push([
      'welcome-back-state',
      {
        state: {
          brands: {
            [options.brandId]: { lastSeenAt: now - options.lastSeenDaysAgo * DAY_MS, episode: null },
          },
        },
        version: 1,
      },
    ])
  }

  if (options.withLastGame) {
    entries.push([
      'last-game-reentry-state',
      {
        state: {
          lastGamesByBrand: {
            [options.brandId]: {
              game: { code: options.withLastGame.code, title: options.withLastGame.title, supplierCode: 'mock' },
              lineCount: 9,
              betPerLine: 0.25,
              totalBet: 2.25,
              spinsLeft: 40,
              spinCount: 12,
              lastWinAmount: 18,
              lastPlayedAt: now - (options.lastSeenDaysAgo ?? 0) * DAY_MS,
              fueledAt: null,
            },
          },
        },
        version: 0,
      },
    ])
  }

  if (options.seriesUnseenResults) {
    entries.push([
      'style-series-state',
      {
        state: {
          brands: {
            [options.brandId]: {
              weekKey: weekKeyOf(new Date(now)),
              qualified: true,
              status: 'joined',
              todayPoints: 0,
              todayDayIndex: utcDayIndex(new Date(now)),
              results: [
                {
                  dayIndex: 0,
                  deckId: 'fast-spins',
                  points: 4200,
                  placement: 2,
                  seriesPoints: 80,
                  prizeGC: 2500,
                  prizePack: 'basic',
                },
              ],
              settledThroughDay: Math.max(0, utcDayIndex(new Date(now)) - 1),
              seriesOutcome: null,
              unseenStageResults: [0],
              unseenSeriesOutcome: false,
            },
          },
          dayOffsetMs: 0,
        },
        version: 1,
      },
    ])
  }

  // Seed exactly once per browser context: reloads/navigations must observe
  // genuine persisted state, not a re-applied lapse.
  await page.addInitScript(
    ({ marker, payload }) => {
      if (window.localStorage.getItem(marker) !== null) return
      window.localStorage.setItem(marker, '1')
      for (const [key, value] of payload as Array<[string, unknown]>) {
        window.localStorage.setItem(key, JSON.stringify(value))
      }
    },
    { marker: `__wb-e2e-seeded-${options.brandId}`, payload: entries },
  )
}

async function gotoLobby(page: Page, brand: string) {
  await openApp(page, `/home?b=${brand}`, { brand })
}

test.describe('Welcome Back', () => {
  test('lapsed return replaces the rails, claims the gift, dismiss restores quietly', async ({ page }) => {
    await seed(page, {
      brandId: 'spindoo',
      lastSeenDaysAgo: 6,
      withLastGame: { code: 'oa_power_sun', title: 'Power Sun' },
    })
    await gotoLobby(page, 'spindoo')

    const brief = page.getByTestId('welcome-back-brief')
    await expect(brief).toBeVisible({ timeout: 20_000 })
    await expect(brief.locator('svg')).toHaveCount(0)
    // The brief REPLACES the rail stack — no rail testids while active.
    await expect(page.getByTestId('style-series-rail')).toHaveCount(0)
    await expect(page.getByTestId('last-game-reentry-card')).toHaveCount(0)
    await expect(page.getByTestId('favorite-hotlist')).toHaveCount(0)

    // Past-tense, honest absence line.
    await expect(page.getByTestId('welcome-back-absence')).toContainText('You were away 6 days.')
    await brief.screenshot({ path: `${SCREENSHOT_DIR}/brief-full-spindoo.png` })

    // Flat gift, one tap, exact grant confirmed in place.
    await page.getByTestId('welcome-back-claim').click()
    await expect(page.getByTestId('welcome-back-claimed')).toContainText('+2,500 GC added')
    await brief.screenshot({ path: `${SCREENSHOT_DIR}/brief-claimed-spindoo.png` })

    // Quiet dismiss: rails return, no re-prompt on reload.
    await page.getByTestId('welcome-back-dismiss').click()
    await expect(page.getByTestId('welcome-back-brief')).toHaveCount(0)
    await expect(page.getByTestId('style-series-rail')).toBeVisible({ timeout: 20_000 })
    await expect(page.getByTestId('return-ticket-card')).toBeVisible()

    await page.reload({ waitUntil: 'domcontentloaded' })
    await waitForApp(page, 'spindoo')
    await expect(page.getByTestId('welcome-back-brief')).toHaveCount(0)
    await expect(page.getByTestId('style-series-rail')).toBeVisible({ timeout: 20_000 })
  })

  test('waiting series results route straight to the ceremony', async ({ page }) => {
    await seed(page, {
      brandId: 'spindoo',
      lastSeenDaysAgo: 4,
      withLastGame: { code: 'oa_power_sun', title: 'Power Sun' },
      seriesUnseenResults: true,
    })
    await gotoLobby(page, 'spindoo')

    const row = page.getByTestId('welcome-back-row-series-results')
    await expect(row).toContainText('Series results are in')
    await row.click()

    await expect(page.getByTestId('style-series-ceremony')).toBeVisible()
    await expect(page.getByTestId('style-series-ceremony-stage-0')).toContainText('Finished #2')

    // Routing resolved the episode: closing the ceremony reveals normal rails.
    await page.getByTestId('style-series-ceremony-close').click()
    await expect(page.getByTestId('welcome-back-brief')).toHaveCount(0)
  })

  test('resume routes to the game and resolves the episode', async ({ page }) => {
    await seed(page, {
      brandId: 'spindoo',
      lastSeenDaysAgo: 3,
      withLastGame: { code: 'oa_power_sun', title: 'Power Sun' },
    })
    await gotoLobby(page, 'spindoo')

    await page.getByTestId('welcome-back-resume').click()
    await expect(page).toHaveURL(/\/game\/oa_power_sun[?&]b=spindoo/)

    await page.goto('/home?b=spindoo', { waitUntil: 'domcontentloaded' })
    await expect(page.getByTestId('welcome-back-brief')).toHaveCount(0)
    await expect(page.getByTestId('style-series-rail')).toBeVisible({ timeout: 20_000 })
  })

  test('non-lapsed players and playfame never see the brief', async ({ page }) => {
    await seed(page, {
      brandId: 'spindoo',
      lastSeenDaysAgo: 1,
      withLastGame: { code: 'oa_power_sun', title: 'Power Sun' },
    })
    await gotoLobby(page, 'spindoo')
    await expect(page.getByTestId('welcome-back-brief')).toHaveCount(0)
    await expect(page.getByTestId('style-series-rail')).toBeVisible({ timeout: 20_000 })

    await gotoLobby(page, 'playfame')
    await expect(page.getByTestId('welcome-back-brief')).toHaveCount(0)
  })

  test('first visit only sets a baseline — no episode without history', async ({ page }) => {
    // No seeding at all: fresh profile.
    await gotoLobby(page, 'jackpota')
    await expect(page.getByTestId('welcome-back-brief')).toHaveCount(0)
    await expect(page.getByTestId('style-series-rail')).toBeVisible({ timeout: 20_000 })
  })

  // R5 contract: a lapsed return WITH actionable content (resumable game +
  // gift) opens the brief on every target brand; dismissing restores the
  // rails. The old "game-first suppression" expectation predates R5.
  test('game-first Jackpota and MegaBonanza lapsed returns show the brief; dismiss restores rails', async ({
    page,
  }) => {
    for (const { brandId, gameCode, gameTitle } of [
      { brandId: 'jackpota', gameCode: 'enjoygaming_fire_express_2', gameTitle: 'Fire Express' },
      { brandId: 'megabonanza', gameCode: 'rp_69', gameTitle: 'Mighty Wolf' },
    ] as const) {
      await seed(page, {
        brandId,
        lastSeenDaysAgo: 25,
        withLastGame: { code: gameCode, title: gameTitle },
      })
      await gotoLobby(page, brandId)
      await dismissTownEventAnnounce(page)

      const brief = page.getByTestId('welcome-back-brief')
      await expect(brief).toBeVisible({ timeout: 20_000 })
      await expect(brief).toContainText(`Resume ${gameTitle}`)

      await page.getByTestId('welcome-back-dismiss').click()
      await expect(page.getByTestId('style-series-rail')).toBeVisible({ timeout: 20_000 })
      if (brandId === 'jackpota') {
        await expect(page.getByTestId('play-pace-card')).toBeVisible({ timeout: 20_000 })
      } else {
        // MB session tools live off-lobby (drawer/exit prompt); the lobby
        // meta accents return instead.
        await expect(page.getByTestId('frontier-journal-tile')).toBeVisible({ timeout: 20_000 })
      }
    }
  })
})
