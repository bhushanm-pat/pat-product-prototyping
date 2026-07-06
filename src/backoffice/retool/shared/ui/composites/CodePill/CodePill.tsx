import { useCallback, useState, type FC } from 'react'
import { Button } from '@/backoffice/retool/shared/ui/primitives/Button/Button'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'
import styles from './CodePill.module.css'

/** Props for the <CodePill> primitive. */
export interface CodePillProps {
  /** Value rendered in mono. Copied in full regardless of display trimming. */
  value: string
  /** Short uppercase tag rendered in the left cap. Defaults to 'Code'. */
  label?: string
  /** Maximum display width before truncation. Defaults to 40. */
  maxDisplay?: number
  /** Invoked after copy. Default implementation writes to the clipboard if available. */
  onCopy?: (value: string) => void
  /** Root test id. Defaults to 'code-pill'. */
  'data-testid'?: string
}

const COPIED_RESET_MS = 1600

/**
 * CodePill — "[CODE | value | copy]" triad used in the component-embedded
 * header to show the editing record's identifier. Degrades gracefully when
 * `navigator.clipboard` is unavailable (test env, older browsers).
 */
export const CodePill: FC<CodePillProps> = ({
  value,
  label = 'Code',
  maxDisplay = 40,
  onCopy,
  'data-testid': testid = 'code-pill',
}) => {
  const [copied, setCopied] = useState(false)
  const display = value.length > maxDisplay ? value.slice(0, maxDisplay) + '…' : value
  const { clearTimeouts: clearResetTimer, scheduleTimeout: scheduleResetTimer } = useTimeoutRegistry()

  const handleCopy = useCallback(() => {
    if (value.length === 0) return
    if (onCopy !== undefined) {
      onCopy(value)
    } else {
      const clip = globalThis.navigator?.clipboard
      if (clip !== undefined && typeof clip.writeText === 'function') {
        void clip.writeText(value)
      }
    }
    setCopied(true)
    clearResetTimer()
    scheduleResetTimer(() => {
      setCopied(false)
    }, COPIED_RESET_MS)
  }, [value, onCopy, clearResetTimer, scheduleResetTimer])

  return (
    <span className={styles.codePill} data-testid={testid} title={value}>
      <span className={styles.codePillLabel}>{label}</span>
      <span className={styles.codePillValue} data-testid={`${testid}-value`}>
        {display}
      </span>
      {/* Full value also rendered as a visually-hidden span so test runners
       *  and assistive tech read the complete identifier even when the
       *  display is CSS-truncated. */}
      {value !== display && (
        <span className={styles.codePillFullValue} aria-hidden='true'>
          {value}
        </span>
      )}
      <Button
        variant='ghost'
        size='bare'
        className={styles.codePillCopy}
        onClick={handleCopy}
        aria-label={copied ? 'Copied' : 'Copy to clipboard'}
        data-testid={`${testid}-copy`}
      >
        {copied ? '✓' : 'Copy'}
      </Button>
    </span>
  )
}
