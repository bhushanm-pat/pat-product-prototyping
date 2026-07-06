import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import type { Page } from '@playwright/test'

/** Default mock phone viewport used by e2e specs. */
export const PHONE_VIEWPORT = { width: 390, height: 844 } as const

/** Brand ids that render a `[data-brand]` scope in the app shell. */
export type AppBrand = 'playfame' | 'jackpota' | 'megabonanza' | 'spindoo' | 'ace'

export interface WaitForAppOptions {
  /** Timeout for the readiness selector. Defaults to 10_000ms. */
  timeout?: number
}

export interface OpenAppOptions extends WaitForAppOptions {
  /** Brand id to wait for after navigation. */
  brand?: string
  /** Viewport to set before navigating. Defaults to the mock phone size. */
  viewport?: { width: number; height: number }
}

/**
 * Waits for the app shell to mount, optionally scoped to a brand.
 *
 * @param page - Playwright page.
 * @param brand - Optional brand id to scope the readiness selector.
 * @param options - Optional timeout override.
 */
export async function waitForApp(page: Page, brand?: string, options: WaitForAppOptions = {}) {
  const { timeout = 10_000 } = options
  const selector = brand ? `[data-app][data-brand="${brand}"]` : '[data-app]'
  await page.waitForSelector(selector, { timeout })
}

/**
 * Opens a URL with the standard spec shape: set viewport, navigate with
 * `waitUntil: 'domcontentloaded'`, then wait for the app shell.
 *
 * @param page - Playwright page.
 * @param url - Exact path + query to navigate to.
 * @param options - Optional brand, viewport, and timeout overrides.
 */
export async function openApp(page: Page, url: string, options: OpenAppOptions = {}): Promise<void> {
  const { brand, viewport = PHONE_VIEWPORT, timeout = 10_000 } = options
  await page.setViewportSize(viewport)
  await page.goto(url, { waitUntil: 'domcontentloaded' })
  await waitForApp(page, brand, { timeout })
}

/**
 * Captures a screenshot of the mock phone scaler after fonts settle.
 *
 * @param page - Playwright page.
 * @param dir - Output directory for the screenshot file.
 * @param name - File name without extension.
 */
export async function screenshotApp(page: Page, dir: string, name: string): Promise<void> {
  await mkdir(dir, { recursive: true })
  await page.waitForFunction(() => document.fonts.status === 'loaded')
  await page
    .locator('.app-scaler')
    .first()
    .screenshot({ path: join(dir, `${name}.png`) })
}

/**
 * Reads the live wallet balances from the running app store.
 *
 * @param page - Playwright page.
 * @returns Current wallet balances.
 */
export async function readWallet(page: Page): Promise<{ gc: number; sc: number }> {
  return page.evaluate(async () => {
    const modulePath = '/src/app/stores/core/useWalletStore.ts'
    const mod = (await import(/* @vite-ignore */ modulePath)) as {
      useWalletStore: { getState: () => { gc: number; sc: number } }
    }
    const { gc, sc } = mod.useWalletStore.getState()
    return { gc, sc }
  })
}

/**
 * Reads daily-bonus streak/claim state from the running app store.
 *
 * @param page - Playwright page.
 * @returns Current daily-bonus state.
 */
export async function readDailyBonusState(
  page: Page,
): Promise<{ canClaim: boolean; currentStreak: number; hasClaimed: boolean }> {
  return page.evaluate(async () => {
    const modulePath = '/src/app/stores/features/useDailyBonusStore.ts'
    const mod = (await import(/* @vite-ignore */ modulePath)) as {
      useDailyBonusStore: {
        getState: () => { currentStreak: number; hasClaimed: boolean; canClaim: boolean }
      }
    }
    const { currentStreak, hasClaimed, canClaim } = mod.useDailyBonusStore.getState()
    return { currentStreak, hasClaimed, canClaim }
  })
}

/**
 * Dismisses the MegaBonanza Town Event announce popup when it auto-opens.
 *
 * @param page - Playwright page.
 */
export async function dismissTownEventAnnounce(page: Page): Promise<void> {
  const later = page.getByTestId('town-event-announce-later')
  try {
    await later.click({ timeout: 2_000 })
  } catch {
    // Popup did not open; nothing to dismiss.
  }
}
