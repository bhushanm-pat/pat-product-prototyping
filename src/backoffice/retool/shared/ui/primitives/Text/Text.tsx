import type { FC, HTMLAttributes, ReactNode } from 'react'
import { cx } from '@/backoffice/retool/shared/ui/cx'
import styles from './Text.module.css'

/** Semantic font-size token — xs=11 sm=12 md=13 lg=14 xl=15 2xl=18. */
export type TextSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'

/** Optional tone layered over the base text color. */
export type TextTone = 'default' | 'muted' | 'subtle' | 'strong' | 'danger'

/** Allowed HTML element names for the polymorphic Text primitive. */
type HtmlTag = 'span' | 'p' | 'div' | 'strong' | 'em' | 'label'

/** Props for the shared <Text> primitive. */
export interface TextProps extends Omit<HTMLAttributes<HTMLElement>, 'className'> {
  size?: TextSize
  tone?: TextTone
  as?: HtmlTag
  children: ReactNode
}

const SIZE_CLASS: Record<TextSize, string> = {
  xs: styles.textXs,
  sm: styles.textSm,
  md: styles.textMd,
  lg: styles.textLg,
  xl: styles.textXl,
  '2xl': styles.text2xl,
}

const TONE_CLASS: Record<TextTone, string | undefined> = {
  default: undefined,
  muted: styles.textMuted,
  subtle: styles.textSubtle,
  strong: styles.textStrong,
  danger: styles.textDanger,
}

/**
 * Text primitive — every feature component renders copy via <Text size="md">
 * instead of raw DOM tags + inline font-size. Sizes are token-driven so the
 * typographic scale stays consistent across the library.
 */
export const Text: FC<TextProps> = ({ size = 'md', tone = 'default', as = 'span', children, ...rest }) => {
  const Tag = as
  return (
    <Tag {...rest} className={cx(SIZE_CLASS[size], TONE_CLASS[tone])}>
      {children}
    </Tag>
  )
}
