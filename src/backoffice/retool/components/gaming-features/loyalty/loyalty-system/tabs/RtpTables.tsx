import { Badge, Banner, Button, Card, EmptyState, Field, FieldGrid, Input } from '@/backoffice/retool/shared/ui'
import { useCallback, type FC } from 'react'
import styles from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/LoyaltySystemEditor.module.css'
import { removeAt, updateAt } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/model/helpers'
import {
  EMPTY_RTP,
  type LoyaltyRtp,
} from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/model/types'
import type {
  RtpErrors,
  SystemErrors,
} from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/validation/validation'

/** Per-currency RTP tables mirror prod LoyaltyGcRtpTable + LoyaltyScRtpTable. */
export interface RtpTablesProps {
  rtps: readonly LoyaltyRtp[]
  errors: SystemErrors['rtps']
  onChange: (next: LoyaltyRtp[]) => void
}

/** Renders the GC and SC RTP tables side by side with a usage hint. */
export const RtpTables: FC<RtpTablesProps> = ({ rtps, errors, onChange }) => (
  <>
    <aside className={styles.rtpHint} data-testid='loyalty-rtp-hint'>
      <span className={styles.rtpHintTitle}>How RTP tables work</span>
      <span>
        Each currency needs at least one default row (no Min/Max). Add extra rows to grant a different XP modifier when
        a user plays games in a specific RTP range (e.g. “80–95% pays 1.5× XP”).
      </span>
    </aside>
    <RtpCurrencyTable currency='GC' rtps={rtps} errors={errors} onChange={onChange} />
    <RtpCurrencyTable currency='SC' rtps={rtps} errors={errors} onChange={onChange} />
    {errors.list !== undefined && (
      <Banner tone='error' data-testid='loyalty-rtp-banner'>
        {errors.list}
      </Banner>
    )}
  </>
)

/** Props for one currency-scoped RTP table card. */
interface RtpCurrencyTableProps {
  currency: 'GC' | 'SC'
  rtps: readonly LoyaltyRtp[]
  errors: SystemErrors['rtps']
  onChange: (next: LoyaltyRtp[]) => void
}

/** RTP table card filtered to one currency (GC or SC). */
const RtpCurrencyTable: FC<RtpCurrencyTableProps> = ({ currency, rtps, errors, onChange }) => {
  const indexed: Array<{ rtp: LoyaltyRtp; idx: number }> = []
  rtps.forEach((r, i) => {
    if (r.currency === currency) indexed.push({ rtp: r, idx: i })
  })

  const onAdd = useCallback(() => {
    onChange([...rtps, { ...EMPTY_RTP, currency }])
  }, [rtps, currency, onChange])

  const onRowRemove = useCallback((idx: number) => onChange(removeAt(rtps, idx)), [rtps, onChange])

  const onRowPatch = useCallback(
    (idx: number, delta: Partial<LoyaltyRtp>) => onChange(updateAt(rtps, idx, delta)),
    [rtps, onChange],
  )

  return (
    <Card
      title={`RTP for ${currency} (${String(indexed.length)})`}
      data-testid={`loyalty-rtp-${currency.toLowerCase()}`}
      headerRight={
        <Button data-testid={`loyalty-rtp-${currency.toLowerCase()}-add`} variant='secondary' size='sm' onClick={onAdd}>
          + Add
        </Button>
      }
    >
      {indexed.length === 0 ? (
        <EmptyState data-testid={`loyalty-rtp-${currency.toLowerCase()}-empty`}>
          No RTP rows. Add a default row (blank Min/Max) and any specific ranges.
        </EmptyState>
      ) : (
        <div data-testid={`loyalty-rtp-${currency.toLowerCase()}-rows`}>
          {indexed.map(({ rtp, idx }, rowOrdinal) => (
            <RtpRow
              key={rtp.code ?? `${currency}-${String(idx)}`}
              rtp={rtp}
              rowOrdinal={rowOrdinal}
              currency={currency}
              index={idx}
              errors={errors.rows[idx] ?? {}}
              isDefault={rowOrdinal === 0}
              onPatch={onRowPatch}
              onRemove={onRowRemove}
            />
          ))}
        </div>
      )}
    </Card>
  )
}

/** Props for one RTP row inside a currency table. */
interface RtpRowProps {
  rtp: LoyaltyRtp
  rowOrdinal: number
  currency: 'GC' | 'SC'
  index: number
  errors: RtpErrors
  isDefault: boolean
  onPatch: (idx: number, delta: Partial<LoyaltyRtp>) => void
  onRemove: (idx: number) => void
}

