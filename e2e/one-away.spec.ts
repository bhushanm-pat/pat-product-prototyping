import { expect, test, type Page } from '@playwright/test'
import { screenshotApp as captureApp } from './helpers'

const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR ?? 'screenshots/one-away'

async function openApp(page: Page, brand: string) {
  await page.setViewportSize({ width: 1280, height: 920 })
  await page.goto(`/shop?m=fe&b=${brand}&lp=0&rp=0&w=390&vm=fixed`, { waitUntil: 'domcontentloaded' })
  await expect(page.locator('.shop-new-page')).toBeVisible({ timeout: 20_000 })
}

/**
 * Seeds the active album so exactly `leaveUnowned` cards are unowned, then
 * opens a 1-card cheater pack (guarantees one new card -> deterministic
 * crossing kind). Returns the album id.
 */
async function seedAndOpenCheaterPack(page: Page, leaveUnowned: number): Promise<string> {
  return page.evaluate(async (unowned) => {
    const albumMod = (await import('/src/app/stores/albums/useAlbumStore.ts')) as {
      useAlbumStore: {
        getState: () => {
          albums: { id: string; status: string; sets: { id: string; cards: { id: string }[] }[] }[]
          ownedCards: Map<string, { cardId: string; count: number; isNew: boolean }>
        }
        setState: (s: object) => void
      }
      selectActiveAlbumForBrand: (
        albums: { id: string; status: string; sets: { id: string; cards: { id: string }[] }[] }[],
        brandId: string,
      ) => { id: string; status: string; sets: { id: string; cards: { id: string }[] }[] } | undefined
    }
    const brandMod = (await import('/src/app/brands/brandStore.ts')) as {
      useBrandStore: { getState: () => { activeBrandId: string } }
    }
    const packMod = (await import('/src/app/stores/cards/useCardPackStore.ts')) as {
      useCardPackStore: {
        getState: () => { addAndOpenPack: (t: string, n?: number) => void }
        setState: (s: object) => void
      }
    }

    const state = albumMod.useAlbumStore.getState()
    const active = albumMod.selectActiveAlbumForBrand(state.albums, brandMod.useBrandStore.getState().activeBrandId)
    if (!active) throw new Error('no active album')

    const newOwned = new Map(state.ownedCards)
    const allCards = active.sets.flatMap((s) => s.cards)
    for (const [i, card] of allCards.entries()) {
      if (i < allCards.length - unowned) {
        newOwned.set(card.id, { cardId: card.id, count: 1, isNew: false })
      } else {
        newOwned.delete(card.id)
      }
    }
    albumMod.useAlbumStore.setState({ ownedCards: newOwned, claimedSets: new Set() })
    packMod.useCardPackStore.setState({ queue: [], sessionCrossings: [], activePack: null, phase: 'closed' })
    packMod.useCardPackStore.getState().addAndOpenPack('cheater', 1)
    return active.id
  }, leaveUnowned)
}

async function openAndCollect(page: Page) {
  const openButton = page.getByTestId('card-pack-dialog-open')
  await expect(openButton).toBeVisible({ timeout: 10_000 })
  await openButton.click()

  const collectButton = page.getByTestId('card-reveal-collect')
  await expect(collectButton).toBeVisible({ timeout: 20_000 })
  await collectButton.click()
}

async function screenshotApp(page: Page, name: string) {
  await captureApp(page, SCREENSHOT_DIR, name)
}

