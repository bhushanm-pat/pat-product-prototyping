import {
  Badge,
  Banner,
  Button,
  Card,
  Field,
  FieldGrid,
  ImageUrlSlot,
  Input,
  Modal,
  Select,
  Stack,
} from '@/backoffice/retool/shared/ui'
import { hasPresentMessages } from '@/backoffice/retool/shared/editor'
import { useState, type FC } from 'react'
import { removeAt } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/model/helpers'
import {
  EMPTY_BENEFIT,
  type LoyaltyLevel,
  type LoyaltyLevelBenefit,
} from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/model/types'
import {
  validateBenefit,
  type LevelErrors,
} from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/validation/validation'
import {
  BENEFIT_TYPE_OPTIONS,
  emptyBenefitUrlToNull,
  existingBenefitLabels,
  formatBenefitValueSuffix,
  hasSavedBenefitErrors,
  patchBenefitType,
  saveBenefitDraft,
  type BenefitModalState,
} from './LevelBenefits.model'

/** Props for the benefits section on a single level. */
export interface LevelBenefitsProps {
  index: number
  level: LoyaltyLevel
  errors: LevelErrors
  onPatch: (delta: Partial<LoyaltyLevel>) => void
}

/**
 * Benefits editor — mirrors prod LoyaltyLevelBenefitsContainer +
 * LoyaltyLevelBenefitModal.rsx. Gated by LoyaltyClubBenefitsEnabled.
 */
export const LevelBenefits: FC<LevelBenefitsProps> = ({ index, level, errors, onPatch }) => {
  const [modalState, setModalState] = useState<BenefitModalState | null>(null)

  const close = (): void => setModalState(null)
  const onSaveBenefit = (benefit: LoyaltyLevelBenefit): void => {
    if (modalState === null) return
    onPatch({ benefits: saveBenefitDraft(level.benefits, modalState, benefit) })
    close()
  }

  return (
    <Card
      title={`Benefits (${String(level.benefits.length)})`}
      data-testid={`loyalty-level-benefits-${String(index)}`}
      headerRight={
        <Button
          data-testid={`loyalty-level-benefits-add-${String(index)}`}
          variant='secondary'
          size='sm'
          onClick={() => setModalState({ mode: 'add', idx: level.benefits.length })}
        >
          + Add Benefit
        </Button>
      }
    >
      <BenefitsBody
        index={index}
        benefits={level.benefits}
        errors={errors}
        onEdit={(i) => setModalState({ mode: 'edit', idx: i })}
        onRemove={(i) => onPatch({ benefits: removeAt(level.benefits, i) })}
      />
      {modalState !== null && (
        <BenefitModal
          open
          mode={modalState.mode}
          initial={
            modalState.mode === 'add' ? { ...EMPTY_BENEFIT } : { ...(level.benefits[modalState.idx] ?? EMPTY_BENEFIT) }
          }
          existingLabels={existingBenefitLabels(level.benefits, modalState)}
          onCancel={close}
          onSave={onSaveBenefit}
        />
      )}
    </Card>
  )
}

/** Props for the body of the per-level benefits card. */
interface BenefitsBodyProps {
  index: number
  benefits: readonly LoyaltyLevelBenefit[]
  errors: LevelErrors
  onEdit: (i: number) => void
  onRemove: (i: number) => void
}

/** Renders the saved benefits list for one level (or an empty banner). */
const BenefitsBody: FC<BenefitsBodyProps> = ({ index, benefits, errors, onEdit, onRemove }) => {
  const hasSavedErrors = hasSavedBenefitErrors(errors)
  return (
    <>
      {benefits.length === 0 ? (
        <Banner tone='info' data-testid={`loyalty-level-benefits-empty-${String(index)}`}>
          No benefits configured for this level.
        </Banner>
      ) : (
        <BenefitList benefits={benefits} levelIndex={index} onEdit={onEdit} onRemove={onRemove} />
      )}
      {hasSavedErrors === true && (
        <Banner tone='error' data-testid={`loyalty-level-benefits-error-${String(index)}`}>
          One or more benefits are invalid. Edit them to fix.
        </Banner>
      )}
    </>
  )
}

/** Props for the list of benefit rows within a level. */
interface BenefitListProps {
  benefits: readonly LoyaltyLevelBenefit[]
  levelIndex: number
  onEdit: (i: number) => void
  onRemove: (i: number) => void
}

/** Vertical stack of saved benefit rows for one level. */
const BenefitList: FC<BenefitListProps> = ({ benefits, levelIndex, onEdit, onRemove }) => (
  <Stack direction='column' gap='sm'>
    {benefits.map((b, i) => (
      <BenefitRow
        key={`${b.label}-${String(i)}`}
        benefit={b}
        index={i}
        levelIndex={levelIndex}
        onEdit={onEdit}
        onRemove={onRemove}
      />
    ))}
  </Stack>
)

