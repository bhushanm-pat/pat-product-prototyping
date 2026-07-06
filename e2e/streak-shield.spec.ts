import { expect, test, type Page } from '@playwright/test'
import { openApp, waitForApp } from './helpers'

const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR ?? 'screenshots/streak-shield'

/** Resolves the brain store module inside the app bundle (same Vite instance). */
async function brain(page: Page, action: 'advanceDay' | 'reset' | 'reconcile') {
  await page.evaluate(async (name) => {
    const mod = (await import('/src/app/stores/features/prototypes/useStreakShieldStore.ts')) as {
      useStreakShieldStore: {
        getState: () => Record<'advanceDay' | 'reset' | 'reconcile', () => void>
      }
    }
    mod.useStreakShieldStore.getState()[name]()
  }, action)
}

async function seedPosition(page: Page, position: number) {
  await page.evaluate(async (pos) => {
    const shieldMod = (await import('/src/app/stores/features/prototypes/useStreakShieldStore.ts')) as {
      useStreakShieldStore: { setState: (s: object) => void }
    }
    const hostMod = (await import('/src/app/stores/features/useDailyBonusStore.ts')) as {
      useDailyBonusStore: { setState: (s: object) => void }
    }
    shieldMod.useStreakShieldStore.setState({ streakPosition: pos, adopted: true })
    hostMod.useDailyBonusStore.setState({ currentStreak: pos, canClaim: true, hasClaimed: false })
  }, position)
}

async function openDailyDialog(page: Page) {
  await page.evaluate(async () => {
    const mod = (await import('/src/app/stores/core/useUIStore.ts')) as {
      useUIStore: { getState: () => { openDialog: (name: string) => void } }
    }
    mod.useUIStore.getState().openDialog('dailyBonus')
  })
  await expect(page.getByTestId('modal-backdrop-click').last()).toHaveCSS('opacity', '1', { timeout: 5_000 })
}

async function claimDailyReward(page: Page) {
  await page.waitForSelector('[data-testid="jp-daily-login-claim"], [data-testid="daily-bonus-dialog-claim"]', {
    timeout: 10_000,
  })
  if ((await page.getByTestId('jp-daily-login-claim').count()) > 0) {
    await page.getByTestId('jp-daily-login-claim').click({ force: true })
    return
  }

  await page.getByTestId('daily-bonus-dialog-claim').click()
}

async function expectDailyClaimVisible(page: Page) {
  if ((await page.getByTestId('jp-daily-login').count()) > 0) {
    await expect(page.getByTestId('jp-daily-login-claim')).toBeVisible({ timeout: 5_000 })
    return
  }

  await expect(page.getByTestId('daily-bonus-dialog-claim')).toBeVisible({ timeout: 5_000 })
}

async function gotoLobby(page: Page, brandId: string) {
  await openApp(page, `/home?b=${brandId}`, { brand: brandId, timeout: 15_000 })
}

function status(page: Page) {
  return page.getByTestId('streak-shield-status')
}

