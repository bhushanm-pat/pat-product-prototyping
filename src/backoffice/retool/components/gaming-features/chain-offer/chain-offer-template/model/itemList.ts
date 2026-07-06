import type { ChainOfferItem } from './types'
import { blankItemForAppend } from './itemTypeMode'

/** Re-assign `position` so items are 1..N in list order. Pure; returns a new list. */
export function rerankItems(items: readonly ChainOfferItem[]): ChainOfferItem[] {
  return items.map((item, index) => ({ ...item, position: index + 1 }))
}

/** Move the item at `from` to `to`, then rerank. Out-of-bounds indices are clamped. */
export function moveItem(items: readonly ChainOfferItem[], from: number, to: number): ChainOfferItem[] {
  const next = items.slice()
  if (next.length === 0) return next
  const safeFrom = clamp(from, 0, next.length - 1)
  const safeTo = clamp(to, 0, next.length - 1)
  if (safeFrom === safeTo) return next
  const [item] = next.splice(safeFrom, 1)
  if (item === undefined) return next
  next.splice(safeTo, 0, item)
  return rerankItems(next)
}

/** Append a blank item at the end of a list. */
export function appendItem(items: readonly ChainOfferItem[]): ChainOfferItem[] {
  return [...items, blankItemForAppend(items)]
}

/** Remove the item at `index` and rerank. */
export function removeItem(items: readonly ChainOfferItem[], index: number): ChainOfferItem[] {
  if (index < 0 || index >= items.length) return items.slice()
  const next = items.slice()
  next.splice(index, 1)
  return rerankItems(next)
}

/** Patch the item at `index` with a shallow merge. */
export function patchItem(
  items: readonly ChainOfferItem[],
  index: number,
  patch: Partial<ChainOfferItem>,
): ChainOfferItem[] {
  return items.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item))
}

function clamp(value: number, min: number, max: number): number {
  if (value < min) return min
  if (value > max) return max
  return value
}
