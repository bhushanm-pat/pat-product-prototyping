import { Field, FieldGrid, Input, Multiselect, Select } from '@/backoffice/retool/shared/ui'
import { CountryPurchaseThresholdList } from './CountryPurchaseThresholdList'
import { GamePicker, type GamePickerBridge } from '@/backoffice/retool/shared/pickers/game-picker'
import { PurchaseOfferPicker, type OfferPickerBridge } from '@/backoffice/retool/shared/pickers/purchase-offer-picker'
import { XpVariantPicker, type XpVariantPickerBridge } from '@/backoffice/retool/shared/pickers/xp-variant-picker'
import { isOneOf } from '@/backoffice/retool/shared/retool'
import { useEffect, useMemo, type FC } from 'react'
import type {
  Quest,
  QuestSupplierRow,
} from '@/backoffice/retool/components/gaming-features/questline/questline-template/bridge/retoolBridge'
import {
  CURRENCY_FILTER_VALUES,
  type ProgressEvent,
} from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/types'
import type { QuestErrors } from '@/backoffice/retool/components/gaming-features/questline/questline-template/validation/validation'
import {
  CURRENCY_FILTER_OPTIONS,
  PURCHASE_CURRENCY_OPTIONS,
  PURCHASE_OFFER_FILTER,
  XP_VARIANT_FILTER,
  shouldEnsureGameTypes,
  shouldEnsureQuestSuppliers,
  visibleFieldsForEvent,
} from './QuestEventFields.model'

/** Stable empty-array reference used when no variant is selected. */
const EMPTY_XP_CODES: readonly string[] = []
/** Stable empty-array reference used when no offer is selected. */
const EMPTY_OFFER_CODES: readonly string[] = []

/** Props for QuestEventFields. */
export interface QuestEventFieldsProps {
  quest: Quest
  errors: QuestErrors
  onChange: (patch: Partial<Quest>) => void
  slug: string
  xpVariantPicker: XpVariantPickerBridge
  offerPicker: OfferPickerBridge
  gamePicker: GamePickerBridge
  questSuppliers: readonly QuestSupplierRow[]
  gameTypes: readonly string[]
  onEnsureQuestSuppliers?: () => void
  onEnsureGameTypes?: () => void
}

/** QuestEventFields — per-event progressive disclosure of quest-contribution
 *  fields. Mirrors prod `QLQuestsFormQuestContainer.rsx` visibility rules
 *  byte-for-byte. */
export const QuestEventFields: FC<QuestEventFieldsProps> = (props) => {
  const event = props.quest.progressEvent
  useEnsureCatalogs(event, props)
  const visible = visibleFieldsForEvent(event)
  if (visible.size === 0) return null
  return (
    <FieldGrid>
      {visible.has('unitsToCompletion') && <UnitsField {...props} />}
      {visible.has('xpVariantCode') && <XpVariantField {...props} />}
      {visible.has('purchaseOfferTemplateCode') && <PurchaseOfferField {...props} />}
      {visible.has('purchaseCurrency') && <PurchaseCurrencyField {...props} />}
      {visible.has('minAmount') && <MinAmountField {...props} />}
      {visible.has('countryPurchaseThresholds') && (
        <CountryPurchaseThresholdList
          thresholds={props.quest.countryPurchaseThresholds}
          onChange={(next) => props.onChange({ countryPurchaseThresholds: next })}
          slug={props.slug}
        />
      )}
      {visible.has('currencyFilter') && <CurrencyFilterField {...props} />}
      {visible.has('minWager') && <MinWagerField {...props} />}
      {visible.has('minEntryFee') && <MinEntryFeeField {...props} />}
      {visible.has('maxRank') && <MaxRankField {...props} />}
      {visible.has('gameCodes') && <GameCodesField {...props} />}
      {visible.has('suppliers') && <SuppliersField {...props} />}
      {visible.has('gameTypes') && <GameTypesField {...props} />}
    </FieldGrid>
  )
}

/** Trigger catalog fetches for per-event fields the first time the event
 *  selects them. The shared <GamePicker> manages its own fetch lifecycle
 *  on modal open, so no `gameProducts` ensure fires from here. */
