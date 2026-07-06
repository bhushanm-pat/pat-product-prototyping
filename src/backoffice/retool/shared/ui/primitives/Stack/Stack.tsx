import type { FC, ReactNode } from 'react'
import styles from './Stack.module.css'

/** Layout axis for the Stack primitive. */
export type StackDirection = 'row' | 'column'
/** Semantic gap token — xs=4 sm=8 md=12 lg=16 xl=24. */
export type StackGap = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
/** Cross-axis alignment token for Stack. */
export type StackAlign = 'start' | 'center' | 'end' | 'stretch'
/** Main-axis distribution token for Stack. */
export type StackJustify = 'start' | 'center' | 'end' | 'between'

/** Props for the Stack layout primitive. */
export interface StackProps {
  direction?: StackDirection
  gap?: StackGap
  align?: StackAlign
  justify?: StackJustify
  wrap?: boolean
  children: ReactNode
  'data-testid'?: string
}

const GAP_CLASS: Record<StackGap, string> = {
  xs: styles.stackGapXs,
  sm: styles.stackGapSm,
  md: styles.stackGapMd,
  lg: styles.stackGapLg,
  xl: styles.stackGapXl,
}

const ALIGN_CLASS: Record<StackAlign, string> = {
  start: styles.stackAlignStart,
  center: styles.stackAlignCenter,
  end: styles.stackAlignEnd,
  stretch: styles.stackAlignStretch,
}

const JUSTIFY_CLASS: Record<StackJustify, string> = {
  start: styles.stackJustifyStart,
  center: styles.stackJustifyCenter,
  end: styles.stackJustifyEnd,
  between: styles.stackJustifyBetween,
}

/** Flex container with a token-scale gap and no other decoration. */
export const Stack: FC<StackProps> = ({
  direction = 'column',
  gap = 'md',
  align,
  justify,
  wrap = false,
  children,
  'data-testid': testid,
}) => {
  const classes = [
    direction === 'row' ? styles.stackRow : styles.stackColumn,
    GAP_CLASS[gap],
    align === undefined ? undefined : ALIGN_CLASS[align],
    justify === undefined ? undefined : JUSTIFY_CLASS[justify],
    wrap ? styles.stackWrap : undefined,
  ].filter((cls): cls is string => cls !== undefined)

  return (
    <div data-testid={testid} className={classes.join(' ')}>
      {children}
    </div>
  )
}
