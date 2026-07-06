/**
 * Two-phase save contract types and assertions (ADR-0003).
 *
 * Editors that splice freshly-generated `rewardCode`s back onto staged atoms
 * (chain-offer-template, questline-template, random-reward-prize-table) all
 * share the same Phase-A response shape and the same length-mismatch error.
 * This module is the canonical home for both — per-editor helpers should
 * import `SavedAtom` and `assertSavedAtomsMatchSlots` from here rather than
 * declaring their own.
 *
 * Per-editor `DraftAtomSlot` shapes intentionally differ (item-indexed vs
 * level-indexed vs (questIndex|milestoneIndex)) and stay local.
 */

/** A row returned by the Phase-A reward-atom save RPC. */
export interface SavedAtom {
  rewardCode: string
}

/**
 * Throw when the Phase-A response row count doesn't match the slots emitted
 * by `collectDraftAtoms`. The shared message text is part of the contract —
 * tests across editors assert against it.
 */
export function assertSavedAtomsMatchSlots(slots: readonly unknown[], saved: readonly SavedAtom[]): void {
  if (slots.length !== saved.length) {
    throw new Error(
      `Reward atom save mismatch: expected ${String(slots.length)} responses, got ${String(saved.length)}.`,
    )
  }
}