/** Props for one saved benefit row (read-only with edit/remove actions). */
interface BenefitRowProps {
  benefit: LoyaltyLevelBenefit
  index: number
  levelIndex: number
  onEdit: (i: number) => void
  onRemove: (i: number) => void
}

/** Single saved benefit row with type badge, label, and edit/remove buttons. */
const BenefitRow: FC<BenefitRowProps> = ({ benefit, index, levelIndex, onEdit, onRemove }) => (
  <Stack direction='row' gap='sm'>
    <Badge tone='success'>{benefit.type}</Badge>
    <span data-testid={`loyalty-level-benefit-label-${String(levelIndex)}-${String(index)}`}>
      {benefit.label}
      {formatBenefitValueSuffix(benefit)}
    </span>
    <Button
      data-testid={`loyalty-level-benefit-edit-${String(levelIndex)}-${String(index)}`}
      variant='ghost'
      size='sm'
      onClick={() => onEdit(index)}
    >
      Edit
    </Button>
    <Button
      data-testid={`loyalty-level-benefit-remove-${String(levelIndex)}-${String(index)}`}
      variant='ghost'
      size='sm'
      onClick={() => onRemove(index)}
    >
      Remove
    </Button>
  </Stack>
)

/** Props for the add/edit benefit modal dialog. */
interface BenefitModalProps {
  open: boolean
  mode: 'add' | 'edit'
  initial: LoyaltyLevelBenefit
  existingLabels: readonly string[]
  onCancel: () => void
  onSave: (b: LoyaltyLevelBenefit) => void
}

/** Modal dialog for adding or editing one benefit on a level. */
const BenefitModal: FC<BenefitModalProps> = ({ open, mode, initial, existingLabels, onCancel, onSave }) => {
  const [draft, setDraft] = useState<LoyaltyLevelBenefit>(initial)
  const liveErrors = validateBenefit(draft)
  const labelTrim = draft.label.trim()
  if (labelTrim.length > 0 && existingLabels.includes(labelTrim)) {
    liveErrors.label = 'Label must be unique within this level.'
  }
  const hasLive = hasPresentMessages(Object.values(liveErrors))
  return (
    <Modal
      open={open}
      title={mode === 'add' ? 'Add Benefit' : 'Edit Benefit'}
      onDismiss={onCancel}
      data-testid='loyalty-benefit-modal'
      actions={
        <>
          <Button data-testid='loyalty-benefit-cancel' variant='ghost' onClick={onCancel}>
            Cancel
          </Button>
          <Button data-testid='loyalty-benefit-save' variant='primary' disabled={hasLive} onClick={() => onSave(draft)}>
            Save
          </Button>
        </>
      }
    >
      <BenefitFields draft={draft} liveErrors={liveErrors} onChange={setDraft} />
    </Modal>
  )
}

/** Props for the benefit-modal field set. */
interface BenefitFieldsProps {
  draft: LoyaltyLevelBenefit
  liveErrors: ReturnType<typeof validateBenefit>
  onChange: (next: LoyaltyLevelBenefit) => void
}

/** Field set rendered inside the benefit modal (label, type, value, icon). */
const BenefitFields: FC<BenefitFieldsProps> = ({ draft, liveErrors, onChange }) => (
  <FieldGrid>
    <Field label='Label' error={liveErrors.label}>
      <Input
        data-testid='loyalty-benefit-label'
        value={draft.label}
        error={liveErrors.label}
        onChange={(e) => onChange({ ...draft, label: e.target.value })}
      />
    </Field>
    <Field label='Type' error={liveErrors.type}>
      <Select
        data-testid='loyalty-benefit-type'
        options={BENEFIT_TYPE_OPTIONS}
        value={draft.type}
        onChange={(e) => onChange(patchBenefitType(draft, e.target.value))}
      />
    </Field>
    {draft.type === 'PERCENTAGE' && (
      <Field label='Value (0–1 = 0%–100%)' error={liveErrors.value}>
        <Input
          type='number'
          step='0.01'
          data-testid='loyalty-benefit-value'
          value={draft.value === null ? '' : String(draft.value)}
          error={liveErrors.value}
          onChange={(e) =>
            onChange({
              ...draft,
              value: e.target.value.length > 0 ? Number(e.target.value) : null,
            })
          }
        />
      </Field>
    )}
    <ImageUrlSlot
      label='Icon URL'
      value={draft.iconUrl}
      placeholder='https://…'
      error={liveErrors.iconUrl}
      onChange={(next) =>
        onChange({
          ...draft,
          iconUrl: emptyBenefitUrlToNull(next),
        })
      }
      data-testid='loyalty-benefit-icon'
    />
  </FieldGrid>
)
