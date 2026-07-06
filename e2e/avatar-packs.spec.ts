import { expect, test, type Page } from '@playwright/test'

import { openApp } from './helpers'

/**
 * Avatar pack lifecycle: availability gating + grandfathering.
 *
 * The app picker shows only available packs; resolving a player's selected
 * avatar searches the whole catalog, so retiring a pack keeps existing
 * selections rendering while removing the pack from new selection. The
 * backoffice Avatars editor drives the same shared store.
 */

const FREE_AVATAR_SRC = '/assets/images/avatars/guy/grin_00001_.webp'

interface BridgePack {
  code: string
  name: string
  status: string
  availableFrom: string
  avatarLabel: string
  avatarSrc: string
}

/** Operator action via the shared store (the BO writes the same store). */
async function publishPack(page: Page, pack: BridgePack) {
  await page.evaluate(async (p) => {
    const mod = (await import('/src/shared/gamification/avatarCatalog.ts')) as {
      useAvatarPackStore: {
        getState: () => { savePack: (pack: unknown) => void }
      }
    }
    mod.useAvatarPackStore.getState().savePack({
      code: p.code,
      name: p.name,
      status: p.status,
      owner: 'E2E',
      unlockPolicy: '',
      description: '',
      availableFrom: p.availableFrom,
      modified_at: p.availableFrom,
      avatars: [
        { id: `${p.code}-avatar`, label: p.avatarLabel, src: p.avatarSrc, unlockMode: 'free', rewardCode: null },
      ],
    })
  }, pack)
}

/** Retire a pack by code via the shared store. */
async function retirePack(page: Page, code: string) {
  await page.evaluate(async (packCode) => {
    const mod = (await import('/src/shared/gamification/avatarCatalog.ts')) as {
      useAvatarPackStore: {
        getState: () => {
          packs: { code: string; status: string }[]
          savePack: (pack: unknown) => void
        }
      }
    }
    const store = mod.useAvatarPackStore.getState()
    const pack = store.packs.find((candidate) => candidate.code === packCode)
    if (pack) store.savePack({ ...pack, status: 'retired' })
  }, code)
}

test.describe('avatar pack lifecycle', () => {
  test('a retired pack keeps a selected avatar but leaves the picker (grandfathering)', async ({ page }) => {
    await openApp(page, '/my-profile?b=megabonanza', { brand: 'megabonanza' })

    // Operator publishes a free pack that is available now.
    await publishPack(page, {
      code: 'e2e-seasonal',
      name: 'E2E Seasonal',
      status: 'active',
      availableFrom: '2020-01-01T00:00:00.000Z',
      avatarLabel: 'E2E Hero',
      avatarSrc: FREE_AVATAR_SRC,
    })

    // Player selects the new avatar from the picker.
    await page.getByTestId('avatar-edit-is-modal-open').click()
    await expect(page.getByText('E2E Seasonal')).toBeVisible()
    await page.getByRole('button', { name: 'Select E2E Hero from E2E Seasonal' }).click()
    await page.getByTestId('avatar-picker-modal-confirm').click()

    const avatarImage = page.getByTestId('avatar-edit-is-modal-open').locator('img.pf-avatar-view__image')
    await expect(avatarImage).toHaveAttribute('src', FREE_AVATAR_SRC)

    // Operator retires the pack.
    await retirePack(page, 'e2e-seasonal')

    // Grandfathered: the player's avatar still renders...
    await expect(avatarImage).toHaveAttribute('src', FREE_AVATAR_SRC)

    // ...but the retired pack is gone from the picker.
    await page.getByTestId('avatar-edit-is-modal-open').click()
    await expect(page.getByText('E2E Seasonal')).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Select E2E Hero from E2E Seasonal' })).toHaveCount(0)
  })

  test('a pack scheduled for the future is hidden from the picker', async ({ page }) => {
    await openApp(page, '/my-profile?b=megabonanza', { brand: 'megabonanza' })

    await publishPack(page, {
      code: 'e2e-future',
      name: 'E2E Future',
      status: 'active',
      availableFrom: '2099-01-01T00:00:00.000Z',
      avatarLabel: 'Future Hero',
      avatarSrc: FREE_AVATAR_SRC,
    })

    await page.getByTestId('avatar-edit-is-modal-open').click()
    // Picker is visible (Starter pack present) but the future pack is not.
    await expect(page.getByText('Starter Avatars')).toBeVisible()
    await expect(page.getByText('E2E Future')).toHaveCount(0)
  })

  test('backoffice Avatars editor lists, adds, and retires packs', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto('/?m=bo&boc=gaming&bov=avatars&lp=0&rp=0', { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('[data-testid="avatars-page-add"]', { timeout: 15_000 })

    // Seed packs are listed.
    await expect(page.getByText('Starter Avatars')).toBeVisible()

    // Add a pack.
    await page.getByTestId('avatars-page-add').click()
    await page.getByTestId('avatar-pack-internal-name').fill('e2e-bo-pack')
    await page.getByTestId('avatar-pack-display-name').fill('E2E BO Pack')
    await page.getByTestId('avatar-pack-add-avatar').click()
    await page.getByLabel('Image URL').fill(FREE_AVATAR_SRC)
    await page.getByLabel('Label').fill('BO Hero')
    await page.getByTestId('avatar-pack-editor-save').click()

    // New pack appears in the list.
    const row = page.getByRole('row', { name: /E2E BO Pack/ })
    await expect(row).toBeVisible()

    // Retire it from the editor; the list reflects the Retired badge.
    await row.getByTestId('avatar-pack-edit').click()
    await page.getByTestId('avatar-pack-editor-retire').click()
    await expect(page.getByRole('row', { name: /E2E BO Pack/ })).toContainText('Retired')
  })

  test('a locked avatar shows locked until granted, then becomes selectable', async ({ page }) => {
    await openApp(page, '/my-profile?b=megabonanza', { brand: 'megabonanza' })

    // The seeded Winter 2026 "Aurora" is a Locked avatar.
    await page.getByTestId('avatar-edit-is-modal-open').click()
    await expect(page.getByText('Winter 2026')).toBeVisible()
    await expect(page.getByRole('button', { name: /Aurora, locked/ })).toBeVisible()
    await page.getByTestId('avatar-picker-select').click() // Cancel

    // Operator / Bloomreach grants Aurora to this player.
    await page.evaluate(async () => {
      const mod = (await import('/src/shared/gamification/avatarGrants.ts')) as {
        DEMO_PLAYER_ID: string
        useAvatarGrantStore: { getState: () => { grantAvatars: (u: string[], a: string[]) => void } }
      }
      mod.useAvatarGrantStore.getState().grantAvatars([mod.DEMO_PLAYER_ID], ['winter-2026-aurora'])
    })

    // Reopen the picker: Aurora is now selectable, no longer locked.
    await page.getByTestId('avatar-edit-is-modal-open').click()
    await expect(page.getByRole('button', { name: 'Select Aurora from Winter 2026' })).toBeVisible()
    await expect(page.getByRole('button', { name: /Aurora, locked/ })).toHaveCount(0)
  })

  test('backoffice account Avatars tab unlocks a locked avatar for the player', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto('/?m=bo&boc=account&boat=avatars&lp=0&rp=0', { waitUntil: 'domcontentloaded' })

    const unlock = page.getByTestId('account-avatar-unlock-winter-2026-aurora')
    await unlock.waitFor({ timeout: 15_000 })
    await unlock.click()

    await expect(page.getByTestId('account-avatar-row-winter-2026-aurora')).toContainText('Unlocked')
  })
})
