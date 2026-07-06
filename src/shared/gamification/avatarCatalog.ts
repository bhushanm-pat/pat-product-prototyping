/**
 * Avatar catalog — shared source of truth for avatar packs.
 *
 * An avatar pack (`AvatarSetConfig`) has an internal name (`code`), a display
 * name (`name`), an `availableFrom` datetime, and a list of avatars. Players can
 * only see and select a pack's avatars once server time is at/after
 * `availableFrom`. Each avatar has a type (`unlockMode`); for now packs created
 * in the backoffice use only the `free` type. The legacy `reward`/`achievement`
 * types are the "locked, must be unlocked" future.
 *
 * Data lives in a Zustand store so the backoffice Avatars editor and the app
 * avatar picker share one source of truth (both domains may import shared). The
 * exported helper functions read the store's current state, so existing reward
 * and picker call sites keep working; the player picker subscribes via the
 * reactive hooks so backoffice edits show up live.
 */

import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'

export type AvatarCatalogStatus = 'active' | 'draft' | 'needs_asset' | 'retired'
export type AvatarUnlockMode = 'free' | 'locked' | 'reward' | 'achievement'

export interface AvatarCatalogEntry {
  id: string
  label: string
  src: string
  /** Avatar type. `free` is the only operator-editable type today. */
  unlockMode: AvatarUnlockMode
  rewardCode: string | null
}

export interface AvatarSetConfig {
  /** Internal name (stable identifier). */
  code: string
  /** Display name shown to players. */
  name: string
  status: AvatarCatalogStatus
  owner: string
  unlockPolicy: string
  description: string
  /** ISO datetime; players see the pack only when server time >= this. */
  availableFrom: string
  modified_at: string
  /** Protected baseline pack: cannot be retired or deleted, so a default always exists. */
  protected?: boolean
  avatars: readonly AvatarCatalogEntry[]
}

/** Past date used to seed packs that should already be available. */
const SEED_AVAILABLE_FROM = '2026-01-01T00:00:00.000Z'

/**
 * Seed packs published with the build. The store is initialised from these; the
 * backoffice can add, edit, and remove packs at runtime.
 */
