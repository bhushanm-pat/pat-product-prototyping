import type { FC, ReactNode } from 'react'
import { Button } from '@/backoffice/retool/shared/ui/primitives/Button/Button'
import styles from './EmbeddedHeader.module.css'

/** Props for the component-internal <EmbeddedHeader>. */
export interface EmbeddedHeaderProps {
  /** Heading text — rendered at 15px, -0.005em. */
  title: ReactNode
  /** Optional muted tail shown after the title (e.g. record name). */
  subtitle?: ReactNode
  /** Back handler — hides the back button when undefined. */
  onBack?: () => void
  /** Label for the back button. Defaults to 'Back'. */
  backLabel?: string
  /** Right-aligned slot for chips / CodePill / etc. */
  right?: ReactNode
  /** Root test id. Defaults to 'embedded-header'. */
  'data-testid'?: string
}

/**
 * EmbeddedHeader — the component-internal header that sits inside an editor
 * Card. Contains: back button + divider + title + subtitle + spacer + right
 * slot (chips / CodePill). Rounded top to match the enclosing Card so the
 * whole card reads as one surface.
 *
 * Pair with `<Card>` by placing this at the top and flushing the card body
 * underneath. The chips-only fragment used inside page-level headers lives
 * in `EditorHeaderChips` (which is what `EditorChrome` composes by default).
 */
export const EmbeddedHeader: FC<EmbeddedHeaderProps> = ({
  title,
  subtitle,
  onBack,
  backLabel = 'Back',
  right,
  'data-testid': testid = 'embedded-header',
}) => (
  <div className={styles.embeddedHeader} data-testid={testid}>
    {onBack !== undefined && (
      <>
        <Button variant='ghost' size='sm' onClick={onBack} data-testid={`${testid}-back`}>
          ← {backLabel}
        </Button>
        <span className={styles.embeddedHeaderDivider} aria-hidden='true' />
      </>
    )}
    <h1 className={styles.embeddedHeaderTitle}>
      {title}
      {subtitle !== undefined && (
        <>
          {' '}
          <span className={styles.embeddedHeaderSub}>{subtitle}</span>
        </>
      )}
    </h1>
    <div className={styles.embeddedHeaderSpacer} />
    {right !== undefined && (
      <div className={styles.embeddedHeaderRight} data-testid={`${testid}-right`}>
        {right}
      </div>
    )}
  </div>
)
