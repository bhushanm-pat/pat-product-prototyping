import { expect, test, type Page } from '@playwright/test'
import { openApp } from './helpers'

const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR ?? 'screenshots/style-series'
const DAY_MS = 86_400_000

/** Mirrors styleSeries.getUtcDayIndex (Mon=0). */
function utcDayIndex(date: Date): number {
  return (date.getUTCDay() + 6) % 7
}

/** Mirrors styleSeries.getWeekKey (ISO week, UTC). */
function weekKeyOf(date: Date): string {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))
  d.setUTCDate(d.getUTCDate() - utcDayIndex(d) + 3)
  const isoYear = d.getUTCFullYear()
  const firstThursday = new Date(Date.UTC(isoYear, 0, 4))
  firstThursday.setUTCDate(firstThursday.getUTCDate() - utcDayIndex(firstThursday) + 3)
  const week = 1 + Math.round((d.getTime() - firstThursday.getTime()) / (7 * DAY_MS))
  return `${String(isoYear)}-W${String(week).padStart(2, '0')}`
}

/** Returns the UTC midnight of the next Monday at least `minDays` ahead. */
function futureMonday(minDays: number): Date {
  const base = new Date(Date.now() + minDays * DAY_MS)
  const day = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate()))
  while (utcDayIndex(day) !== 0) day.setUTCDate(day.getUTCDate() + 1)
  return day
}

interface SeedBrandState {
  weekKey: string
  qualified: boolean
  status: 'invited' | 'joined' | 'declined'
  todayPoints: number
  todayDayIndex: number
  results: Array<{
    dayIndex: number
    deckId: string
    points: number
    placement: number | null
    seriesPoints: number
    prizeGC: number
    prizePack: string | null
  }>
  settledThroughDay: number
  seriesOutcome: null
  unseenStageResults: number[]
  unseenSeriesOutcome: boolean
}

async function seedSeries(page: Page, brands: Record<string, SeedBrandState>, dayOffsetMs: number) {
  await page.addInitScript(
    ({ payload }) => {
      window.localStorage.setItem('style-series-state', payload)
    },
    { payload: JSON.stringify({ state: { brands, dayOffsetMs }, version: 1 }) },
  )
}

function baseBrandState(overrides: Partial<SeedBrandState>): SeedBrandState {
  return {
    weekKey: weekKeyOf(new Date()),
    qualified: true,
    status: 'invited',
    todayPoints: 0,
    todayDayIndex: utcDayIndex(new Date()),
    results: [],
    settledThroughDay: -1,
    seriesOutcome: null,
    unseenStageResults: [],
    unseenSeriesOutcome: false,
    ...overrides,
  }
}

async function gotoLobby(page: Page, brand: string) {
  await openApp(page, `/home?b=${brand}`, { brand })
}

/** Waits for the modal entrance animation to finish before screenshots. */
async function modalSettled(page: Page) {
  await expect(page.getByTestId('modal-backdrop-click').last()).toHaveCSS('opacity', '1', { timeout: 5_000 })
}

