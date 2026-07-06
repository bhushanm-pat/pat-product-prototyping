/**
 * PlainControls
 *
 * Unstyled, className-driven form primitives (`<input>`, `<select>`, `<button>`).
 * The opinionated `Input`/`Button`/`Pressable` primitives bake in PlayFame-native
 * visuals; these passthroughs let brand-faithful surfaces (e.g. the MegaBonanza
 * account page, which must mirror production web styling 1:1) own 100% of the
 * styling through CSS classes. They live under `components/ui` so the raw HTML
 * elements are sanctioned by the mock UI-kit lint exemption.
 */

import type { ButtonHTMLAttributes, InputHTMLAttributes, Ref, SelectHTMLAttributes } from 'react'

import { cn } from '@/app/utils/cn'

export interface PlainInputProps extends InputHTMLAttributes<HTMLInputElement> {
  ref?: Ref<HTMLInputElement>
}

/** Bare `<input>`; all visuals come from `className`. */
export function PlainInput({ className, ref, ...props }: PlainInputProps) {
  return <input ref={ref} className={cn(className)} {...props} />
}

export interface PlainSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  ref?: Ref<HTMLSelectElement>
}

/** Bare `<select>`; all visuals come from `className`. */
export function PlainSelect({ className, ref, children, ...props }: PlainSelectProps) {
  return (
    <select ref={ref} className={cn(className)} {...props}>
      {children}
    </select>
  )
}

export interface PlainButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  ref?: Ref<HTMLButtonElement>
}

/** Bare `<button>` (defaults to `type='button'`); all visuals come from `className`. */
export function PlainButton({ className, ref, type, children, ...props }: PlainButtonProps) {
  return (
    <button ref={ref} type={type ?? 'button'} className={cn(className)} {...props}>
      {children}
    </button>
  )
}
