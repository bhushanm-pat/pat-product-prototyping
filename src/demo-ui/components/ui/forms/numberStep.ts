/** Clamps a numeric control value to finite min/max bounds when present. */
export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return nonFiniteFallback(value, min, max)

  let next = value
  if (Number.isFinite(min)) next = Math.max(next, min)
  if (Number.isFinite(max)) next = Math.min(next, max)
  return next
}

function nonFiniteFallback(value: number, min: number, max: number): number {
  if (value === Infinity && Number.isFinite(max)) return max
  if (value === -Infinity && Number.isFinite(min)) return min
  return firstFiniteNumber(min, max, 0)
}

function firstFiniteNumber(...values: number[]): number {
  return values.find(Number.isFinite) ?? 0
}

/** Returns decimal precision required to display a stepped number without binary float noise. */
export function decimalPlaces(step: number): number {
  if (!Number.isFinite(step) || step <= 0 || Number.isInteger(step)) return 0
  const [, decimalPart = ''] = step.toString().split('.')
  return decimalPart.length
}

/** Snaps a number to a step relative to the finite minimum bound, then clamps it. */
export function snapNumberToStep(value: number, min: number, max: number, step: number): number {
  if (!Number.isFinite(value)) return clampNumber(value, min, max)
  const normalizedStep = Number.isFinite(step) && step > 0 ? step : 1
  const stepOrigin = Number.isFinite(min) ? min : 0
  const snapped = stepOrigin + Math.round((value - stepOrigin) / normalizedStep) * normalizedStep
  const precision = decimalPlaces(normalizedStep)
  return clampNumber(Number(snapped.toFixed(precision)), min, max)
}

/** Formats demo numeric control values without unnecessary trailing zeros. */
export function formatNumericValue(value: number, precision: number): string {
  const formatted = value.toFixed(Math.max(0, precision))
  return precision > 0 ? formatted.replace(/\.?0+$/, '') : formatted
}