test.describe('One Away pack-session outro', () => {
  test('Jackpota: completing a set shows the outro and claims inline', async ({ page }) => {
    await openApp(page, 'jackpota')
    await seedAndOpenCheaterPack(page, 1)
    await openAndCollect(page)

    const outro = page.getByTestId('pack-outro')
    await expect(outro).toBeVisible({ timeout: 10_000 })
    await expect(outro.locator('h2')).toHaveText('Set complete!')
    const completedRow = page.getByTestId('pack-outro-completed-row')
    await expect(completedRow).toHaveCount(1)
    await expect(page.getByTestId('pack-outro-one-away-row')).toHaveCount(0)

    await page.waitForTimeout(500)
    await screenshotApp(page, 'jackpota-outro-completed')

    const gcBefore = await page.evaluate(async () => {
      const mod = (await import('/src/app/stores/core/useWalletStore.ts')) as {
        useWalletStore: { getState: () => { gc: number } }
      }
      return mod.useWalletStore.getState().gc
    })

    await page.getByTestId('pack-outro-claim').click()
    await expect(completedRow).toContainText('Rewards claimed')
    await expect(page.getByTestId('pack-outro-claim')).toHaveCount(0)

    const gcAfter = await page.evaluate(async () => {
      const mod = (await import('/src/app/stores/core/useWalletStore.ts')) as {
        useWalletStore: { getState: () => { gc: number } }
      }
      return mod.useWalletStore.getState().gc
    })
    expect(gcAfter).toBeGreaterThan(gcBefore)

    await screenshotApp(page, 'jackpota-outro-claimed')

    await page.getByTestId('pack-outro-done').click()
    await expect(outro).not.toBeVisible()
  })

  test('MegaBonanza: dropping to one missing card shows the one-away outro and routes to the set', async ({ page }) => {
    await openApp(page, 'megabonanza')
    await seedAndOpenCheaterPack(page, 2)
    await openAndCollect(page)

    const outro = page.getByTestId('pack-outro')
    await expect(outro).toBeVisible({ timeout: 10_000 })
    await expect(outro.locator('h2')).toHaveText('Almost there')
    await expect(page.getByTestId('pack-outro-one-away-row')).toHaveCount(1)
    await expect(page.getByTestId('pack-outro-completed-row')).toHaveCount(0)

    await page.waitForTimeout(500)
    await screenshotApp(page, 'megabonanza-outro-one-away')

    await page.getByTestId('pack-outro-view-set').click()
    await expect(page).toHaveURL(/\/albums/)
    await expect(page.locator('.pf-set-detail__banner')).toBeVisible({ timeout: 10_000 })
    await expect(page.getByText('Complete set to win')).toBeVisible()
    await screenshotApp(page, 'megabonanza-set-detail-after-outro')

    // MB renders the Frontier Journal takeover instead of the baseline albums
    // page — the same one-away truth surfaces as the set card's "1 away" tag.
    await page.keyboard.press('Escape')
    const oneAwayCard = page.locator('[data-testid="journal-set-card"][data-set-state="one-away"]')
    await expect(oneAwayCard.first()).toBeVisible({ timeout: 10_000 })
    await expect(oneAwayCard.first()).toContainText('1 away')
    await screenshotApp(page, 'megabonanza-albums-one-away-chip')
  })

  test('Jackpota: a session with no crossings closes silently', async ({ page }) => {
    await openApp(page, 'jackpota')
    await seedAndOpenCheaterPack(page, 0)
    await openAndCollect(page)

    await expect(page.getByTestId('card-pack-dialog-open')).not.toBeVisible({ timeout: 10_000 })
    await page.waitForTimeout(600)
    await expect(page.getByTestId('pack-outro')).toHaveCount(0)
  })

  test('PlayFame: completing a set never shows the outro', async ({ page }) => {
    await openApp(page, 'playfame')
    await seedAndOpenCheaterPack(page, 1)
    await openAndCollect(page)

    await page.waitForTimeout(1_200)
    await expect(page.getByTestId('pack-outro')).toHaveCount(0)
    // Set completion itself still happened (state intact, only the UI is gated)
    const missing = await page.evaluate(async () => {
      const mod = (await import('/src/app/stores/albums/useAlbumStore.ts')) as {
        useAlbumStore: {
          getState: () => {
            albums: { status: string; sets: { cards: { id: string }[] }[] }[]
            ownedCards: Map<string, unknown>
          }
        }
        selectActiveAlbumForBrand: (
          albums: { status: string; sets: { cards: { id: string }[] }[] }[],
          brandId: string,
        ) => { status: string; sets: { cards: { id: string }[] }[] } | undefined
      }
      const brandMod = (await import('/src/app/brands/brandStore.ts')) as {
        useBrandStore: { getState: () => { activeBrandId: string } }
      }
      const s = mod.useAlbumStore.getState()
      const active = mod.selectActiveAlbumForBrand(s.albums, brandMod.useBrandStore.getState().activeBrandId)
      if (!active) return -1
      return active.sets.flatMap((set) => set.cards).filter((c) => !s.ownedCards.has(c.id)).length
    })
    expect(missing).toBe(0)
  })

  test('Ace: outro renders statically under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await openApp(page, 'ace')
    await seedAndOpenCheaterPack(page, 1)
    await openAndCollect(page)

    const outro = page.getByTestId('pack-outro')
    await expect(outro).toBeVisible({ timeout: 10_000 })
    await expect(page.getByTestId('pack-outro-completed-row')).toHaveCount(1)
    await screenshotApp(page, 'ace-outro-reduced-motion')
  })
})
