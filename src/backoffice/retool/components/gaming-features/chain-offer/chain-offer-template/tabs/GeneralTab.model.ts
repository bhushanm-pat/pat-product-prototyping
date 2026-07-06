import { normalizeTagText } from '@/backoffice/retool/shared/tags/tagText'
export { readNullableString as emptyToNull } from '@/backoffice/retool/shared/retool'

/** Character limits used by Chain Offer template General tab counters. */
export const GENERAL_COPY_LIMITS = {
  name: 128,
  shortName: 96,
  tagline: 16,
  longDescription: 2048,
  description: 512,
} as const

/** Normalize template-level tags using prod's tag alphabet. */
export function normalizeChainOfferTag(draft: string): string {
  return normalizeTagText(draft)
}
