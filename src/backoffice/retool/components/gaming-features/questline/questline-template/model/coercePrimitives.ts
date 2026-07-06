import { asStringArray as readStringArray } from '@/backoffice/retool/shared/list'

export {
  readNullableNumber as numOrNull,
  readNullableOneOf as coerceNullableOneOf,
  readOneOf as coerceOneOf,
  readString as strOrEmpty,
} from '@/backoffice/retool/shared/retool'

/** Coerce an unknown to a string array, dropping non-string entries. */
export function asStringArray(value: unknown): string[] {
  return [...readStringArray(value)]
}

/** Coerce an unknown to a string or null. */
export function strOrNull(value: unknown): string | null {
  return typeof value === 'string' ? value : null
}
