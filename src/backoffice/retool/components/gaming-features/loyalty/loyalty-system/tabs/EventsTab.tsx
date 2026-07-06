import { Field, FieldGrid, Input, Multiselect, Select } from '@/backoffice/retool/shared/ui'
import { leadingIndex, MasterDetailSection } from '@/backoffice/retool/shared/editor'
import { GamePicker, type GamePickerBridge } from '@/backoffice/retool/shared/pickers/game-picker'
import { useState, type FC } from 'react'
import { removeAt, updateAt } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/model/helpers'
import { RtpTables } from './RtpTables'
import {
  EMPTY_EVENT,
  type LoyaltyEvent,
  type LoyaltyRtp,
} from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/model/types'
import type {
  EventErrors,
  SystemErrors,
} from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/validation/validation'
import {
  catalogOptions,
  currencyOptionsFor,
  eventTypeOptions,
  hasEventError,
  thresholdLabel,
  typeChangePatch,
  type GameCatalogOption,
} from './EventsTab.model'

export type { GameCatalogOption } from './EventsTab.model'

/** Props for the Events tab. */
export interface EventsTabProps {
  events: readonly LoyaltyEvent[]
  errors: SystemErrors['events']
  /** Loyalty System RTP list + errors. Prod puts GC/SC tables on this tab. */
  rtps: readonly LoyaltyRtp[]
  rtpErrors: SystemErrors['rtps']
  onRtpsChange: (next: LoyaltyRtp[]) => void
  /** Suppliers + game-type catalog feeds (gameCodes comes from gamePicker). */
  gameSuppliers: readonly GameCatalogOption[]
  gameTypes: readonly GameCatalogOption[]
  /** Shared game-picker bridge — drives the gameCodes <GamePicker>. */
  gamePicker: GamePickerBridge
  /** When true, expose the `contest_join_trigger` option. */
  contestJoinEnabled: boolean
  onChange: (next: LoyaltyEvent[]) => void
}

/**
 * Earning events + RTP tables. Rendered for every system type — prod's
 * Events view (LoyaltyFormsContainer.rsx:1041-1936) has no time_boxed
 * gating on the view, so we do not short-circuit the form either.
 */
export const EventsTab: FC<EventsTabProps> = ({
  events,
  errors,
  rtps,
  rtpErrors,
  onRtpsChange,
  gameSuppliers,
  gameTypes,
  gamePicker,
  contestJoinEnabled,
  onChange,
}) => {
  const [selected, setSelected] = useState(0)
  const safeIdx = events.length === 0 ? -1 : Math.min(selected, events.length - 1)
  return (
    <>
      <MasterDetailSection<LoyaltyEvent>
        flushTop
        sectionTestid='editor-section-events'
        data-testid='loyalty-event'
        title={`Events (${String(events.length)})`}
        errorMessage={errors.list}
        errorMessageTestid='loyalty-events-banner'
        items={events}
        selectedIndex={safeIdx}
        onSelect={setSelected}
        onAdd={() => {
          onChange([...events, { ...EMPTY_EVENT }])
          setSelected(events.length)
        }}
        onRemove={(i) => {
          onChange(removeAt(events, i))
          setSelected((prev) => Math.max(0, Math.min(prev, events.length - 2)))
        }}
        masterTitle='Events'
        addLabel='+ Add event'
        emptyMessage='No events yet. Add an earning trigger.'
        renderRow={(event, i) => ({
          leading: leadingIndex(i),
          title: event.name.length > 0 ? event.name : '(unnamed)',
          subtitle: `${event.type} · ${event.currency} · ${thresholdLabel(event.type)} ${String(event.threshold)}`,
          hasError: hasEventError(errors.rows[i]),
        })}
        renderDetail={(event, i) => (
          <EventFields
            index={i}
            event={event}
            errors={errors.rows[i] ?? {}}
            contestJoinEnabled={contestJoinEnabled}
            gameSuppliers={gameSuppliers}
            gameTypes={gameTypes}
            gamePicker={gamePicker}
            onPatch={(delta) => onChange(updateAt(events, i, delta))}
          />
        )}
      />
      <RtpTables rtps={rtps} errors={rtpErrors} onChange={onRtpsChange} />
    </>
  )
}

