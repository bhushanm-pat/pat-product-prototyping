import { type FC, useMemo, useState } from 'react'
import type { EmbeddedTierRow } from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-preference/model/types'
import {
  applyTierDrafts,
  computeTierSums,
  EMPTY_TIER_DRAFTS,
  getActiveTierDrafts,
  patchTierDraft,
  type TierDraftState,
} from './TiersTab.model'
import { TiersTabView } from './TiersTab.sections'
import type { TiersTabProps } from './TiersTab.types'

/**
 * Tiers tab — enabled toggle + cross-field guard + embedded tier table +
 * Add/Save Chances buttons.
 */
export const TiersTab: FC<TiersTabProps> = (props) => {
  const [draft, setDraft] = useState<TierDraftState>(() => ({
    source: props.tiers,
    byId: EMPTY_TIER_DRAFTS,
  }))
  const draftById = getActiveTierDrafts(draft, props.tiers)
  const draftTiers = useMemo(() => applyTierDrafts(props.tiers, draftById), [draftById, props.tiers])
  const sums = useMemo(() => computeTierSums(draftTiers), [draftTiers])
  const onTierChange = (id: number, patch: Partial<EmbeddedTierRow>) => {
    setDraft((previous) => patchTierDraft(previous, props.tiers, id, patch))
  }
  return <TiersTabView {...props} tiers={draftTiers} sums={sums} onTierChange={onTierChange} />
}

export type { TiersTabProps } from './TiersTab.types'
