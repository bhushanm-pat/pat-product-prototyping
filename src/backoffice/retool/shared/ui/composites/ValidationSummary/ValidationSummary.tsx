import type { FC, ReactNode } from 'react'
import { Button } from '@/backoffice/retool/shared/ui/primitives/Button/Button'
import styles from './ValidationSummary.module.css'

/** One blocker line in the summary. */
export interface ValidationIssue {
  /** Stable identifier — used as React key and click-to-focus testid target. */
  id: string
  /** Short, user-facing description. */
  message: ReactNode
  /** Optional testid to scroll / focus when the line is clicked. */
  targetTestId?: string
}

/** Props for the ValidationSummary primitive. */
export interface ValidationSummaryProps {
  /** Blocker list. When empty, the summary is not rendered. */
  issues: readonly ValidationIssue[]
  /** Heading rendered above the list. Defaults to "Before you save". */
  heading?: string
  /** Root testid. Defaults to 'validation-summary'. */
  'data-testid'?: string
}

/**
 * ValidationSummary — compact "what's blocking save" banner. Renders a short
 * heading followed by each issue as a click-to-focus row. Keeps the user
 * oriented in long editor pages where the offending field might be far from
 * the Save button. Clicking a row attempts to scroll the targeted element
 * into view and focus it; the DOM lookup is best-effort and silently no-ops
 * when the element is not mounted (collapsed tab, conditional render, etc.).
 */
export const ValidationSummary: FC<ValidationSummaryProps> = ({
  issues,
  heading = 'Before you save',
  'data-testid': testid = 'validation-summary',
}) => {
  if (issues.length === 0) return null
  const onJump = (target: string | undefined): void => {
    if (target === undefined || target.length === 0) return
    const el = document.querySelector<HTMLElement>(`[data-testid="${target}"]`)
    if (el === null) return
    el.scrollIntoView({ block: 'center', behavior: 'smooth' })
    if (typeof el.focus === 'function') el.focus({ preventScroll: true })
  }
  return (
    <aside className={styles.root} role='status' data-testid={testid}>
      <h4 className={styles.heading}>{heading}</h4>
      <ul className={styles.list}>
        {issues.map((issue) => (
          <li key={issue.id} className={styles.item}>
            {issue.targetTestId !== undefined ? (
              <Button
                variant='ghost'
                size='bare'
                className={styles.itemLink}
                data-testid={`${testid}-item-${issue.id}`}
                onClick={() => onJump(issue.targetTestId)}
              >
                {issue.message}
              </Button>
            ) : (
              <span className={styles.itemPlain} data-testid={`${testid}-item-${issue.id}`}>
                {issue.message}
              </span>
            )}
          </li>
        ))}
      </ul>
    </aside>
  )
}
