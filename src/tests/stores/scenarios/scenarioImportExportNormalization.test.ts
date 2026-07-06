import { afterEach, describe, expect, it, vi } from 'vitest'

import { defaultAnimationParameters } from '@/app/types/animationParameters'
import { exportScenariosToFile, readScenarioImportFile } from '@/demo-ui/stores/scenarios/scenarioImportExport'
import { DEFAULT_DIALOGS_SNAPSHOT } from '@/demo-ui/stores/scenarios/scenarioValidation'
import type { Scenario, StoreSnapshot } from '@/demo-ui/types/scenario'

describe('scenario import/export normalization', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('normalizes accepted stale string ids when importing scenarios', async () => {
    const file = createImportFile([createScenario(createShareableStaleSnapshot())])

    const { result, scenarios } = await readScenarioImportFile(file, () => [])

    expect(result).toEqual({ imported: 1, errors: [] })
    expect(scenarios[0]?.snapshot.ui).toEqual({
      dialogs: { ...DEFAULT_DIALOGS_SNAPSHOT, chainOffer: true },
      sidebar: { isOpen: true },
      animation: { selectedType: 'stagger-inview', replayTrigger: 4 },
    })
  })

  it('normalizes stale persisted snapshots when exporting scenarios', async () => {
    let exportedBlob: Blob | undefined
    vi.spyOn(URL, 'createObjectURL').mockImplementation((blob) => {
      exportedBlob = blob
      return 'blob:test'
    })
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})

    exportScenariosToFile([createScenario(createPersistedStaleSnapshot())])

    if (!exportedBlob) throw new Error('Expected export blob')
    const exported = JSON.parse(await exportedBlob.text()) as { scenarios: Scenario[] }
    expect(exported.scenarios[0]?.snapshot.wallet).toEqual({ gc: 0, sc: 0 })
    expect(exported.scenarios[0]?.snapshot.ui.animation).toEqual({
      selectedType: 'stagger-inview',
      replayTrigger: 0,
    })
    expect(exported.scenarios[0]?.snapshot.animationParameters['fade-slide']).toEqual(
      defaultAnimationParameters['fade-slide'],
    )
  })
})

function createImportFile(scenarios: Scenario[]): File {
  return new File([JSON.stringify({ version: 1, scenarios })], 'scenarios.json', { type: 'application/json' })
}

function createScenario(snapshot: StoreSnapshot): Scenario {
  return {
    id: 'scenario-1',
    name: 'Stakeholder Review',
    createdAt: 1,
    updatedAt: 1,
    snapshot,
  }
}

function createShareableStaleSnapshot(): StoreSnapshot {
  return {
    ...createBaseSnapshot(),
    ui: {
      dialogs: { ...DEFAULT_DIALOGS_SNAPSHOT, chainOffer: true, removedDialog: true } as never,
      sidebar: { isOpen: true },
      animation: { selectedType: 'removed-animation' as never, replayTrigger: 4 },
    },
  }
}

function createPersistedStaleSnapshot(): StoreSnapshot {
  return {
    ...createShareableStaleSnapshot(),
    wallet: { gc: Number.NaN, sc: -1 },
    ui: {
      ...createShareableStaleSnapshot().ui,
      animation: { selectedType: 'removed-animation' as never, replayTrigger: -4 },
    },
    animationParameters: {
      ...defaultAnimationParameters,
      'fade-slide': {
        ...defaultAnimationParameters['fade-slide'],
        durationScale: Number.NaN,
      },
    },
  }
}

function createBaseSnapshot(): StoreSnapshot {
  return {
    schemaVersion: 1,
    wallet: { gc: 10000, sc: 100 },
    ui: {
      dialogs: DEFAULT_DIALOGS_SNAPSHOT,
      sidebar: { isOpen: false },
      animation: { selectedType: 'stagger-inview', replayTrigger: 0 },
    },
    questline: {
      questStates: {},
      headerState: 'active',
      rewardsState: 'active',
      buttonState: 'default',
      isAnimating: false,
    },
    animationParameters: structuredClone(defaultAnimationParameters),
  }
}
