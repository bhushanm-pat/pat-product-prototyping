// Compatibility facade for chain-offer template helpers.
//
// Item list mutations live in `itemList.ts`; reward atom splicing and
// save-payload/form-state projection live in `rewardSave.ts`. Existing call
// sites import from this module so tests and editor code stay stable.

export { appendItem, moveItem, patchItem, removeItem, rerankItems } from './itemList'
export {
  buildFormState,
  buildSavePayload,
  collectDraftAtoms,
  getMapTypeFeatureKey,
  spliceRewardCodes,
  type BuildPayloadContext,
  type ChainOfferAtomSlot,
  type ChainOfferFormState,
  type DraftAtomSlot,
  type SavedAtom,
} from './rewardSave'
