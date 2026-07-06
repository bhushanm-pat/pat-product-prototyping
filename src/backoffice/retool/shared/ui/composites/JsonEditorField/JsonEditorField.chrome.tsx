import { Button } from '@/backoffice/retool/shared/ui/primitives/Button/Button'
import {
  summariseJson,
  type JsonValiditySummary,
} from '@/backoffice/retool/shared/ui/composites/JsonValidityHint/JsonValidityHint.helpers'
import { useMemo, type FC, type ReactNode } from 'react'
import { measureText } from './JsonEditorField.helpers'
import styles from './JsonEditorField.module.css'

/** Three-state validity badge displayed above the textarea. */
type StatusState = 'empty' | 'valid' | 'invalid'

/** Map a parsed JSON validity summary onto the chrome's three-state badge. */
function resolveStatus(summary: JsonValiditySummary): StatusState {
  if (summary.kind === null && summary.error === null) return 'empty'
  return summary.valid ? 'valid' : 'invalid'
}

const STATE_LABEL: Readonly<Record<StatusState, string>> = {
  empty: 'Awaiting JSON',
  valid: 'Valid JSON',
  invalid: 'Invalid JSON',
}

const STATE_ICON: Readonly<Record<StatusState, string>> = {
  empty: '○',
  valid: '✓',
  invalid: '!',
}

/** Small raised midpoint between status chips. */
const Bullet: FC = () => (
  <span className={styles.dot} aria-hidden='true'>
    ·
  </span>
)

/** Props for the validity / size status row shown in the card header. */
interface StatusRowProps {
  text: string
  testId: string
}

/** Combined "✓ Valid JSON · 20 lines · 377 B" / "! Invalid JSON · …" row. */
const StatusRow: FC<StatusRowProps> = ({ text, testId }) => {
  const summary = useMemo(() => summariseJson(text), [text])
  const meter = useMemo(() => measureText(text), [text])
  const state = resolveStatus(summary)
  return (
    <span className={styles.status} data-testid={testId} data-state={state}>
      <span className={styles.statusLabel} data-state={state}>
        <span aria-hidden='true'>{STATE_ICON[state]}</span>
        {STATE_LABEL[state]}
      </span>
      <Bullet />
      <span className={styles.statusDetail}>{meter.lineLabel}</span>
      <Bullet />
      <span className={styles.statusDetail}>{meter.sizeLabel}</span>
      {state === 'invalid' && summary.error !== null && (
        <>
          <Bullet />
          <span className={styles.statusError} title={summary.error}>
            {summary.error}
          </span>
        </>
      )}
    </span>
  )
}

/** Props for the card's top chrome strip. */
export interface HeaderProps {
  deferred: string
  testId: string
  formatEnabled: boolean
  clearEnabled: boolean
  onFormat: () => void
  onClear: () => void
}

/** Card header strip — status row on the left, Format + Clear on the right. */
export const Header: FC<HeaderProps> = ({ deferred, testId, formatEnabled, clearEnabled, onFormat, onClear }) => (
  <div className={styles.header}>
    <StatusRow text={deferred} testId={`${testId}-status`} />
    <div className={styles.actions}>
      <Button
        variant='secondary'
        size='sm'
        data-testid={`${testId}-format`}
        disabled={!formatEnabled}
        onClick={onFormat}
        title='Pretty-print the JSON'
      >
        Format
      </Button>
      <Button
        variant='secondary'
        size='sm'
        data-testid={`${testId}-clear`}
        disabled={!clearEnabled}
        onClick={onClear}
        title='Clear the textarea'
      >
        Clear
      </Button>
    </div>
  </div>
)

/** Props for the card's bottom chrome strip. */
export interface FooterProps {
  testId: string
  left: ReactNode
  right: ReactNode
}

/** Card footer strip — editor-metadata copy on the left, per-feature on the right. */
export const Footer: FC<FooterProps> = ({ testId, left, right }) => {
  if (left === undefined && right === undefined) return null
  return (
    <div className={styles.footer}>
      <span className={styles.footerLeft} data-testid={`${testId}-footer-left`}>
        {left}
      </span>
      <span className={styles.footerRight} data-testid={`${testId}-footer-right`}>
        {right}
      </span>
    </div>
  )
}
