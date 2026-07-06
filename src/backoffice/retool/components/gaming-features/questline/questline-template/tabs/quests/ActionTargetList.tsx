/**
 * ActionTargetList — per-quest action-target master-detail editor. The detail
 * pane renders a different sub-form per target type, with catalog-backed
 * pickers/selects so admins don't have to paste identifiers by hand.
 */

import { Button, Field, Input, ListDetail, Multiselect, Select, Stack } from '@/backoffice/retool/shared/ui'
import { GamePicker } from '@/backoffice/retool/shared/pickers/game-picker'
import { PurchaseOfferPicker, type OfferPickerFilter } from '@/backoffice/retool/shared/pickers/purchase-offer-picker'
import { useState, type FC } from 'react'
import type { QuestlineRetoolInputs } from '@/backoffice/retool/components/gaming-features/questline/questline-template/bridge/retoolBridge'
import type {
  ActionTarget,
  ActionTargetType,
} from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/types'
import type { ActionTargetErrors } from '@/backoffice/retool/components/gaming-features/questline/questline-template/validation/validation'
import styles from '@/backoffice/retool/components/gaming-features/questline/questline-template/QuestlineTemplateEditor.module.css'

/** Filter imposed on the action-target offer picker. Mirrors the legacy
 *  `purchaseOffersList` WHERE clause (`type='reward'` + `active=true`) so
 *  the same offer set remains reachable. */
const PURCHASE_OFFER_FILTER: OfferPickerFilter = {
  type: 'reward',
  active: true,
}

/** Stable empty-array reference used when the action target has no offer. */
const EMPTY_OFFER_CODES: readonly string[] = []

/** Props for `ActionTargetList`. */
export interface ActionTargetListProps {
  targets: ActionTarget[]
  errorsByIndex: Map<number, ActionTargetErrors>
  onAdd: (type: ActionTargetType) => void
  onRemove: (index: number) => void
  onChange: (index: number, next: ActionTarget) => void
  questId: string
  catalogs: QuestlineRetoolInputs['catalogs']
}

const TYPE_OPTIONS: { value: ActionTargetType; label: string }[] = [
  { value: 'QUESTLINE', label: 'Linked Questline' },
  { value: 'CHAIN_OFFER', label: 'Chain Offer' },
  { value: 'PURCHASE_OFFER', label: 'Purchase Offer' },
  { value: 'GAME', label: 'Game Selection' },
  { value: 'URL', label: 'External URL' },
]

/** ActionTargetList — per-quest action-target master-detail editor. */
export const ActionTargetList: FC<ActionTargetListProps> = ({
  targets,
  errorsByIndex,
  onAdd,
  onRemove,
  onChange,
  questId,
  catalogs,
}) => {
  const [selected, setSelected] = useState(0)
  const safeIdx = targets.length === 0 ? -1 : Math.min(selected, targets.length - 1)
  return (
    <div className={styles.cardStack}>
      <div className={styles.actionTargetToolbar}>
        <span className={styles.actionTargetToolbarLabel}>Add an action target</span>
        <Stack direction='row' gap='xs' align='center' wrap>
          {TYPE_OPTIONS.map((o) => (
            <Button
              key={o.value}
              data-testid={`${questId}-add-target-${o.value}`}
              size='sm'
              variant='ghost'
              onClick={() => {
                onAdd(o.value)
                setSelected(targets.length)
              }}
            >
              + {o.label}
            </Button>
          ))}
        </Stack>
      </div>
      {targets.length > 0 && (
        <ListDetail<ActionTarget>
          data-testid={`${questId}-target`}
          items={targets}
          selectedIndex={safeIdx}
          onSelect={setSelected}
          onRemove={(i) => {
            onRemove(i)
            setSelected((prev) => Math.max(0, Math.min(prev, targets.length - 2)))
          }}
          masterTitle='Targets'
          emptyMessage='No action targets yet.'
          renderRow={(t, i) => ({
            title: `${String(i + 1)}. ${t.type}`,
            subtitle: describeTarget(t),
            hasError: Object.keys(errorsByIndex.get(i) ?? {}).length > 0,
          })}
          renderDetail={(t, i) => (
            <ActionTargetFields
              target={t}
              errors={errorsByIndex.get(i) ?? {}}
              slug={`${questId}-target-${String(i)}`}
              catalogs={catalogs}
              onChange={(next) => onChange(i, next)}
            />
          )}
        />
      )}
    </div>
  )
}

/** One-line subtitle for an action-target master row. */
function describeTarget(t: ActionTarget): string {
  switch (t.type) {
    case 'QUESTLINE':
    case 'CHAIN_OFFER':
      return t.templateCode.length > 0 ? t.templateCode : '(pick one)'
    case 'PURCHASE_OFFER':
      return t.offerCode.length > 0 ? t.offerCode : '(pick offer)'
    case 'URL':
      return t.url.length > 0 ? t.url : '(paste url)'
    case 'GAME':
      return `${String(t.gameCodes.length)} games, ${String(t.supplierCodes.length)} suppliers, ${String(t.gameTypes.length)} types`
  }
}

