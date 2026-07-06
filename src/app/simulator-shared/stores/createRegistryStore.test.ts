import { afterEach, describe, expect, it } from 'vitest'
import { createRegistryStore, type BaseActiveItem } from './createRegistryStore'

interface TinyConfig {
  durationMinutes: number
}

interface TinyActive extends BaseActiveItem {
  label: string
  migrated?: boolean
}

interface TinyExtendedState {
  selectedId: string | null
}

function createActive(label: string, durationMinutes = 15): TinyActive {
  return {
    label,
    expiresAt: 1_800_000_000_000,
    config: { durationMinutes },
  }
}

function seedRegistryState(storeName: string, state: unknown): void {
  localStorage.setItem(storeName, JSON.stringify({ state, version: 0 }))
}

function createTinyRegistryStore(storeName: string, migrateItem?: (item: TinyActive) => TinyActive) {
  return createRegistryStore<TinyConfig, TinyActive, TinyExtendedState>({
    storeName,
    entityName: 'Tiny item',
    itemsKey: 'things',
    validateConfig: (config) =>
      config.durationMinutes > 0 ? { success: true, errors: [] } : { success: false, errors: ['Invalid duration'] },
    buildActive: (id, config) => ({
      label: id,
      expiresAt: 1_800_000_000_000,
      config,
    }),
    getResetFields: () => ({}),
    migrateItem,
    extendedInitialState: {
      selectedId: null,
    },
    persistExtendedFields: ['selectedId'],
  })
}

describe('createRegistryStore persistence', () => {
  afterEach(() => {
    localStorage.clear()
  })

  it('hydrates valid persisted entries, flags, and extended fields', () => {
    seedRegistryState('tiny-registry-valid', {
      things: [['kept', createActive('Base')]],
      hasInitialized: true,
      userClearedAll: true,
      selectedId: 'kept',
    })

    const useStore = createTinyRegistryStore('tiny-registry-valid', (item) => ({
      ...item,
      label: `${item.label} migrated`,
      migrated: true,
    }))

    expect(Array.from(useStore.getState().items.entries())).toEqual([
      [
        'kept',
        {
          label: 'Base migrated',
          migrated: true,
          expiresAt: 1_800_000_000_000,
          config: { durationMinutes: 15 },
        },
      ],
    ])
    expect(useStore.getState().hasInitialized).toBe(true)
    expect(useStore.getState().userClearedAll).toBe(true)
    expect(useStore.getState().selectedId).toBe('kept')
  })

  it('ignores invalid persisted entries while keeping valid entries', () => {
    seedRegistryState('tiny-registry-invalid-entries', {
      things: [
        'not-a-tuple',
        ['too-long', createActive('Too long'), 'extra'],
        [123, createActive('Numeric id')],
        ['missing-expiry', { label: 'Missing expiry', config: { durationMinutes: 15 } }],
        ['bad-duration', { label: 'Bad duration', expiresAt: 1_800_000_000_000, config: { durationMinutes: '15' } }],
        ['kept', createActive('Kept')],
      ],
      hasInitialized: 'true',
      userClearedAll: 1,
      selectedId: 'kept',
    })

    const useStore = createTinyRegistryStore('tiny-registry-invalid-entries')

    expect(Array.from(useStore.getState().items.entries())).toEqual([['kept', createActive('Kept')]])
    expect(useStore.getState().hasInitialized).toBe(false)
    expect(useStore.getState().userClearedAll).toBe(false)
    expect(useStore.getState().selectedId).toBe('kept')
  })

  it('applies the migration callback to valid persisted items', () => {
    seedRegistryState('tiny-registry-migration-transform', {
      things: [['kept', createActive('Base')]],
    })

    const useStore = createTinyRegistryStore('tiny-registry-migration-transform', (item) => ({
      ...item,
      label: `${item.label} migrated`,
      migrated: true,
    }))

    expect(Array.from(useStore.getState().items.entries())).toEqual([
      [
        'kept',
        {
          label: 'Base migrated',
          migrated: true,
          expiresAt: 1_800_000_000_000,
          config: { durationMinutes: 15 },
        },
      ],
    ])
  })

  it('drops items with failing migrations without breaking hydration', () => {
    seedRegistryState('tiny-registry-migration-error', {
      things: [
        ['throws', createActive('throws')],
        ['invalid-after-migrate', createActive('invalid-after-migrate')],
        ['kept', createActive('Kept')],
      ],
      selectedId: 'kept',
    })

    const useStore = createTinyRegistryStore('tiny-registry-migration-error', (item) => {
      if (item.label === 'throws') throw new Error('Bad migration')
      if (item.label === 'invalid-after-migrate') return { ...item, expiresAt: Number.NaN }
      return { ...item, migrated: true }
    })

    expect(Array.from(useStore.getState().items.keys())).toEqual(['kept'])
    expect(useStore.getState().items.get('kept')).toEqual({
      label: 'Kept',
      migrated: true,
      expiresAt: 1_800_000_000_000,
      config: { durationMinutes: 15 },
    })
    expect(useStore.getState().hasInitialized).toBe(false)
    expect(useStore.getState().userClearedAll).toBe(false)
    expect(useStore.getState().selectedId).toBe('kept')
  })

  it('defaults to empty state when persisted root is not a record', () => {
    seedRegistryState('tiny-registry-array-root', ['not-a-record'])

    const useStore = createTinyRegistryStore('tiny-registry-array-root')

    expect(useStore.getState().items.size).toBe(0)
    expect(useStore.getState().hasInitialized).toBe(false)
    expect(useStore.getState().userClearedAll).toBe(false)
    expect(useStore.getState().selectedId).toBeNull()
  })
})
