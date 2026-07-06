/** Account section IDs that can be targeted by profile deep links and account actions. */
export const ACCOUNT_TARGET_SECTIONS = [
  'verification-status',
  'personal-information',
  'payment-method-verification',
  'document-upload',
  'blocked-users',
] as const

export type AccountTargetSection = (typeof ACCOUNT_TARGET_SECTIONS)[number]