test.describe('Style Series', () => {
  test('suppresses everything for unqualified players, discloses the rule on promotions', async ({ page }) => {
    await seedSeries(page, { jackpota: baseBrandState({ qualified: false }) }, 0)
    await gotoLobby(page, 'jackpota')

    await expect(page.getByTestId('style-series-rail')).toHaveCount(0)

    await page.goto('/promotions?b=jackpota', { waitUntil: 'domcontentloaded' })
    const promo = page.getByTestId('style-series-promo-card')
    await expect(promo).toBeVisible()
    await expect(promo).toContainText('active 3 of the last 7 days')
    await expect(promo).toContainText('No purchase necessary')
    await expect(promo.getByTestId('style-series-promo-action')).toHaveCount(0)
    await promo.screenshot({ path: `${SCREENSHOT_DIR}/promo-unqualified-jackpota.png` })
  })

  test('never renders on playfame', async ({ page }) => {
    await gotoLobby(page, 'playfame')
    await expect(page.getByTestId('style-series-rail')).toHaveCount(0)
  })

  for (const brand of ['ace', 'spindoo', 'megabonanza'] as const) {
    test(`shows the invite rail on ${brand}`, async ({ page }) => {
      await gotoLobby(page, brand)
      const rail = page.getByTestId('style-series-rail')
      // First visit may pay Vite's on-demand transform for this brand's chunk.
      await expect(rail).toBeVisible({ timeout: 20_000 })
      await expect(rail).toContainText('invited')
      await expect(rail).toContainText('best 3 days')
      await rail.screenshot({ path: `${SCREENSHOT_DIR}/rail-invite-${brand}.png` })
    })
  }

  test('invite -> join -> week view -> live rail -> stage scoring on jackpota', async ({ page }) => {
    await gotoLobby(page, 'jackpota')

    // Invite state
    const rail = page.getByTestId('style-series-rail')
    await expect(rail).toBeVisible()
    await expect(rail).toContainText('Runs Mon–Sun')
    await rail.screenshot({ path: `${SCREENSHOT_DIR}/rail-invite-jackpota.png` })

    // Join opens the week view
    await page.getByTestId('style-series-rail-join').click()
    const dialog = page.getByTestId('style-series-dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog).toContainText('Your best 3 days land here')
    await expect(page.getByTestId('style-series-socket-0')).toBeVisible()
    await modalSettled(page)
    await page.screenshot({ path: `${SCREENSHOT_DIR}/dialog-week-jackpota.png` })

    // Stage leaderboard (subordinate view)
    await page.getByTestId('style-series-open-stage').click()
    await expect(page.getByTestId('style-series-dialog-stage')).toBeVisible()
    await expect(page.getByTestId('style-series-dialog-stage')).toContainText('Spin a stage game to enter')
    await modalSettled(page)
    await page.screenshot({ path: `${SCREENSHOT_DIR}/dialog-stage-jackpota.png` })

    // Ladder & rules: disclosed tables, GC/SC separate, free-entry note
    await page.getByTestId('style-series-back').click()
    await page.getByTestId('style-series-open-ladder').click()
    const ladder = page.getByTestId('style-series-dialog-ladder')
    await expect(ladder).toBeVisible()
    await expect(page.getByTestId('style-series-ladder-table')).toContainText('25 SC')
    await expect(ladder).toContainText('No purchase necessary')
    await expect(ladder).toContainText('best 3 days')
    await modalSettled(page)
    await page.screenshot({ path: `${SCREENSHOT_DIR}/dialog-ladder-jackpota.png` })
    await page.getByTestId('style-series-back').click()

    // Close dialog -> live rail with eligible games strip
    await page.keyboard.press('Escape')
    await expect(rail).toContainText('left')
    await expect(page.getByTestId('style-series-rail-games')).toBeVisible()
    await rail.screenshot({ path: `${SCREENSHOT_DIR}/rail-live-jackpota.png` })

    // Tap an eligible game from the rail -> clean game page (no series chrome)
    await page.getByTestId('style-series-rail-play').first().click()
    await expect(page).toHaveURL(/\/game\//)
    await expect(page.getByTestId('style-series-rail')).toHaveCount(0)

    // Spin, then return to the lobby: the rail carries today's points
    await page.getByTestId('slot-controls-spin').click()
    await expect(page.getByTestId('slot-controls-spin')).toHaveText('Spin', { timeout: 15_000 })
    await page.goto('/home?b=jackpota', { waitUntil: 'domcontentloaded' })
    await expect(page.getByTestId('style-series-rail-status')).toContainText('pts today', { timeout: 10_000 })
    await page.getByTestId('style-series-rail').screenshot({ path: `${SCREENSHOT_DIR}/rail-scoring-jackpota.png` })

    // Goal-gradient preview: live points project into the best-3 sockets.
    await page.getByTestId('style-series-rail-standings').click()
    await expect(page.getByTestId('style-series-replacement-preview')).toContainText('Today would fill a slot')
  })

  test('decline suppresses the rail; promotions offers rejoin', async ({ page }) => {
    await gotoLobby(page, 'jackpota')

    await page.getByTestId('style-series-rail-decline').click()
    await expect(page.getByTestId('style-series-rail')).toHaveCount(0)

    await page.goto('/promotions?b=jackpota', { waitUntil: 'domcontentloaded' })
    const promo = page.getByTestId('style-series-promo-card')
    await expect(promo).toContainText('You passed on this week')
    await promo.screenshot({ path: `${SCREENSHOT_DIR}/promo-declined-jackpota.png` })
    await promo.getByTestId('style-series-promo-action').click()
    await expect(page.getByTestId('style-series-dialog')).toBeVisible()

    await page.goto('/home?b=jackpota', { waitUntil: 'domcontentloaded' })
    await expect(page.getByTestId('style-series-rail')).toContainText('left')
  })

  test('dialog stage game launch preserves brand context', async ({ page }) => {
    await seedSeries(page, { jackpota: baseBrandState({ status: 'joined' }) }, 0)
    await gotoLobby(page, 'jackpota')

    await page.getByTestId('style-series-rail-standings').click()
    await expect(page.getByTestId('style-series-dialog-week')).toBeVisible()
    await page.getByTestId('style-series-dialog-play').first().click()

    await expect(page).toHaveURL(/\/game\/[^?]+\?b=jackpota/)
    await expect(page.getByTestId('style-series-rail')).toHaveCount(0)
  })

  test('banks an away-day stage and plays the results ceremony', async ({ page }) => {
    // Anchor on a deterministic future Wednesday so +1 day stays inside the week.
    const monday = futureMonday(8)
    const wednesday = new Date(monday.getTime() + 2 * DAY_MS + 10 * 3_600_000)
    const thursday = new Date(wednesday.getTime() + DAY_MS)

    await seedSeries(
      page,
      {
        jackpota: baseBrandState({
          weekKey: weekKeyOf(wednesday),
          status: 'joined',
          todayPoints: 1_000_000, // guaranteed 1st vs the bot field
          todayDayIndex: 2,
          settledThroughDay: 1,
        }),
      },
      thursday.getTime() - Date.now(),
    )
    await gotoLobby(page, 'jackpota')

    // Rail flips to results state (no entry popup)
    const rail = page.getByTestId('style-series-rail')
    await expect(rail).toContainText('Stage results ready')
    await rail.screenshot({ path: `${SCREENSHOT_DIR}/rail-results-jackpota.png` })

    await page.getByTestId('style-series-rail-results').click()
    const ceremony = page.getByTestId('style-series-ceremony')
    await expect(ceremony).toBeVisible()
    await expect(page.getByTestId('style-series-ceremony-stage-2')).toContainText('Finished #1')
    await expect(ceremony).toContainText('+5,000 GC')
    await expect(ceremony).toContainText('In your best 3')
    await modalSettled(page)
    await page.screenshot({ path: `${SCREENSHOT_DIR}/ceremony-stage-jackpota.png` })

    // Top-3 stage prize includes a pack -> open-pack path exists
    await expect(page.getByTestId('style-series-ceremony-open-pack')).toBeVisible()
    await page.getByTestId('style-series-ceremony-close').click()
    await expect(ceremony).toHaveCount(0)

    // Back on the live rail for the new day; banked placement counted
    await expect(rail).toContainText('left')
  })

  test('settles the week into the final ceremony and rolls a fresh invite', async ({ page }) => {
    const monday = futureMonday(8)
    const sunday = new Date(monday.getTime() - DAY_MS + 9 * 3_600_000)
    const nextTuesday = new Date(monday.getTime() + DAY_MS + 9 * 3_600_000)

    await seedSeries(
      page,
      {
        jackpota: baseBrandState({
          weekKey: weekKeyOf(sunday),
          status: 'joined',
          todayPoints: 1_000_000,
          todayDayIndex: 6,
          settledThroughDay: 5,
          results: [
            {
              dayIndex: 3,
              deckId: 'classic-chill',
              points: 5000,
              placement: 2,
              seriesPoints: 80,
              prizeGC: 2500,
              prizePack: 'basic',
            },
            {
              dayIndex: 4,
              deckId: 'big-features',
              points: 800,
              placement: 15,
              seriesPoints: 40,
              prizeGC: 0,
              prizePack: null,
            },
          ],
        }),
      },
      nextTuesday.getTime() - Date.now(),
    )
    await gotoLobby(page, 'jackpota')

    const rail = page.getByTestId('style-series-rail')
    await expect(rail).toContainText('Series final')
    await rail.screenshot({ path: `${SCREENSHOT_DIR}/rail-final-jackpota.png` })

    await page.getByTestId('style-series-rail-results').click()
    const finale = page.getByTestId('style-series-ceremony-finale')
    await expect(finale).toBeVisible()
    await expect(finale).toContainText('Best 3: 100 + 80 + 40 = 220')
    await modalSettled(page)
    await expect(finale).toHaveCSS('opacity', '1', { timeout: 5_000 })
    await page.screenshot({ path: `${SCREENSHOT_DIR}/ceremony-final-jackpota.png` })

    await page.getByTestId('style-series-ceremony-close').click()

    // Fresh week: rail returns to the invite state
    await expect(rail).toContainText('invited')
  })

  test('plays a compact multi-stage ceremony for several away days', async ({ page }) => {
    const monday = futureMonday(8)
    const friday = new Date(monday.getTime() + 4 * DAY_MS + 9 * 3_600_000)

    await seedSeries(
      page,
      {
        jackpota: baseBrandState({
          weekKey: weekKeyOf(friday),
          status: 'joined',
          todayDayIndex: 4,
          settledThroughDay: 3,
          results: [
            {
              dayIndex: 1,
              deckId: 'fast-spins',
              points: 9000,
              placement: 1,
              seriesPoints: 100,
              prizeGC: 5000,
              prizePack: 'basic',
            },
            {
              dayIndex: 2,
              deckId: 'fresh-drops',
              points: 2400,
              placement: 6,
              seriesPoints: 60,
              prizeGC: 1000,
              prizePack: null,
            },
            {
              dayIndex: 3,
              deckId: 'classic-chill',
              points: 700,
              placement: 14,
              seriesPoints: 40,
              prizeGC: 0,
              prizePack: null,
            },
          ],
          unseenStageResults: [1, 2, 3],
        }),
      },
      friday.getTime() - Date.now(),
    )
    await gotoLobby(page, 'jackpota')

    await page.getByTestId('style-series-rail-results').click()
    const ceremony = page.getByTestId('style-series-ceremony')
    await expect(ceremony).toBeVisible()
    await expect(page.getByTestId('style-series-ceremony-stage-1')).toContainText('Finished #1')
    await expect(page.getByTestId('style-series-ceremony-stage-2')).toContainText('Finished #6')
    await expect(page.getByTestId('style-series-ceremony-stage-3')).toContainText('Finished #14')
    await modalSettled(page)
    await page.screenshot({ path: `${SCREENSHOT_DIR}/ceremony-multistage-jackpota.png` })
  })

  test('mid-week join shows open days as opportunity, never deficit', async ({ page }) => {
    const monday = futureMonday(8)
    const thursday = new Date(monday.getTime() + 3 * DAY_MS + 12 * 3_600_000)

    await seedSeries(
      page,
      {
        jackpota: baseBrandState({
          weekKey: weekKeyOf(thursday),
          status: 'joined',
          todayDayIndex: 3,
          settledThroughDay: 2,
        }),
      },
      thursday.getTime() - Date.now(),
    )
    await gotoLobby(page, 'jackpota')

    await page.getByTestId('style-series-rail-standings').click()
    const dialog = page.getByTestId('style-series-dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog).toContainText('Your best 3 days land here')
    await expect(dialog).not.toContainText(/falling behind|missed|behind/i)
    await modalSettled(page)
    await page.screenshot({ path: `${SCREENSHOT_DIR}/dialog-midweek-jackpota.png` })
  })
})
