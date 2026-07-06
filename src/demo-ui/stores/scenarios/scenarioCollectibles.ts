import {
  CARD_PACK_TYPES,
  useCardPackStore,
  type CardPackPhase,
  type PackItem,
  type PackType,
} from '@/app/stores/cards/useCardPackStore'
import type { CollectiblesSnapshot } from '@/demo-ui/types/scenario'

import { isNonBlankString, isPositiveSafeInteger, isRecord, oneOfString } from './scenarioSnapshotGuards'

const PACK_TYPE_VALUES = new Set<PackType>(CARD_PACK_TYPES)

function parsePackType(value: unknown): PackType | null {
  return oneOfString(value, PACK_TYPE_VALUES)
}

function parsePackItem(value: unknown): PackItem | null {
  if (!isRecord(value)) return null
  const packType = parsePackType(value.packType)
  if (packType === null || !isNonBlankString(value.id) || !isPositiveSafeInteger(value.cardCount)) return null

  return {
    cardCount: value.cardCount,
    id: value.id,
    packType,
    ...(isPositiveSafeInteger(value.bonusCards) ? { bonusCards: value.bonusCards } : {}),
  }
}

function parsePackItems(value: unknown): PackItem[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((item) => {
    const pack = parsePackItem(item)
    return pack === null ? [] : [pack]
  })
}

function normalizeCardPackPhase(
  activePack: PackItem | null,
  phase: unknown,
): Extract<CardPackPhase, 'closed' | 'ready'> {
  return activePack !== null && phase === 'ready' ? 'ready' : 'closed'
}

function normalizeActivePack(value: unknown, phase: unknown): PackItem | null {
  const pack = parsePackItem(value)
  return phase === 'ready' ? pack : null
}

/** Extracts current Collectibles card-pack simulator state for reusable scenario setups. */
export function extractCollectiblesSnapshot(): CollectiblesSnapshot {
  const state = useCardPackStore.getState()
  const activePack = state.phase === 'ready' ? state.activePack : null

  return {
    cardPacks: {
      activePack: structuredClone(activePack),
      phase: activePack === null ? 'closed' : 'ready',
      queue: structuredClone(state.queue),
    },
  }
}

/** Normalizes imported or legacy Collectibles simulator state. */
export function normalizeCollectiblesSnapshot(snapshot: unknown): CollectiblesSnapshot | undefined {
  if (snapshot === undefined) return undefined
  if (!isRecord(snapshot) || !isRecord(snapshot.cardPacks)) {
    return { cardPacks: { activePack: null, phase: 'closed', queue: [] } }
  }

  const activePack = normalizeActivePack(snapshot.cardPacks.activePack, snapshot.cardPacks.phase)
  return {
    cardPacks: {
      activePack,
      phase: normalizeCardPackPhase(activePack, snapshot.cardPacks.phase),
      queue: parsePackItems(snapshot.cardPacks.queue),
    },
  }
}

/** Restores Collectibles card-pack simulator state into the app store. */
export function restoreCollectiblesSnapshot(snapshot: CollectiblesSnapshot): void {
  useCardPackStore.setState({
    activePack: structuredClone(snapshot.cardPacks.activePack),
    phase: snapshot.cardPacks.phase,
    queue: structuredClone(snapshot.cardPacks.queue),
    sessionCrossings: [],
    showToast: false,
  })
}

/** Returns true when an imported Collectibles simulator snapshot is well-formed. */
export function isValidCollectiblesSnapshot(snapshot: unknown): boolean {
  if (!isRecord(snapshot) || !isRecord(snapshot.cardPacks)) return false
  if (!Array.isArray(snapshot.cardPacks.queue)) return false
  const activePack = snapshot.cardPacks.activePack === null ? null : parsePackItem(snapshot.cardPacks.activePack)
  if (snapshot.cardPacks.activePack !== null && activePack === null) return false
  if (normalizeCardPackPhase(activePack, snapshot.cardPacks.phase) !== snapshot.cardPacks.phase) return false
  return parsePackItems(snapshot.cardPacks.queue).length === snapshot.cardPacks.queue.length
}
