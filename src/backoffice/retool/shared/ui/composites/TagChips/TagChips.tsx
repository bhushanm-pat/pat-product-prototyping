import type { FC, ReactNode } from 'react'
import { Badge, type BadgeSize, type BadgeTone } from '@/backoffice/retool/shared/ui/primitives/Badge/Badge'
import styles from './TagChips.module.css'

/** Props for the {@link TagChips} composite. */
export interface TagChipsProps {
  /** Tag strings to render as badges. Empty / null shows `emptyFallback`. */
  tags: readonly string[] | null | undefined
  /**
   * Stable testid prefix. Each badge receives `data-testid={testIdBase}-{tag}`.
   * Required so tests can query specific tags by row identity (e.g. pass
   * `xp-variants-list-tag-XP-CORE` to keep the existing testid format).
   */
  testIdBase: string
  /** Badge tone applied to every chip. Defaults to `'neutral'`. */
  tone?: BadgeTone
  /** Badge size — `sm` for dense list rows, `md` (default) elsewhere. */
  size?: BadgeSize
  /** Rendered when `tags` is null / undefined / empty. Defaults to `'—'`. */
  emptyFallback?: ReactNode
  /** Optional outer testid for the wrapper span. */
  'data-testid'?: string
}

/**
 * TagChips — wraps a list of tag strings in a row of `<Badge>` chips with a
 * shared empty-state fallback. Replaces the duplicated `.tagChips` /
 * `.typeChips` flex-wrapper blocks that were copy-pasted across each list
 * page's CSS module.
 */
export const TagChips: FC<TagChipsProps> = ({
  tags,
  testIdBase,
  tone = 'neutral',
  size = 'md',
  emptyFallback = '—',
  'data-testid': testid,
}) => {
  if (tags === null || tags === undefined || tags.length === 0) {
    return (
      <span className={styles.empty} aria-hidden='true' data-testid={testid}>
        {emptyFallback}
      </span>
    )
  }
  return (
    <span className={styles.tagChips} data-testid={testid}>
      {tags.map((t) => (
        <Badge key={t} tone={tone} size={size} data-testid={`${testIdBase}-${t}`}>
          {t}
        </Badge>
      ))}
    </span>
  )
}
