import type { CSSProperties } from 'react'

/**
 * Typed identity helper for JSX style objects.
 *
 * @param styles - React style object to preserve with its inferred property types.
 * @returns The same style object.
 */
export const sx = <T extends CSSProperties>(styles: T): T => styles

/**
 * Casts a CSS `var()` expression for React style props that expect specific types.
 *
 * @param name - CSS custom property name, including the leading `--`.
 * @returns A typed CSS `var()` expression.
 */
export function cssVar(name: string): string & {} {
  return `var(${name})`
}
