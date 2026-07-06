import { Field, FieldGrid, ImageUrlSlot, Input, Stack } from '@/backoffice/retool/shared/ui'
import { EditorSection, hasPresentMessages, leadingIndex, MasterDetailSection } from '@/backoffice/retool/shared/editor'
import { useState, type FC } from 'react'
import {
  EMPTY_ENCOURAGEMENT,
  type LoyaltySystem,
  type ProgressEncouragement,
} from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/model/types'
import type {
  EncouragementErrors,
  SystemErrors,
} from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/validation/validation'
import { removeAt, updateAt } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/model/helpers'

/** Props for the Encouragements tab. */
export interface EncouragementsTabProps {
  system: LoyaltySystem
  encouragementsErrors: SystemErrors['encouragements']
  topErrors: SystemErrors
  onPatch: (patch: Partial<LoyaltySystem>) => void
}

/**
 * Master-detail list of progress encouragements (prod: threshold + message).
 * The level-up toast icon is rendered in its own sibling card so it is
 * easier to find and does not compete with the encouragements list.
 */
export const EncouragementsTab: FC<EncouragementsTabProps> = ({
  system,
  encouragementsErrors: errors,
  topErrors,
  onPatch,
}) => (
  <Stack direction='column' gap='md'>
    <EncouragementsCard
      encouragements={system.progressEncouragements}
      errors={errors}
      onChange={(next) => onPatch({ progressEncouragements: next })}
    />
    <LevelUpToastCard
      iconUrl={system.levelUpToastIconUrl}
      error={topErrors.levelUpToastIconUrl}
      onChange={(levelUpToastIconUrl) => onPatch({ levelUpToastIconUrl })}
    />
  </Stack>
)

/** Props for the master/detail card that lists progress-encouragement rows. */
interface EncouragementsCardProps {
  encouragements: readonly ProgressEncouragement[]
  errors: SystemErrors['encouragements']
  onChange: (next: ProgressEncouragement[]) => void
}

/** Master/detail card for editing progress-encouragement messages. */
const EncouragementsCard: FC<EncouragementsCardProps> = ({ encouragements, errors, onChange }) => {
  const [selected, setSelected] = useState(0)
  const safeIdx = encouragements.length === 0 ? -1 : Math.min(selected, encouragements.length - 1)
  return (
    <MasterDetailSection<ProgressEncouragement>
      flushTop
      sectionTestid='editor-section-encouragements'
      data-testid='loyalty-enc'
      title={`Encouragements (${String(encouragements.length)})`}
      errorMessage={errors.list}
      errorMessageTestid='loyalty-enc-banner'
      items={encouragements}
      selectedIndex={safeIdx}
      onSelect={setSelected}
      onAdd={() => {
        onChange([...encouragements, { ...EMPTY_ENCOURAGEMENT }])
        setSelected(encouragements.length)
      }}
      onRemove={(i) => {
        onChange(removeAt(encouragements, i))
        setSelected((prev) => Math.max(0, Math.min(prev, encouragements.length - 2)))
      }}
      masterTitle='Encouragements'
      addLabel='+ Add encouragement'
      emptyMessage='No progress encouragements yet. Add one to nudge users toward the next XP goal.'
      renderRow={(enc, i) => ({
        leading: leadingIndex(i),
        title: `threshold ${String(enc.progressThreshold)}`,
        subtitle: enc.message.length > 40 ? `${enc.message.slice(0, 40)}…` : enc.message,
        hasError: hasEncError(errors.rows[i]),
      })}
      renderDetail={(enc, i) => (
        <EncFields
          index={i}
          enc={enc}
          errors={errors.rows[i] ?? {}}
          onPatch={(delta) => onChange(updateAt(encouragements, i, delta))}
        />
      )}
    />
  )
}

/** Props for the level-up toast icon URL editor card. */
interface LevelUpToastCardProps {
  iconUrl: string | null
  error: string | undefined
  onChange: (next: string | null) => void
}

/** Card that edits the icon URL shown in the level-up toast. */
const LevelUpToastCard: FC<LevelUpToastCardProps> = ({ iconUrl, error, onChange }) => (
  <EditorSection
    title='Level-up toast'
    data-testid='editor-section-level-up-toast'
    subtitle='Shown to the user the moment they cross into a new tier.'
  >
    <ImageUrlSlot
      label='Toast icon URL'
      description='Direct URL to a PNG / SVG / JPG — ≤ 256 characters.'
      error={error}
      value={iconUrl}
      placeholder='https://'
      translation={{
        translationKey: 'system.levelUpToastIconUrl',
        sourceValue: iconUrl ?? '',
        isUrl: true,
      }}
      onChange={(next) => onChange(next.length > 0 ? next : null)}
      data-testid='loyalty-level-up-toast-icon'
    />
  </EditorSection>
)

/** Returns true when any field on the encouragement row has an error. */
function hasEncError(errors: EncouragementErrors | undefined): boolean {
  if (errors === undefined) return false
  return hasPresentMessages(Object.values(errors))
}

/** Props for the detail-pane fields of one encouragement row. */
interface EncFieldsProps {
  index: number
  enc: ProgressEncouragement
  errors: EncouragementErrors
  onPatch: (delta: Partial<ProgressEncouragement>) => void
}

/** Detail-pane fields for one encouragement row (threshold + message). */
const EncFields: FC<EncFieldsProps> = ({ index, enc, errors, onPatch }) => (
  <>
    <FieldGrid>
      <Field
        label='Progress threshold'
        error={errors.progressThreshold}
        hint='Fraction of the way to the next level — 0 (0%) to 1 (100%).'
      >
        <Input
          type='number'
          step='0.01'
          min='0'
          max='1'
          data-testid={`loyalty-enc-threshold-${String(index)}`}
          value={String(enc.progressThreshold)}
          error={errors.progressThreshold}
          onChange={(e) =>
            onPatch({
              progressThreshold: e.target.value.length > 0 ? Number(e.target.value) : 0,
            })
          }
        />
      </Field>
    </FieldGrid>
    <Field
      label='Message'
      error={errors.message}
      translation={{
        translationKey: `encouragement[${enc.translationKey ?? String(index)}].message`,
        sourceValue: enc.message,
      }}
      hint='Shown to the user at this threshold. Keep it short — one line fits best on mobile.'
    >
      <Input
        data-testid={`loyalty-enc-message-${String(index)}`}
        value={enc.message}
        placeholder='Almost there — 100 more XP to unlock the next tier!'
        error={errors.message}
        onChange={(e) => onPatch({ message: e.target.value })}
      />
    </Field>
  </>
)