/** Internal props shared by every per-type action-target sub-form. */
interface FieldsProps {
  target: ActionTarget
  errors: ActionTargetErrors
  slug: string
  catalogs: QuestlineRetoolInputs['catalogs']
  onChange: (next: ActionTarget) => void
}

/** Renders the type-specific sub-form for the selected action target. */
const ActionTargetFields: FC<FieldsProps> = (props) => {
  const { target } = props
  switch (target.type) {
    case 'QUESTLINE':
      return (
        <TemplateCodeField
          {...props}
          target={target}
          catalog={props.catalogs.questlineTemplates.data}
          placeholder='Select a questline…'
        />
      )
    case 'CHAIN_OFFER':
      return (
        <TemplateCodeField
          {...props}
          target={target}
          catalog={props.catalogs.chainOfferTemplates.data}
          placeholder='Select a chain offer…'
        />
      )
    case 'PURCHASE_OFFER':
      return <PurchaseOfferField {...props} target={target} />

    case 'URL':
      return <UrlField {...props} target={target} />
    case 'GAME':
      return <GameTargetFields {...props} target={target} />
  }
}

/** Minimal shape for catalog rows fed into the template-code dropdown. */
interface CatalogRow {
  code: string
  name: string
}

/** Renders the QUESTLINE / CHAIN_OFFER target's template-code Select. */
const TemplateCodeField: FC<
  FieldsProps & {
    target: Extract<ActionTarget, { type: 'QUESTLINE' | 'CHAIN_OFFER' }>
    catalog: readonly CatalogRow[]
    placeholder: string
  }
> = ({ target, errors, slug, catalog, placeholder, onChange }) => (
  <Field label='Template' error={errors.templateCode} slug={`${slug}-template-code`}>
    <Select
      data-testid={`${slug}-template-code`}
      value={target.templateCode}
      options={catalog.map((c) => ({ value: c.code, label: c.name }))}
      placeholder={placeholder}
      onChange={(e) => onChange({ ...target, templateCode: e.target.value })}
    />
  </Field>
)

/** Renders the PURCHASE_OFFER target's offer picker. */
const PurchaseOfferField: FC<
  FieldsProps & {
    target: Extract<ActionTarget, { type: 'PURCHASE_OFFER' }>
  }
> = ({ target, errors, slug, catalogs, onChange }) => (
  <Field label='Offer' error={errors.offerCode} slug={`${slug}-offer-code`}>
    <PurchaseOfferPicker
      data-testid={`${slug}-offer-code`}
      filter={PURCHASE_OFFER_FILTER}
      bridge={catalogs.offerPicker}
      max={1}
      value={target.offerCode.length > 0 ? [target.offerCode] : EMPTY_OFFER_CODES}
      error={errors.offerCode}
      onChange={(next) => onChange({ ...target, offerCode: next[0] ?? '' })}
    />
  </Field>
)

/** Renders the URL target's https URL text input. */
const UrlField: FC<FieldsProps & { target: Extract<ActionTarget, { type: 'URL' }> }> = ({
  target,
  errors,
  slug,
  onChange,
}) => (
  <Field label='URL' error={errors.url} slug={`${slug}-url`}>
    <Input
      data-testid={`${slug}-url`}
      value={target.url}
      placeholder='https://...'
      error={errors.url}
      onChange={(e) => onChange({ ...target, url: e.target.value })}
    />
  </Field>
)

/** Renders the GAME target's gameCodes / supplierCodes / gameTypes filters. */
const GameTargetFields: FC<FieldsProps & { target: Extract<ActionTarget, { type: 'GAME' }> }> = ({
  target,
  errors,
  slug,
  catalogs,
  onChange,
}) => (
  <>
    <Field label='Game codes' error={errors.game} slug={`${slug}-game-codes`}>
      <GamePicker
        data-testid={`${slug}-game-codes`}
        max={Infinity}
        scope='active'
        value={target.gameCodes}
        bridge={catalogs.gamePicker}
        onChange={(next) => onChange({ ...target, gameCodes: next })}
      />
    </Field>
    <Field label='Supplier codes' slug={`${slug}-supplier-codes`}>
      <Multiselect
        data-testid={`${slug}-supplier-codes`}
        value={target.supplierCodes}
        options={catalogs.questSuppliers.data.map((s) => ({
          value: s.code,
          label: s.title,
        }))}
        allowCustom
        onChange={(next) => onChange({ ...target, supplierCodes: next })}
      />
    </Field>
    <Field label='Game types' slug={`${slug}-game-types`}>
      <Select
        data-testid={`${slug}-game-types`}
        value={target.gameTypes[0] ?? ''}
        options={catalogs.gameTypes.data.map((g) => ({
          value: g.code,
          label: g.code,
        }))}
        placeholder='Any'
        onChange={(e) =>
          onChange({
            ...target,
            gameTypes: e.target.value.length === 0 ? [] : [e.target.value],
          })
        }
      />
    </Field>
  </>
)
