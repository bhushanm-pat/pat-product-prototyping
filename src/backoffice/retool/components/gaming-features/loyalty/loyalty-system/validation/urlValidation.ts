import { requireHttpsImageUrl, requireHttpsUrl } from '@/backoffice/retool/shared/validation'

/** Validate an optional/required image URL (https + jpg|png|svg|gif). */
export function checkImageUrl(
  url: string | null,
  label: string,
  required: boolean,
  maxLen: number,
): string | undefined {
  return requireHttpsImageUrl(url, {
    label,
    required,
    maxLen,
    messages: { tooLong: `${label} must be ≤ ${String(maxLen)} characters.` },
  })
}

/** Validate an optional https URL with a length cap. */
export function checkUrl(url: string | null, label: string, maxLen: number): string | undefined {
  return requireHttpsUrl(url, {
    label,
    maxLen,
    messages: {
      tooLong: `${label} must be ≤ ${String(maxLen)} characters.`,
      protocol: `${label} must start with https://.`,
    },
  })
}