test.describe('Streak Shield', () => {
  test('MB shop entry opens the daily-login view; the integrated shield shows the confirm line on claim', async ({
    page,
  }) => {
    await openApp(page, '/shop?b=megabonanza', { brand: 'megabonanza', timeout: 15_000 })

    // MegaBonanza now opens its bespoke daily-login view, with the shield band integrated.
    await page.getByTestId('mbsf-daily-entry').click()
    await expect(page.getByTestId('mb-daily-login')).toBeVisible({ timeout: 10_000 })
    await expect(page.getByTestId('modal-backdrop-click').last()).toHaveCSS('opacity', '1', { timeout: 5_000 })
    await expect(page.getByTestId('streak-shield-strip')).toBeVisible()
    await expect(status(page)).toHaveAttribute('data-state', 'forging')
    await expect(page.getByTestId('streak-shield-subtitle')).toContainText('covers 1 missed day')
    await page.screenshot({ path: `${SCREENSHOT_DIR}/mb-view-forging.png`, fullPage: false })

    const gcBefore = await page.evaluate(async () => {
      const mod = (await import('/src/app/stores/core/useWalletStore.ts')) as {
        useWalletStore: { getState: () => { gc: number } }
      }
      return mod.useWalletStore.getState().gc
    })

    // The breathing CLAIM CTA never settles for the stability check — force past it.
    await page.getByTestId('mb-daily-login-claim').click({ force: true })
    await expect(status(page)).toHaveAttribute('data-state', 'confirm')
    await expect(status(page)).toContainText('Day 3 reward added: 500 GC')
    await page.screenshot({ path: `${SCREENSHOT_DIR}/mb-view-confirm.png`, fullPage: false })

    const gcAfter = await page.evaluate(async () => {
      const mod = (await import('/src/app/stores/core/useWalletStore.ts')) as {
        useWalletStore: { getState: () => { gc: number } }
      }
      return mod.useWalletStore.getState().gc
    })
    // MegaBonanza day-3 ladder entry pays 500 GC (plus 0.25 Free SC).
    expect(gcAfter - gcBefore).toBe(500)
  })

  test('three consecutive claims forge the shield and notify the inbox', async ({ page }) => {
    await gotoLobby(page, 'jackpota')
    await openDailyDialog(page)

    for (let i = 0; i < 3; i++) {
      await claimDailyReward(page)
      if (i < 2) {
        await brain(page, 'advanceDay')
        await expectDailyClaimVisible(page)
      }
    }

    // Confirm line owns the status slot for 4s, then the armed state lands.
    await expect(status(page)).toHaveAttribute('data-state', 'armed', { timeout: 8_000 })
    await expect(status(page)).toContainText(/protecting your \d-day streak/)
    await expect(page.getByTestId('streak-shield-pips')).toHaveCount(0)
    await page.screenshot({ path: `${SCREENSHOT_DIR}/jackpota-armed.png`, fullPage: false })

    const forgeNotification = await page.evaluate(async () => {
      const mod = (await import('/src/app/stores/features/useInboxStore.ts')) as {
        useInboxStore: { getState: () => { notifications: Array<{ type: string; data: { kind?: string } }> } }
      }
      return mod.useInboxStore
        .getState()
        .notifications.some((n) => n.type === 'streak_shield' && n.data.kind === 'forge')
    })
    expect(forgeNotification).toBe(true)

    // The forge notification renders in the inbox and deep-links back here.
    await page.keyboard.press('Escape')
    await expect(page.getByTestId('jp-daily-login')).not.toBeVisible({ timeout: 5_000 })
    await page.evaluate(async () => {
      const mod = (await import('/src/app/stores/features/useInboxStore.ts')) as {
        useInboxStore: { getState: () => { openInbox: () => void } }
      }
      mod.useInboxStore.getState().openInbox()
    })
    await expect(page.getByRole('heading', { name: 'Shield forged' })).toBeVisible({ timeout: 10_000 })
    await expect(page.getByTestId('modal-backdrop-click').last()).toHaveCSS('opacity', '1', { timeout: 5_000 })
    await page.screenshot({ path: `${SCREENSHOT_DIR}/jackpota-inbox-forge.png`, fullPage: false })

    await page.getByRole('heading', { name: 'Shield forged' }).click()
    await expect(page.getByTestId('jp-daily-login')).toBeVisible({ timeout: 10_000 })
  })

  test('one missed day spends the shield: save moment, preserved position, claimable day', async ({ page }) => {
    await gotoLobby(page, 'jackpota')
    await openDailyDialog(page)

    for (let i = 0; i < 3; i++) {
      await claimDailyReward(page)
      await brain(page, 'advanceDay')
      if (i < 2) await expectDailyClaimVisible(page)
    }
    // One full missed day on top of the post-claim advance.
    await brain(page, 'advanceDay')

    await expect(status(page)).toHaveAttribute('data-state', 'save', { timeout: 8_000 })
    await expect(status(page)).toContainText('held your streak')
    await expect(page.getByTestId('streak-shield-subtitle')).toContainText('Shield spent')
    await page.screenshot({ path: `${SCREENSHOT_DIR}/jackpota-save.png`, fullPage: false })

    const saveNotification = await page.evaluate(async () => {
      const mod = (await import('/src/app/stores/features/useInboxStore.ts')) as {
        useInboxStore: {
          getState: () => { notifications: Array<{ type: string; data: { kind?: string; description?: string } }> }
        }
      }
      const note = mod.useInboxStore
        .getState()
        .notifications.find((n) => n.type === 'streak_shield' && n.data.kind === 'save')
      return note?.data.description ?? null
    })
    expect(saveNotification).toContain('safe at day')

    // The preserved day is claimable right now.
    await expectDailyClaimVisible(page)
    await claimDailyReward(page)
    await expect(status(page)).toHaveAttribute('data-state', 'confirm')
  })

  test('a longer gap breaks the streak with the neutral reset prefix', async ({ page }) => {
    await gotoLobby(page, 'jackpota')
    await openDailyDialog(page)

    await claimDailyReward(page)
    await brain(page, 'advanceDay')
    await brain(page, 'advanceDay')
    await brain(page, 'advanceDay')

    await expect(status(page)).toHaveAttribute('data-state', 'forging', { timeout: 8_000 })
    await expect(page.getByTestId('streak-shield-reset-prefix')).toContainText('Streak reset.')
    await expect(page.getByTestId('streak-shield-subtitle')).toContainText('Start a new shield today.')
    await page.screenshot({ path: `${SCREENSHOT_DIR}/jackpota-reset-prefix.png`, fullPage: false })
  })

  test('day-6 claim grants free spins; CTA closes the daily dialog and opens Free Spins', async ({ page }) => {
    await gotoLobby(page, 'jackpota')
    await seedPosition(page, 6)
    await openDailyDialog(page)

    await claimDailyReward(page)
    await expect(status(page)).toContainText('Free Spins added')
    await expect(page.getByTestId('streak-shield-fs-cta')).toBeVisible()
    await page.screenshot({ path: `${SCREENSHOT_DIR}/jackpota-fs-cta.png`, fullPage: false })

    // Discoverability: the CTA outlives the 4s confirm swap — it stays in the
    // subtitle slot while the daily FS offer is pending.
    await page.waitForTimeout(4_500)
    await expect(status(page)).not.toContainText('Free Spins added')
    await expect(page.getByTestId('streak-shield-fs-cta')).toBeVisible()

    await page.getByTestId('streak-shield-fs-cta').click()
    await expect(page.getByTestId('jp-daily-login')).not.toBeVisible({ timeout: 5_000 })
    await expect(page.getByText(/free spins/i).first()).toBeVisible({ timeout: 10_000 })
    // No stray icon svgs leak into the Free Spins content — the shared Modal
    // close button (a lucide <X> svg) is the only expected svg.
    const fsContent = page.getByTestId('modal-content').last()
    const fsSvgTotal = await fsContent.locator('svg').count()
    const fsCloseSvg = await fsContent.getByTestId('modal-close-modal').locator('svg').count()
    expect(fsSvgTotal - fsCloseSvg).toBe(0)
  })

  test('day-7 rollover cannot re-arm a same-day claim', async ({ page }) => {
    await gotoLobby(page, 'jackpota')
    await seedPosition(page, 7)
    await openDailyDialog(page)

    await claimDailyReward(page)
    await expect(status(page)).toHaveAttribute('data-state', 'week-complete', { timeout: 8_000 })
    await expect(page.getByTestId('streak-shield-subtitle')).toContainText('New week starts tomorrow.')
    await expect(page.getByTestId('streak-shield-pips')).toHaveCount(0)

    // The host setTimeout fires after 2s; the brain subscription must win.
    await page.waitForTimeout(2_600)
    await expect(page.getByTestId('jp-daily-login-claim')).toHaveCount(0)
    await expect(status(page)).toHaveAttribute('data-state', 'week-complete')
    await page.screenshot({ path: `${SCREENSHOT_DIR}/jackpota-week-complete.png`, fullPage: false })
  })

  test('the claimed day survives a reload (brain rehydrates the dateless host)', async ({ page }) => {
    await gotoLobby(page, 'jackpota')
    await openDailyDialog(page)
    await claimDailyReward(page)
    await expect(status(page)).toHaveAttribute('data-state', 'confirm')

    await page.reload({ waitUntil: 'domcontentloaded' })
    await waitForApp(page, 'jackpota', { timeout: 15_000 })
    await openDailyDialog(page)

    await expect(page.getByTestId('jp-daily-login-claim')).toHaveCount(0)
    const hostState = await page.evaluate(async () => {
      const mod = (await import('/src/app/stores/features/useDailyBonusStore.ts')) as {
        useDailyBonusStore: { getState: () => { currentStreak: number; hasClaimed: boolean } }
      }
      return mod.useDailyBonusStore.getState()
    })
    expect(hostState.currentStreak).toBe(4)
    expect(hostState.hasClaimed).toBe(true)
  })

  test('playfame keeps a strip-free dialog while claims still grant (façade repair)', async ({ page }) => {
    await gotoLobby(page, 'playfame')
    await openDailyDialog(page)

    await expect(page.getByTestId('streak-shield-strip')).toHaveCount(0)

    const gcBefore = await page.evaluate(async () => {
      const mod = (await import('/src/app/stores/core/useWalletStore.ts')) as {
        useWalletStore: { getState: () => { gc: number } }
      }
      return mod.useWalletStore.getState().gc
    })
    await page.getByTestId('daily-bonus-dialog-claim').click()
    const gcAfter = await page.evaluate(async () => {
      const mod = (await import('/src/app/stores/core/useWalletStore.ts')) as {
        useWalletStore: { getState: () => { gc: number } }
      }
      return mod.useWalletStore.getState().gc
    })
    expect(gcAfter - gcBefore).toBe(10_000)
  })

  test('brand parity: the strip renders with ace and spindoo brand chrome', async ({ page }) => {
    await gotoLobby(page, 'ace')
    await openDailyDialog(page)
    await expect(page.getByTestId('streak-shield-strip')).toBeVisible()
    await page.screenshot({ path: `${SCREENSHOT_DIR}/ace-forging.png`, fullPage: false })

    await gotoLobby(page, 'spindoo')
    await openDailyDialog(page)
    await expect(page.getByTestId('streak-shield-strip')).toBeVisible()
    await page.screenshot({ path: `${SCREENSHOT_DIR}/spindoo-forging.png`, fullPage: false })
  })
})