/** One row inside an RTP currency table (min/max/xp-modifier/description). */
const RtpRow: FC<RtpRowProps> = (props) => {
  const id = `loyalty-rtp-${props.currency.toLowerCase()}-${String(props.rowOrdinal)}`
  return (
    <FieldGrid>
      <RtpMinMaxCell id={id} which='min' {...props} />
      <RtpMinMaxCell id={id} which='max' {...props} />
      <RtpXpModifierCell id={id} {...props} />
      <RtpDescriptionCell id={id} {...props} />
      <RtpActionsCell id={id} {...props} />
    </FieldGrid>
  )
}

/** Shared props for individual RTP-row cell components. */
interface CellProps extends RtpRowProps {
  id: string
}

/** Min or max RTP percentage cell — converts between stored decimal and display percent. */
const RtpMinMaxCell: FC<CellProps & { which: 'min' | 'max' }> = ({
  rtp,
  index,
  errors,
  isDefault,
  id,
  which,
  onPatch,
}) => {
  const isMin = which === 'min'
  const value = isMin ? rtp.minRtp : rtp.maxRtp
  const err = isMin ? errors.minRtp : errors.maxRtp
  // Prod parity (LoyaltyGcRtpTable / LoyaltyScRtpTable use `format="percent"`):
  // store the raw 0..2 decimal, but show the user a 0..200 percent value.
  // The two-way conversion lives in helpers below to keep precision under the
  // 0.01 step bound (avoid 95.00000000001 round-trips).
  return (
    <Field label={isMin ? 'Min RTP %' : 'Max RTP %'} error={err}>
      <Input
        type='number'
        step='1'
        data-testid={`${id}-${which}`}
        value={decimalToPercent(value)}
        error={err}
        disabled={isDefault}
        placeholder={isDefault ? 'default' : isMin ? '80' : '95'}
        onChange={(e) =>
          onPatch(index, {
            [isMin ? 'minRtp' : 'maxRtp']: percentToDecimal(e.target.value),
          })
        }
      />
    </Field>
  )
}

/** Convert the stored 0..2 decimal to the displayed 0..200 percent string.
 *  Returns '' for null (rendered as empty input). */
function decimalToPercent(stored: number | null): string {
  if (stored === null) return ''
  const pct = Math.round(stored * 100 * 100) / 100
  return Number.isInteger(pct) ? String(pct) : pct.toString()
}

/** Convert the user-typed percent string back to the 0..2 decimal stored on
 *  the model. Empty input → null. */
function percentToDecimal(raw: string): number | null {
  if (raw.length === 0) return null
  const n = Number(raw)
  if (!Number.isFinite(n)) return null
  return Math.round(n * 100) / 10000
}

/** XP modifier cell on an RTP row. */
const RtpXpModifierCell: FC<CellProps> = ({ rtp, index, errors, id, onPatch }) => (
  <Field label='XP modifier' error={errors.xpModifier}>
    <Input
      type='number'
      step='0.01'
      data-testid={`${id}-xp-modifier`}
      value={String(rtp.xpModifier)}
      error={errors.xpModifier}
      onChange={(e) =>
        onPatch(index, {
          xpModifier: e.target.value.length > 0 ? Number(e.target.value) : 1,
        })
      }
    />
  </Field>
)

/** Free-text description cell on an RTP row. */
const RtpDescriptionCell: FC<CellProps> = ({ rtp, index, errors, id, onPatch }) => (
  <Field label='Description' error={errors.description}>
    <Input
      data-testid={`${id}-description`}
      value={rtp.description ?? ''}
      placeholder='optional'
      error={errors.description}
      onChange={(e) =>
        onPatch(index, {
          description: e.target.value.length > 0 ? e.target.value : null,
        })
      }
    />
  </Field>
)

/** Actions cell on an RTP row: default badge or Remove button. */
const RtpActionsCell: FC<CellProps> = ({ index, isDefault, id, onRemove }) => (
  <Field label='' slug={`${id}-actions`}>
    <div>
      {isDefault ? (
        <Badge tone='neutral'>default</Badge>
      ) : (
        <Button data-testid={`${id}-remove`} variant='ghost' size='sm' onClick={() => onRemove(index)}>
          Remove
        </Button>
      )}
    </div>
  </Field>
)