/** Props for the detail-pane fields of one loyalty-event row. */
interface EventFieldsProps {
  index: number
  event: LoyaltyEvent
  errors: EventErrors
  contestJoinEnabled: boolean
  gameSuppliers: readonly GameCatalogOption[]
  gameTypes: readonly GameCatalogOption[]
  gamePicker: GamePickerBridge
  onPatch: (delta: Partial<LoyaltyEvent>) => void
}

/** Detail-pane fields for one loyalty-event row (name / type / xp / currency / threshold). */
const EventFields: FC<EventFieldsProps> = (props) => {
  const { index, event, errors, contestJoinEnabled, onPatch } = props
  return (
    <FieldGrid>
      <Field label='Name' error={errors.name}>
        <Input
          data-testid={`loyalty-event-name-${String(index)}`}
          value={event.name}
          placeholder='e.g. first purchase'
          error={errors.name}
          onChange={(e) => onPatch({ name: e.target.value })}
        />
      </Field>
      <Field label='Event' error={errors.type}>
        <Select
          data-testid={`loyalty-event-type-${String(index)}`}
          options={eventTypeOptions(contestJoinEnabled)}
          value={event.type}
          error={errors.type}
          onChange={(e) => onPatch(typeChangePatch(event, e.target.value))}
        />
      </Field>
      <Field label='XP Per Unit' error={errors.xpPerBaseUnit}>
        <Input
          type='number'
          data-testid={`loyalty-event-xp-per-base-${String(index)}`}
          value={String(event.xpPerBaseUnit)}
          error={errors.xpPerBaseUnit}
          onChange={(e) =>
            onPatch({
              xpPerBaseUnit: e.target.value.length > 0 ? Number(e.target.value) : 0,
            })
          }
        />
      </Field>
      <Field label='Currency' error={errors.currency}>
        <Select
          data-testid={`loyalty-event-currency-${String(index)}`}
          options={currencyOptionsFor(event.type)}
          value={event.currency}
          error={errors.currency}
          onChange={(e) => onPatch({ currency: e.target.value })}
        />
      </Field>
      <Field label={thresholdLabel(event.type)} error={errors.threshold}>
        <Input
          type='number'
          data-testid={`loyalty-event-threshold-${String(index)}`}
          value={String(event.threshold)}
          error={errors.threshold}
          onChange={(e) =>
            onPatch({
              threshold: e.target.value.length > 0 ? Number(e.target.value) : 0,
            })
          }
        />
      </Field>
      {event.type !== 'purchase_trigger' && <EventGameFields {...props} />}
    </FieldGrid>
  )
}

/** Game scope sub-fields (game codes / suppliers / types) for non-purchase events. */
const EventGameFields: FC<EventFieldsProps> = ({ index, event, gameSuppliers, gameTypes, gamePicker, onPatch }) => {
  const supplierOptions = catalogOptions(gameSuppliers)
  const typeOptions = catalogOptions(gameTypes)
  return (
    <>
      <Field label='Game List'>
        <GamePicker
          data-testid={`loyalty-event-game-codes-${String(index)}`}
          max={Infinity}
          scope='active'
          value={event.gameCodes}
          bridge={gamePicker}
          onChange={(v) => onPatch({ gameCodes: v })}
        />
      </Field>
      <Field label='Supplier List'>
        <Multiselect
          data-testid={`loyalty-event-game-suppliers-${String(index)}`}
          value={event.gameSuppliers}
          onChange={(v) => onPatch({ gameSuppliers: v })}
          options={supplierOptions}
          placeholder='Add supplier…'
          allowCustom
        />
      </Field>
      <Field label='Game types List'>
        <Multiselect
          data-testid={`loyalty-event-game-types-${String(index)}`}
          value={event.gameTypes}
          onChange={(v) => onPatch({ gameTypes: v })}
          options={typeOptions}
          placeholder='Add game type…'
          allowCustom
        />
      </Field>
    </>
  )
}
