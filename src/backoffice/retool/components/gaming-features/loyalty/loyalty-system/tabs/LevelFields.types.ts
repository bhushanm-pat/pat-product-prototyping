import type { RetoolFlags } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/bridge/retoolBridge'
import type {
  LoyaltyLevel,
  LoyaltyLevelType,
} from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/model/types'
import type { LevelErrors } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/validation/validation'

/** Shared props for every per-level field subcomponent. */
export interface LevelFieldsProps {
  index: number
  level: LoyaltyLevel
  levelType: LoyaltyLevelType
  locked: boolean
  flags: RetoolFlags
  errors: LevelErrors
  onPatch: (delta: Partial<LoyaltyLevel>) => void
}