function useEnsureCatalogs(event: ProgressEvent, props: QuestEventFieldsProps): void {
  const { onEnsureQuestSuppliers, onEnsureGameTypes } = props
  useEffect(() => {
    if (shouldEnsureGameTypes(event)) onEnsureGameTypes?.()
  }, [event, onEnsureGameTypes])
  useEffect(() => {
    if (shouldEnsureQuestSuppliers(event)) onEnsureQuestSuppliers?.()
  }, [event, onEnsureQuestSuppliers])
}

/** Renders the unitsToCompletion input (relabeled for EARN_LOYALTY_XP). */
const UnitsField: FC<QuestEventFieldsProps> = ({ quest, errors, onChange, slug }) => {
  const isXp = quest.progressEvent === 'EARN_LOYALTY_XP'
  const label = isXp ? 'XP required (units to completion)' : 'Units to completion'
  const testId = isXp ? `${slug}-xp-required` : `${slug}-units`
  return (
    <Field label={label} error={errors.unitsToCompletion} slug={isXp ? `${slug}-xp-required` : `${slug}-units`}>
      <Input
        data-testid={testId}
        type='number'
        value={String(quest.unitsToCompletion)}
        onChange={(e) =>
          onChange({
            unitsToCompletion: e.target.value.length === 0 ? 0 : Number(e.target.value),
          })
        }
      />
    </Field>
  )
}

/** Renders the GC/SC currency-filter Select. */
const CurrencyFilterField: FC<QuestEventFieldsProps> = ({ quest, onChange, slug }) => (
  <Field label='Currency filter' slug={`${slug}-currency`}>
    <Select
      data-testid={`${slug}-currency`}
      value={quest.currencyFilter ?? ''}
      options={CURRENCY_FILTER_OPTIONS}
      placeholder='Any'
      onChange={(e) => {
        const nextCurrencyFilter = e.target.value
        if (nextCurrencyFilter.length === 0) {
          onChange({ currencyFilter: null })
          return
        }
        if (isOneOf(nextCurrencyFilter, CURRENCY_FILTER_VALUES)) {
          onChange({ currencyFilter: nextCurrencyFilter })
        }
      }}
    />
  </Field>
)

/** Renders the minWager decimal input for wager-based events. */
const MinWagerField: FC<QuestEventFieldsProps> = ({ quest, errors, onChange, slug }) => (
  <Field label='Min wager' error={errors.minWager} slug={`${slug}-min-wager`}>
    <Input
      data-testid={`${slug}-min-wager`}
      type='text'
      inputMode='decimal'
      value={quest.minWager ?? ''}
      placeholder='0.000'
      onChange={(e) =>
        onChange({
          minWager: e.target.value.length === 0 ? null : e.target.value,
        })
      }
    />
  </Field>
)

/** Renders the shared GamePicker bound to the quest's gameCodes filter. */
const GameCodesField: FC<QuestEventFieldsProps> = ({ quest, onChange, slug, gamePicker }) => (
  // Prod parity: no allowCustom — invalid game codes cannot be saved.
  <Field label='Game codes' slug={`${slug}-games`}>
    <GamePicker
      data-testid={`${slug}-games`}
      max={Infinity}
      scope='active'
      value={quest.gameCodes}
      bridge={gamePicker}
      onChange={(next) => onChange({ gameCodes: next })}
    />
  </Field>
)

/** Renders the supplier multiselect bound to the questSuppliers catalog. */
const SuppliersField: FC<QuestEventFieldsProps> = ({ quest, onChange, slug, questSuppliers }) => (
  // Prod parity: GameTargetSuppliers Multiselect is bound to
  // GetQLSuppliersQuery (data) with values=item.code, labels=item.title.
  // No allowCustom.
  <Field label='Suppliers' slug={`${slug}-suppliers`}>
    <Multiselect
      data-testid={`${slug}-suppliers`}
      value={quest.suppliers}
      options={questSuppliers.map((s) => ({ value: s.code, label: s.title }))}
      onChange={(next) => onChange({ suppliers: next })}
    />
  </Field>
)

/** Renders the game-types multiselect bound to the gameTypes catalog. */
const GameTypesField: FC<QuestEventFieldsProps> = ({ quest, onChange, slug, gameTypes }) => (
  <Field label='Game types' slug={`${slug}-game-types`}>
    <Multiselect
      data-testid={`${slug}-game-types`}
      value={quest.gameTypes}
      options={gameTypes.map((t) => ({ value: t, label: t }))}
      allowCustom
      onChange={(next) => onChange({ gameTypes: next })}
    />
  </Field>
)

