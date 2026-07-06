import { useMemo, type FC } from 'react'
import styles from './JsonPreview.module.css'

/** Props for <JsonPreview>. */
export interface JsonPreviewProps {
  /** Object to stringify. Recomputed on identity change. */
  payload: unknown
  /** Collapsible-section heading copy. */
  summary?: string
  /** Starts expanded when true. Defaults to false (hidden until clicked). */
  defaultOpen?: boolean
  /** Indent width in spaces. Defaults to 2. */
  indent?: number
  /** Root testid — `${testid}-body` marks the <pre>. */
  'data-testid': string
}

/**
 * JsonPreview — collapsible "Live JSON preview" details box used on editor
 * pages to show the exact save payload the component will POST. Hidden by
 * default so it doesn't compete for attention; clicking the summary reveals
 * the formatted body.
 *
 * Shared across every editor so the developer/QA affordance is visually
 * identical regardless of which feature you're on.
 */
export const JsonPreview: FC<JsonPreviewProps> = ({
  payload,
  summary = 'Live JSON preview (the exact save payload)',
  defaultOpen = false,
  indent = 2,
  'data-testid': testid,
}) => {
  const text = useMemo(() => JSON.stringify(payload, null, indent), [payload, indent])
  return (
    <details data-testid={testid} className={styles.root} {...(defaultOpen ? { open: true } : {})}>
      <summary>
        <span>{summary}</span>
        <span className={styles.marker} aria-hidden='true'>
          ▸
        </span>
      </summary>
      <pre className={styles.body} data-testid={`${testid}-body`}>
        {text}
      </pre>
    </details>
  )
}