export const PLAYER_AVATAR_SET_CONFIGS: readonly AvatarSetConfig[] = [
  {
    code: 'starter-avatars',
    name: 'Starter Avatars',
    status: 'active',
    owner: 'Profile Identity',
    unlockPolicy: 'Free default set available to every logged-in player.',
    description: 'Baseline avatar set used by profile identity for this brand instance.',
    availableFrom: SEED_AVAILABLE_FROM,
    modified_at: '2026-06-09T12:00:00.000Z',
    protected: true,
    avatars: [
      {
        id: 'ginger-happy-00001',
        label: 'Ginger Happy',
        src: '/assets/images/avatars/ginger/happy_00001_.webp',
        unlockMode: 'free',
        rewardCode: null,
      },
      {
        id: 'guy-happy-00001',
        label: 'Guy Happy',
        src: '/assets/images/avatars/guy/happy_00001_.webp',
        unlockMode: 'free',
        rewardCode: null,
      },
      {
        id: 'alien-happy-00001',
        label: 'Alien Happy',
        src: '/assets/images/avatars/alien/happy_00001_.webp',
        unlockMode: 'free',
        rewardCode: null,
      },
    ],
  },
  {
    code: 'winter-2026',
    name: 'Winter 2026',
    status: 'active',
    owner: 'Profile Identity',
    unlockPolicy: 'Locked avatars unlocked per player by the backoffice or Bloomreach.',
    description: 'Seasonal locked avatars used to demo per-player unlocking.',
    availableFrom: SEED_AVAILABLE_FROM,
    modified_at: '2026-06-30T12:00:00.000Z',
    avatars: [
      {
        id: 'winter-2026-aurora',
        label: 'Aurora',
        src: '/assets/images/avatars/alien/inlove_00002_.webp',
        unlockMode: 'locked',
        rewardCode: null,
      },
      {
        id: 'winter-2026-frost',
        label: 'Frost',
        src: '/assets/images/avatars/ginger/laughing_00001_.webp',
        unlockMode: 'locked',
        rewardCode: null,
      },
    ],
  },
  {
    code: 'reward-avatars',
    name: 'Reward Avatars',
    status: 'active',
    owner: 'Reward Integrations',
    unlockPolicy: 'Unlocked by avatar rewards from random rewards, questlines, chain offers, or achievements.',
    description: 'Reward-eligible avatars that can be granted by gamification systems.',
    availableFrom: SEED_AVAILABLE_FROM,
    modified_at: '2026-06-10T12:00:00.000Z',
    avatars: [
      {
        id: 'ginger-laughing-00001',
        label: 'Ginger Laughing',
        src: '/assets/images/avatars/ginger/laughing_00001_.webp',
        unlockMode: 'reward',
        rewardCode: 'avatar.ginger-laughing',
      },
      {
        id: 'guy-grin-00001',
        label: 'Guy Grin',
        src: '/assets/images/avatars/guy/grin_00001_.webp',
        unlockMode: 'reward',
        rewardCode: 'avatar.guy-grin',
      },
      {
        id: 'alien-inlove-00002',
        label: 'Alien In Love',
        src: '/assets/images/avatars/alien/inlove_00002_.webp',
        unlockMode: 'reward',
        rewardCode: 'avatar.alien-inlove',
      },
    ],
  },
  {
    code: 'achievement-avatars',
    name: 'Achievement Avatars',
    status: 'draft',
    owner: 'Achievements',
    unlockPolicy: 'Reserved for achievement-tier rewards after operator review.',
    description: 'Draft avatar set showing how achievement rewards can unlock profile cosmetics.',
    availableFrom: SEED_AVAILABLE_FROM,
    modified_at: '2026-06-11T12:00:00.000Z',
    avatars: [
      {
        id: 'ginger-inlove-00001',
        label: 'Ginger In Love',
        src: '/assets/images/avatars/ginger/inlove_00001_.webp',
        unlockMode: 'achievement',
        rewardCode: 'avatar.ginger-inlove',
      },
      {
        id: 'guy-laughing-00001',
        label: 'Guy Laughing',
        src: '/assets/images/avatars/guy/laughing_00001_.webp',
        unlockMode: 'achievement',
        rewardCode: 'avatar.guy-laughing',
      },
    ],
  },
]

/** Deep-clones a pack so store edits never mutate the seed constant. */
function clonePack(pack: AvatarSetConfig): AvatarSetConfig {
  return { ...pack, avatars: pack.avatars.map((avatar) => ({ ...avatar })) }
}

interface AvatarPackState {
  packs: AvatarSetConfig[]
}

interface AvatarPackActions {
  /** Inserts a new pack or replaces an existing one matched by `code`. */
  savePack: (pack: AvatarSetConfig) => void
  /** Removes a pack by internal name (`code`). */
  removePack: (code: string) => void
  /** Restores the seeded packs. */
  resetPacks: () => void
}

type AvatarPackStore = AvatarPackState & AvatarPackActions

/**
 * Shared avatar-pack store. Single source of truth for the app picker and the
 * backoffice Avatars editor.
 */
export const useAvatarPackStore = create<AvatarPackStore>((set) => ({
  packs: PLAYER_AVATAR_SET_CONFIGS.map(clonePack),

  savePack: (pack) => {
    set((state) => {
      const index = state.packs.findIndex((existing) => existing.code === pack.code)
      const existing = index === -1 ? undefined : state.packs[index]
      // A protected baseline pack stays protected and active — it can be edited
      // (name, art, schedule) but never retired or un-protected.
      const next = clonePack(existing?.protected ? { ...pack, protected: true, status: 'active' } : pack)
      if (index === -1) return { packs: [...state.packs, next] }
      const packs = state.packs.slice()
      packs[index] = next
      return { packs }
    })
  },

  removePack: (code) => {
    set((state) => {
      const target = state.packs.find((pack) => pack.code === code)
      if (target?.protected) return state // protected baseline pack cannot be deleted
      return { packs: state.packs.filter((pack) => pack.code !== code) }
    })
  },

  resetPacks: () => {
    set({ packs: PLAYER_AVATAR_SET_CONFIGS.map(clonePack) })
  },
}))

/** Returns the current packs from the store (non-reactive). */
function getAllPacks(): AvatarSetConfig[] {
  return useAvatarPackStore.getState().packs
}

