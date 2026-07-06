import { useState, type FC } from 'react'
import { Badge, Field, Input } from '@/backoffice/retool/shared/ui'
import { MasterDetailSection } from '@/backoffice/retool/shared/editor'
import {
  ChainOfferTemplatePicker,
  type ChainOfferTemplatePickerBridge,
} from '@/backoffice/retool/shared/pickers/chain-offer-template-picker'
import {
  PurchaseOfferPicker,
  type OfferPickerBridge,
  type OfferPickerFilter,
} from '@/backoffice/retool/shared/pickers/purchase-offer-picker'
import {
  QuestlineTemplatePicker,
  type QuestlineTemplatePickerBridge,
} from '@/backoffice/retool/shared/pickers/questline-template-picker'
import {
  type ActionTarget,
  type PlacePuzzleTemplate,
} from '@/backoffice/retool/components/gaming-features/meta-game/place-puzzle-template/model/types'
import type { TemplateErrors } from '@/backoffice/retool/components/gaming-features/meta-game/place-puzzle-template/validation/validation'
import { normalizeActionTargets } from '@/backoffice/retool/components/gaming-features/meta-game/place-puzzle-template/model/actionTargets'
import {
  TARGET_LABELS,
  renderTargetRow,
  targetKey,
  targetReference,
} from '@/backoffice/retool/components/gaming-features/meta-game/place-puzzle-template/model/targetRow'
import styles from '@/backoffice/retool/components/gaming-features/meta-game/place-puzzle-template/PlacePuzzleTemplateEditor.module.css'

/** Active reward purchase offers mirror prod's GetActivePurchaseOfferTemplates. */
const PURCHASE_OFFER_FILTER: OfferPickerFilter = {
  type: 'reward',
  active: true,
}

/** Stable empty-array reference used when a purchase-offer target is empty. */
const EMPTY_OFFER_CODES: readonly string[] = []

/** Stable empty-array reference used when a template target is empty. */
const EMPTY_TEMPLATE_CODES: readonly string[] = []

/** Props for the action-targets section. */
export interface ActionTargetsSectionProps {
  value: PlacePuzzleTemplate
  errors: TemplateErrors
  offerPicker: OfferPickerBridge
  questlineTemplatePicker: QuestlineTemplatePickerBridge
  chainOfferTemplatePicker: ChainOfferTemplatePickerBridge
  onChange: (next: PlacePuzzleTemplate) => void
}

/** Section that renders fixed production fallback slots in priority order. */
export const ActionTargetsSection: FC<ActionTargetsSectionProps> = ({
  value,
  errors,
  offerPicker,
  questlineTemplatePicker,
  chainOfferTemplatePicker,
  onChange,
}) => {
  const [selectedIdx, setSelectedIdx] = useState(0)
  const targets = normalizeActionTargets(value.actionTargets)
  const safeIdx = Math.min(selectedIdx, targets.length - 1)
  const onTargetChange = (idx: number, patch: Partial<ActionTarget>): void => {
    const nextTargets = targets.map((t, i) => (i === idx ? { ...t, ...patch } : t))
    onChange({ ...value, actionTargets: nextTargets })
  }
  return (
    <MasterDetailSection<ActionTarget>
      sectionTestid='ppt-section-action-targets'
      data-testid='ppt-target'
      title='Out-of-pieces action targets'
      subtitle='Fallback priority: questline template, chain offer template, purchase offer, then URL.'
      errorMessage={errors.actionTargets}
      errorMessageTestid='ppt-action-targets-error'
      items={targets}
      selectedIndex={safeIdx}
      onSelect={setSelectedIdx}
      masterTitle='Fallback priority'
      emptyMessage='Configure at least one fallback.'
      rowKey={targetKey}
      renderRow={(target, idx) => renderTargetRow(target, idx, errors)}
      renderDetail={(target, idx) => (
        <TargetDetail
          index={idx}
          target={target}
          errors={errors.perActionTarget[idx]}
          offerPicker={offerPicker}
          questlineTemplatePicker={questlineTemplatePicker}
          chainOfferTemplatePicker={chainOfferTemplatePicker}
          onChange={(patch) => onTargetChange(idx, patch)}
        />
      )}
    />
  )
}

