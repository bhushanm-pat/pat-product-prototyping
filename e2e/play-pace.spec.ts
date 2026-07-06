import { expect, test, type Page } from '@playwright/test'
import { dismissTownEventAnnounce, openApp } from './helpers'

async function gotoLobby(page: Page, brand: string) {
  await openApp(page, `/home?b=${brand}`, { brand })
}

test.describe('Play Pace', () => {
  test('lives in the MB sidebar drawer, not the lobby, and stays hidden on PlayFame', async ({ page }) => {
    await gotoLobby(page, 'megabonanza')
    await dismissTownEventAnnounce(page)

    // Session bookkeeping moved out of the conversion lobby (2026-06-11):
    // the card exists only inside the (closed) drawer, hidden until opened
    await expect(page.getByTestId('play-pace-card')).toBeHidden()

    await page.getByTestId('mbbottom-bar-menu').click()
    await expect(page.getByTestId('play-pace-card')).toBeVisible({ timeout: 20_000 })
    await expect(page.getByTestId('play-pace-card')).toContainText('Current visit')
    await expect(page.getByTestId('play-pace-card')).not.toContainText(/buy|redeem|odds|loss|win/i)

    await gotoLobby(page, 'playfame')
    await expect(page.getByTestId('play-pace-card')).toHaveCount(0)
  })

  test('tracks same-session game visits and resets current-brand facts', async ({ page }) => {
    await openApp(page, '/game/oa_power_sun?b=spindoo', { brand: 'spindoo' })

    await page.getByTestId('spindoo-game-header-home-link').click()
    await page.waitForURL(/\/home/)

    const card = page.getByTestId('play-pace-card')
    await expect(card).toBeVisible({ timeout: 20_000 })
    await expect(page.getByTestId('play-pace-stat-games')).toContainText('1')

    await page.getByTestId('play-pace-reset').click()
    await expect(page.getByTestId('play-pace-stat-games')).toContainText('0')
  })

  test('routes to existing neutral account surfaces', async ({ page }) => {
    await gotoLobby(page, 'ace')

    await page.getByTestId('play-pace-safety').click()
    await expect(page).toHaveURL(/\/player-safety\?b=ace/)
    await expect(page.getByTestId('player-safety-page')).toBeVisible({ timeout: 20_000 })

    await gotoLobby(page, 'ace')
    await page.getByTestId('play-pace-history').click()
    await expect(page).toHaveURL(/\/transactions\?b=ace/)
    await expect(page.getByTestId('transactions-page')).toBeVisible({ timeout: 20_000 })
  })
})