/**
 * Returns every pack in the catalog (any status), for *resolving* avatars a
 * player already selected or owns. Retired packs stay here so existing
 * selections keep rendering (grandfathering) — only true deletion removes them.
 */
export function getAllAvatarSetConfigs(): AvatarSetConfig[] {
  return getAllPacks()
}

/** Returns avatar packs currently published (active) regardless of availability. */
export function getActiveAvatarSetConfigs(): AvatarSetConfig[] {
  return getAllPacks().filter((set) => set.status === 'active')
}

/**
 * Returns packs a player may see right now: active and past their
 * `availableFrom` datetime.
 *
 * @param now - Server time in ms; defaults to the current clock.
 */
export function getAvailableAvatarSetConfigs(now: number = Date.now()): AvatarSetConfig[] {
  return getActiveAvatarSetConfigs().filter((set) => new Date(set.availableFrom).getTime() <= now)
}

/** Flattens avatar entries from configured avatar sets for reward and picker lookups. */
export function getAvatarCatalogEntries(sets: readonly AvatarSetConfig[] = getAllPacks()): AvatarCatalogEntry[] {
  return sets.flatMap((set) => set.avatars)
}

/** Finds one configured avatar entry by catalog id. */
export function findAvatarCatalogEntry(
  avatarId: string,
  sets: readonly AvatarSetConfig[] = getAllPacks(),
): AvatarCatalogEntry | null {
  return getAvatarCatalogEntries(sets).find((avatar) => avatar.id === avatarId) ?? null
}

/** Checks whether a catalog avatar is available without a reward unlock. */
export function isFreeAvatarId(avatarId: string): boolean {
  return findAvatarCatalogEntry(avatarId)?.unlockMode === 'free'
}

/** Returns a free avatar used as the profile fallback: prefer an active pack, else any. */
export function getDefaultAvatarCatalogEntry(): AvatarCatalogEntry {
  const fromActive = getAvatarCatalogEntries(getActiveAvatarSetConfigs()).find((avatar) => avatar.unlockMode === 'free')
  if (fromActive !== undefined) return fromActive
  // Safety net: the protected baseline pack should always provide one, but if it
  // was emptied, fall back to any free avatar anywhere before failing.
  const anyFree = getAvatarCatalogEntries(getAllPacks()).find((avatar) => avatar.unlockMode === 'free')
  if (anyFree === undefined) {
    throw new Error('At least one free avatar is required.')
  }
  return anyFree
}

/** Returns avatar options eligible for reward-picker and generator dropdowns. */
export function getRewardAvatarOptions(): readonly { value: string; label: string }[] {
  return getAvatarCatalogEntries()
    .filter((avatar) => avatar.rewardCode !== null)
    .map((avatar) => ({ value: avatar.id, label: avatar.label }))
}

/** Returns configured avatar ids eligible for generated rewards. */
export function getRewardAvatarIds(): readonly string[] {
  return getRewardAvatarOptions().map((option) => option.value)
}

/** Returns the default reward avatar id used by generated reward presets. */
export function getDefaultRewardAvatarId(): string {
  const firstRewardAvatar = getRewardAvatarIds()[0]
  if (firstRewardAvatar === undefined) {
    throw new Error('At least one reward avatar is required.')
  }
  return firstRewardAvatar
}

/** Returns the default reward avatar asset used by reward icon surfaces. */
export function getDefaultRewardAvatarSrc(): string {
  const entry = findAvatarCatalogEntry(getDefaultRewardAvatarId())
  if (entry === null) {
    throw new Error('Default reward avatar must have an asset source.')
  }
  return entry.src
}

/**
 * Reactive hook: all avatar packs in the store. Backoffice surfaces use this so
 * the list updates as packs are edited.
 */
export function useAvatarPacks(): AvatarSetConfig[] {
  return useAvatarPackStore(useShallow((state) => state.packs))
}

/**
 * Reactive hook: backoffice pack CRUD actions.
 */
export function useAvatarPackActions() {
  return useAvatarPackStore(
    useShallow((state) => ({
      savePack: state.savePack,
      removePack: state.removePack,
      resetPacks: state.resetPacks,
    })),
  )
}
