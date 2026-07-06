import { cp, mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { expect, test, type Page } from '@playwright/test'
import sharp from 'sharp'

const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR ?? join('screenshots', 'profile-identity')
const RUNTIME_SCREENSHOT_DIR = join(tmpdir(), 'chain-offer-mock-profile-identity', String(process.pid))

// Jackpota renders the standard identity card on /profile. MegaBonanza's
// /profile is now the shippable MVP (no light-tower identity card); its
// gamified prototype is covered by _mb-audit.spec.ts via /new-profile.
const TARGETS = [{ brand: 'jackpota', deviceId: 'iphone-se', presentation: 'standard' }] as const

type TargetBrand = (typeof TARGETS)[number]['brand']

async function seedPhoneSize(page: Page, deviceId: string) {
  await page.addInitScript((id) => {
    localStorage.clear()
    localStorage.setItem(
      'demo-ui-layout',
      JSON.stringify({ state: { viewportMode: 'device', selectedDeviceId: id }, version: 0 }),
    )
  }, deviceId)
}

async function openProfile(page: Page, brand: TargetBrand, deviceId: string) {
  await seedPhoneSize(page, deviceId)
  await page.setViewportSize({ width: 1280, height: 920 })
  await page.goto(`/profile?m=fe&b=${brand}&lp=0&rp=0`, { waitUntil: 'domcontentloaded' })
  await expect(page.locator(`[data-app][data-brand="${brand}"]`)).toBeVisible({ timeout: 20_000 })
  await expect(page.getByTestId('player-identity-card')).toBeVisible({ timeout: 20_000 })
  await page.waitForFunction(() => document.fonts?.status === 'loaded')
  await page.waitForFunction(() =>
    [...document.querySelectorAll('.profile-gamification__avatar-shell img')].every((image) => {
      const htmlImage = image as HTMLImageElement
      return htmlImage.complete && htmlImage.naturalWidth > 0
    }),
  )
}

async function scrollPhone(page: Page, top: number) {
  await page.locator('[data-app-scroll]').evaluate((element, scrollTop) => {
    element.scrollTop = scrollTop
  }, top)
  await page.waitForTimeout(220)
}

async function screenshotViewport(page: Page, name: string) {
  await mkdir(RUNTIME_SCREENSHOT_DIR, { recursive: true })
  const viewport = page.locator('.app-scaler').first()
  await expect(viewport).toBeVisible({ timeout: 20_000 })
  await page.waitForTimeout(250)

  const box = await viewport.boundingBox()
  if (!box) throw new Error(`Missing app-scaler box for ${name}`)

  const buffer = await page.screenshot({ clip: box, animations: 'allow' })
  const stats = await sharp(buffer).stats()
  const colorRange = Math.max(...stats.channels.slice(0, 3).map((channel) => channel.max - channel.min))
  expect(colorRange).toBeGreaterThan(24)
  await writeFile(`${RUNTIME_SCREENSHOT_DIR}/${name}.png`, buffer)
}

async function assertNoBrowserErrors(page: Page, run: () => Promise<void>) {
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error) => {
    errors.push(`PAGE ERROR: ${error.message}`)
  })

  await run()

  expect(errors).toEqual([])
}

test.describe('profile identity card', () => {
  test.describe.configure({ mode: 'serial' })
  test.setTimeout(90_000)

  test.afterAll(async () => {
    await mkdir(RUNTIME_SCREENSHOT_DIR, { recursive: true })
    await mkdir(SCREENSHOT_DIR, { recursive: true })
    await cp(RUNTIME_SCREENSHOT_DIR, SCREENSHOT_DIR, { recursive: true })
  })

  for (const target of TARGETS) {
    test(`renders and scroll-checks ${target.brand} (${target.presentation}) on ${target.deviceId}`, async ({
      page,
    }) => {
      await assertNoBrowserErrors(page, async () => {
        await openProfile(page, target.brand, target.deviceId)

        const basics = page.getByTestId('profile-basics')
        await expect(basics).toBeVisible()
        await expect(page.getByTestId('achievement-preview')).toBeVisible()

        // Standard mode: action rows incl. collections and prize trail
        await expect(basics).toContainText('Build your hotlist')
        await expect(basics).toContainText('Ready to play')
        await expect(page.getByTestId('profile-collections-open')).toBeVisible()

        await screenshotViewport(page, `profile-identity-${target.brand}-${target.deviceId}-top`)

        await scrollPhone(page, 320)
        await expect(page.getByTestId('profile-account-status-open')).toBeVisible()
        await screenshotViewport(page, `profile-identity-${target.brand}-${target.deviceId}-scrolled`)
      })
    })
  }
})