/** Per-target detail props. */
interface TargetDetailProps {
  index: number
  target: ActionTarget
  errors: TemplateErrors['perActionTarget'][number] | undefined
  offerPicker: OfferPickerBridge
  questlineTemplatePicker: QuestlineTemplatePickerBridge
  chainOfferTemplatePicker: ChainOfferTemplatePickerBridge
  onChange: (patch: Partial<ActionTarget>) => void
}

/** Render a single action target detail pane with the per-type field. */
const TargetDetail: FC<TargetDetailProps> = ({
  index,
  target,
  errors,
  offerPicker,
  questlineTemplatePicker,
  chainOfferTemplatePicker,
  onChange,
}) => {
  const e = errors ?? {}
  return (
    <article className={styles.detailPane} data-testid={`ppt-target-${index}`}>
      <header className={styles.detailHead}>
        <div className={styles.detailTitleBlock}>
          <span className={styles.detailTitle}>{TARGET_LABELS[target.type]}</span>
          <span className={styles.detailMeta}>{targetReference(target)}</span>
        </div>
        <Badge data-testid={`ppt-target-${index}-type-badge`} tone='neutral'>
          {target.type}
        </Badge>
      </header>
      <TargetFields
        index={index}
        target={target}
        errors={e}
        offerPicker={offerPicker}
        questlineTemplatePicker={questlineTemplatePicker}
        chainOfferTemplatePicker={chainOfferTemplatePicker}
        onChange={onChange}
      />
    </article>
  )
}

/** Type-specific input rendered below the type select. */
interface TargetFieldsProps {
  index: number
  target: ActionTarget
  errors: NonNullable<TemplateErrors['perActionTarget'][number]>
  offerPicker: OfferPickerBridge
  questlineTemplatePicker: QuestlineTemplatePickerBridge
  chainOfferTemplatePicker: ChainOfferTemplatePickerBridge
  onChange: (patch: Partial<ActionTarget>) => void
}

/** Renders the type-specific control. */
const TargetFields: FC<TargetFieldsProps> = ({
  index,
  target,
  errors,
  offerPicker,
  questlineTemplatePicker,
  chainOfferTemplatePicker,
  onChange,
}) => {
  if (target.type === 'URL') {
    return (
      <Field label='URL' error={errors.url} slug={`ppt-target-${index}-url`}>
        <Input
          data-testid={`ppt-target-${index}-url`}
          value={target.url ?? ''}
          error={errors.url}
          onChange={(ev) => onChange({ url: ev.target.value })}
        />
      </Field>
    )
  }
  if (target.type === 'PURCHASE_OFFER') {
    return (
      <Field label='Offer code' error={errors.offerCode} slug={`ppt-target-${index}-offer-code`}>
        <PurchaseOfferPicker
          data-testid={`ppt-target-${index}-offer-code`}
          max={1}
          filter={PURCHASE_OFFER_FILTER}
          value={target.offerCode !== null && target.offerCode.length > 0 ? [target.offerCode] : EMPTY_OFFER_CODES}
          bridge={offerPicker}
          error={errors.offerCode}
          onChange={(next) => onChange({ offerCode: next[0] ?? '' })}
        />
      </Field>
    )
  }
  const value =
    target.templateCode !== null && target.templateCode.length > 0 ? [target.templateCode] : EMPTY_TEMPLATE_CODES
  const picker =
    target.type === 'QUESTLINE' ? (
      <QuestlineTemplatePicker
        data-testid={`ppt-target-${index}-template-code`}
        max={1}
        value={value}
        bridge={questlineTemplatePicker}
        error={errors.templateCode}
        onChange={(next) => onChange({ templateCode: next[0] ?? null })}
      />
    ) : (
      <ChainOfferTemplatePicker
        data-testid={`ppt-target-${index}-template-code`}
        max={1}
        value={value}
        bridge={chainOfferTemplatePicker}
        error={errors.templateCode}
        onChange={(next) => onChange({ templateCode: next[0] ?? null })}
      />
    )
  return (
    <Field
      label={target.type === 'QUESTLINE' ? 'Questline template code' : 'Chain offer template code'}
      error={errors.templateCode}
      slug={`ppt-target-${index}-template-code`}
    >
      {picker}
    </Field>
  )
}
