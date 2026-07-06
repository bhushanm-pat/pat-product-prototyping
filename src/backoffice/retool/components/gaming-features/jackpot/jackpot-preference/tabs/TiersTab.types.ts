import type {
  EmbeddedTierRow,
  JackpotPreference,
} from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-preference/model/types'
import type { PreferenceErrors } from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-preference/validation/validation'

/** Props for the JackpotPreference editor's Tiers tab. */
export interface TiersTabProps {
  value: JackpotPreference
  errors: PreferenceErrors
  tiers: readonly EmbeddedTierRow[]
  isEdit: boolean
  isSavingChances: boolean
  saveChancesError: string | null
  showInactiveTiers: boolean
  preferenceDisabledFromLastTierSave: boolean
  onChange: (patch: Partial<JackpotPreference>) => void
  onAddTier: () => void
  onEditTier: (row: EmbeddedTierRow) => void
  onSaveChances: (tiers: readonly EmbeddedTierRow[]) => void
  onShowInactiveTiersChange: (next: boolean) => void
}
