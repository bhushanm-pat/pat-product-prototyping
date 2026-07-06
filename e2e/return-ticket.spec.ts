import { expect, test, type Page } from '@playwright/test'
import { dismissTownEventAnnounce, openApp, waitForApp } from './helpers'

const DAY_MS = 86_400_000
const RETURN_TICKET_LOBBY_BRANDS = ['spindoo', 'ace'] as const
const GAME_FIRST_LOBBY_BRANDS = ['megabonanza', 'jackpota'] as const

async function gotoLobby(page: Page, brand: string) {
  await openApp(page, `/home?b=${brand}`, { brand })
}

async function makeReturnTicketReady(page: Page, brandId: string) {
  await page.evaluate(
    ({ brand }) => {
      const raw = window.localStorage.getItem('return-ticket-state')
      if (!raw) throw new Error('Missing return ticket state')

      const payload = JSON.parse(raw) as {
        state?: { ticketsByBrand?: Record<string, { dueAt: number; fulfilledAt: number | null }> }
      }
      const ticket = payload.state?.ticketsByBrand?.[brand]
      if (!ticket) throw new Error(`Missing ${brand} ticket`)

      ticket.dueAt = Date.now() - 1_000
      ticket.fulfilledAt = null
      window.localStorage.setItem('return-ticket-state', JSON.stringify(payload))
    },
    { brand: brandId },
  )
}

async function seedWelcomeBack(page: Page, brandId: string) {
  const now = Date.now()
  await page.addInitScript(
    ({ brand, lastSeenAt }) => {
      window.localStorage.setItem(
        'welcome-back-state',
        JSON.stringify({
          state: {
            brands: {
              [brand]: { lastSeenAt, episode: null },
            },
          },
          version: 1,
        }),
      )
      window.localStorage.setItem(
        'last-game-reentry-state',
        JSON.stringify({
          state: {
            lastGamesByBrand: {
              [brand]: {
                game: { code: 'oa_power_sun', title: 'Power Sun', supplierCode: 'mock' },
                lineCount: 9,
                betPerLine: 0.25,
                totalBet: 2.25,
                spinsLeft: 40,
                spinCount: 12,
                lastWinAmount: 18,
                lastPlayedAt: lastSeenAt,
                fueledAt: null,
              },
            },
          },
          version: 0,
        }),
      )
    },
    { brand: brandId, lastSeenAt: now - 5 * DAY_MS },
  )
}

test.describe('Return Ticket', () => {
  test('renders on B2-style legacy brands and stays hidden on game-first brands and PlayFame', async ({ page }) => {
    for (const brand of RETURN_TICKET_LOBBY_BRANDS) {
      await gotoLobby(page, brand)
      await expect(page.getByTestId('return-ticket-card')).toBeVisible({ timeout: 20_000 })
      await expect(page.getByTestId('return-ticket-option-daily-bonus')).toBeVisible()
    }

    for (const brand of GAME_FIRST_LOBBY_BRANDS) {
      await gotoLobby(page, brand)
      await expect(page.getByTestId('return-ticket-card')).toHaveCount(0)
    }

    await gotoLobby(page, 'playfame')
    await expect(page.getByTestId('return-ticket-card')).toHaveCount(0)
  })

  test('MegaBonanza plans the next visit at session exit, never in the lobby', async ({ page }) => {
    // Play first: the exit prompt only fires after real play this visit
    await openApp(page, '/game/rp_69?b=megabonanza', { brand: 'megabonanza' })
    await page.getByTestId('mbgame-header-home-link').click()
    await expect(page.getByTestId('mbbottom-bar-navigation')).toBeVisible({ timeout: 10_000 })
    await dismissTownEventAnnounce(page)

    const prompt = page.getByTestId('return-ticket-exit-prompt')
    await expect(prompt).toBeVisible({ timeout: 10_000 })

    // Plan inside the prompt, then close it
    await prompt.getByTestId('return-ticket-option-last-game').click()
    await expect(prompt.getByText('Next visit is set')).toBeVisible()
    await page.getByTestId('modal-close-modal').click()
    await expect(page.getByTestId('return-ticket-exit-prompt')).toHaveCount(0)

    // Once per session: another game → lobby round trip stays quiet
    await openApp(page, '/game/rp_708?b=megabonanza', { brand: 'megabonanza' })
    await page.getByTestId('mbgame-header-home-link').click()
    await expect(page.getByTestId('mbbottom-bar-navigation')).toBeVisible({ timeout: 10_000 })
    await expect(page.getByTestId('return-ticket-exit-prompt')).toHaveCount(0)

    // And the lobby itself never carries the planner card
    await expect(page.getByTestId('return-ticket-card')).toHaveCount(0)
  })

  test('plans daily bonus ticket, restores ready state, and opens existing dialog', async ({ page }) => {
    await gotoLobby(page, 'spindoo')

    await page.getByTestId('return-ticket-option-daily-bonus').click()
    await expect(page.getByText('Next visit is set')).toBeVisible()

    await makeReturnTicketReady(page, 'spindoo')
    await page.reload({ waitUntil: 'domcontentloaded' })
    await waitForApp(page, 'spindoo')

    await expect(page.getByText('Return ticket ready')).toBeVisible()
    await page.getByTestId('return-ticket-ready-cta').click()

    await expect(page.getByTestId('daily-bonus-dialog-claim')).toBeVisible({ timeout: 10_000 })
    const fulfilledAt = await page.evaluate(() => {
      const raw = window.localStorage.getItem('return-ticket-state')
      if (!raw) return null
      const payload = JSON.parse(raw) as {
        state?: { ticketsByBrand?: { spindoo?: { fulfilledAt: number | null } } }
      }
      return payload.state?.ticketsByBrand?.spindoo?.fulfilledAt ?? null
    })
    expect(fulfilledAt).not.toBeNull()

    await page.getByTestId('modal-close-modal').click()
    await expect(page.getByTestId('return-ticket-option-daily-bonus')).toBeVisible()
  })

  test('Welcome Back owns the rail stack when active', async ({ page }) => {
    await seedWelcomeBack(page, 'spindoo')
    await gotoLobby(page, 'spindoo')

    await expect(page.getByTestId('welcome-back-brief')).toBeVisible({ timeout: 20_000 })
    await expect(page.getByTestId('return-ticket-card')).toHaveCount(0)
  })
})
