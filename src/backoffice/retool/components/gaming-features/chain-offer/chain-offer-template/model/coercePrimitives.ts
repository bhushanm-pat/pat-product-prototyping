import { readNullableNumber } from '@/backoffice/retool/shared/retool'

/** Coerce an unknown into an integer with a fallback for invalid input. */
export function asInt(raw: unknown, fallback: number): number {
  const parsed = readNullableNumber(raw)
  return parsed === null ? fallback : Math.trunc(parsed)
}
