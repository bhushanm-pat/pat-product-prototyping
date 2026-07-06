/**
 * Class Name Utility
 *
 * Combines clsx for conditional class merging with tailwind-merge
 * for resolving conflicting Tailwind utility classes.
 *
 * @example
 * ```tsx
 * cn('base-class', isActive && 'active-class', { 'disabled-class': isDisabled })
 * cn('p-4', 'p-2') // → 'p-2' (tailwind-merge resolves conflicts)
 * ```
 */

import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Combines class names using clsx, then resolves conflicting
 * Tailwind utilities via tailwind-merge.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
