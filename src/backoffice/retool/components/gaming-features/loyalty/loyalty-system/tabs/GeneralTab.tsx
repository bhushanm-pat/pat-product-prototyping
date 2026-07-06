import { EditorSection } from '@/backoffice/retool/shared/editor'
import type { XpVariantIdPickerBridge } from '@/backoffice/retool/shared/pickers/xp-variant-picker'
import type { FC } from 'react'
import type {
  LoyaltyLevelType,
  LoyaltySystem,
} from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/model/types'
import type { SystemErrors } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/validation/validation'
import { DescriptionField, GeneralFlags, IdentityFields, TagsEditorField, XpGoalFields } from './GeneralTab.sections'

/** Props for the General tab. */
export interface GeneralTabProps {
  system: LoyaltySystem
  errors: SystemErrors
  xpVariants: XpVariantIdPickerBridge
  tagsDictionary: readonly { name: string }[]
  taggingEnabled: boolean
  timeBoxedEnabled: boolean
  isEdit: boolean
  onChange: (patch: Partial<LoyaltySystem>) => void
  onTypeChange: (next: LoyaltyLevelType) => void
}

/** General card — identity, type, activation flags, thresholds, xp goal wiring. */
export const GeneralTab: FC<GeneralTabProps> = ({
  system,
  errors,
  xpVariants,
  tagsDictionary,
  taggingEnabled,
  timeBoxedEnabled,
  onChange,
  onTypeChange,
}) => (
  <EditorSection flushTop title='General' data-testid='editor-section-general'>
    <IdentityFields
      system={system}
      errors={errors}
      xpVariants={xpVariants}
      timeBoxedEnabled={timeBoxedEnabled}
      onChange={onChange}
      onTypeChange={onTypeChange}
    />
    <GeneralFlags system={system} locked={system.locked} onChange={onChange} />
    <DescriptionField system={system} onChange={onChange} />
    {taggingEnabled && <TagsEditorField system={system} tagsDictionary={tagsDictionary} onChange={onChange} />}
    {system.giveXpGoals && system.type !== 'time_boxed' && (
      <XpGoalFields system={system} errors={errors} onChange={onChange} />
    )}
  </EditorSection>
)