/** Renders the purchase-offer picker for the PURCHASE_OFFER event. */
const PurchaseOfferField: FC<QuestEventFieldsProps> = ({ quest, errors, onChange, slug, offerPicker }) => (
  <Field label='Purchase offer' error={errors.purchaseOfferTemplateCode} slug={`${slug}-offer`}>
    <PurchaseOfferPicker
      data-testid={`${slug}-offer`}
      filter={PURCHASE_OFFER_FILTER}
      bridge={offerPicker}
      max={1}
      value={
        quest.purchaseOfferTemplateCode !== null && quest.purchaseOfferTemplateCode.length > 0
          ? [quest.purchaseOfferTemplateCode]
          : EMPTY_OFFER_CODES
      }
      error={errors.purchaseOfferTemplateCode}
      onChange={(next) => {
        const picked = next[0] ?? ''
        onChange({
          purchaseOfferTemplateCode: picked.length === 0 ? null : picked,
        })
      }}
    />
  </Field>
)

/** Renders the purchase-currency Select (USD only) for PURCHASE events. */
const PurchaseCurrencyField: FC<QuestEventFieldsProps> = ({ quest, onChange, slug }) => (
  <Field label='Purchase currency' slug={`${slug}-purchase-currency`}>
    <Select
      data-testid={`${slug}-purchase-currency`}
      value={quest.purchaseCurrency ?? ''}
      options={PURCHASE_CURRENCY_OPTIONS}
      placeholder='Any'
      onChange={(e) =>
        onChange({
          purchaseCurrency: e.target.value.length === 0 ? null : e.target.value,
        })
      }
    />
  </Field>
)

/** Renders the minAmount decimal input for PURCHASE events. */
const MinAmountField: FC<QuestEventFieldsProps> = ({ quest, errors, onChange, slug }) => (
  <Field label='Min amount' error={errors.minAmount} slug={`${slug}-min-amount`}>
    <Input
      data-testid={`${slug}-min-amount`}
      type='text'
      inputMode='decimal'
      value={quest.minAmount ?? ''}
      placeholder='0.000'
      onChange={(e) =>
        onChange({
          minAmount: e.target.value.length === 0 ? null : e.target.value,
        })
      }
    />
  </Field>
)

/** Renders the XP-variant picker for the EARN_LOYALTY_XP event. */
const XpVariantField: FC<QuestEventFieldsProps> = ({ quest, errors, onChange, slug, xpVariantPicker }) => {
  const value = useMemo(
    () => (quest.xpVariantCode !== null && quest.xpVariantCode.length > 0 ? [quest.xpVariantCode] : EMPTY_XP_CODES),
    [quest.xpVariantCode],
  )
  return (
    <Field label='XP variant' error={errors.xpVariantCode} slug={`${slug}-xp-variant`}>
      <XpVariantPicker
        data-testid={`${slug}-xp-variant`}
        filter={XP_VARIANT_FILTER}
        bridge={xpVariantPicker}
        max={1}
        value={value}
        onChange={(next) =>
          onChange({
            xpVariantCode: next[0] !== undefined && next[0].length > 0 ? next[0] : null,
          })
        }
        placeholder='Select a variant…'
        error={errors.xpVariantCode}
      />
    </Field>
  )
}

/** Renders the minEntryFee decimal input for contest events. */
const MinEntryFeeField: FC<QuestEventFieldsProps> = ({ quest, errors, onChange, slug }) => (
  <Field label='Minimum entry fee' error={errors.minEntryFee} slug={`${slug}-min-entry-fee`}>
    <Input
      data-testid={`${slug}-min-entry-fee`}
      type='text'
      inputMode='decimal'
      value={quest.minEntryFee ?? ''}
      placeholder='0.000'
      onChange={(e) =>
        onChange({
          minEntryFee: e.target.value.length === 0 ? null : e.target.value,
        })
      }
    />
  </Field>
)

/** Renders the maxRank integer input for the CONTEST_RANK event. */
const MaxRankField: FC<QuestEventFieldsProps> = ({ quest, errors, onChange, slug }) => (
  <Field label='Max rank' error={errors.maxRank} slug={`${slug}-max-rank`}>
    <Input
      data-testid={`${slug}-max-rank`}
      type='number'
      value={quest.maxRank === null ? '' : String(quest.maxRank)}
      onChange={(e) =>
        onChange({
          maxRank: e.target.value.length === 0 ? null : Number(e.target.value),
        })
      }
    />
  </Field>
)
