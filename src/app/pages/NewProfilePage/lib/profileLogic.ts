import { containsBadWord, containsReservedWord } from '@/shared/utils/badWords'
import type { AccountTargetSection } from './profileSections'

export { ACCOUNT_TARGET_SECTIONS, type AccountTargetSection } from './profileSections'

interface BrandGroupDefinition {
  id: string
  brands: readonly string[]
}

export const BRAND_GROUPS = [
  { id: 'bspin', brands: ['mcluck', 'playfame', 'spinblitz', 'hellomillions', 'cardcrush'] },
  { id: 'ace', brands: ['ace'] },
  { id: 'jackpota', brands: ['jackpota'] },
  { id: 'megabonanza', brands: ['megabonanza'] },
  { id: 'spindoo', brands: ['spindoo'] },
] as const satisfies readonly BrandGroupDefinition[]

export type BrandGroupId = (typeof BRAND_GROUPS)[number]['id']

export const DEFAULT_USERNAMES_BY_GROUP: Record<BrandGroupId, ReadonlyArray<string>> = {
  bspin: ['LuckySpins', 'JackpotQueen', 'DailyWinner', 'CardCrushHero', 'SpinBlitzPro'],
  ace: ['AceHighRoller', 'AceQueen'],
  jackpota: ['JackpotaKing', 'JackpotaNinja'],
  megabonanza: ['MegaBonusMax', 'MegaNova'],
  spindoo: ['SpindooStar', 'SpindooPrime'],
}

export interface ValidateUsernameInput {
  candidate: string
  currentUsername: string
  currentBrand: string
  usernamesByGroup?: Partial<Record<BrandGroupId, ReadonlyArray<string>>>
}

/**
 * Provides the get Brand Group For Brand runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export function getBrandGroupForBrand(brand: string): BrandGroupId | null {
  const normalizedBrand = brand.trim().toLowerCase()
  if (!normalizedBrand) return null

  for (const group of BRAND_GROUPS) {
    const brands: readonly string[] = group.brands
    if (brands.includes(normalizedBrand)) {
      return group.id
    }
  }

  return null
}

/**
 * Provides the validate Username runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export function validateUsername({
  candidate,
  currentUsername,
  currentBrand,
  usernamesByGroup = DEFAULT_USERNAMES_BY_GROUP,
}: ValidateUsernameInput): string | null {
  const trimmedCandidate = candidate.trim()
  const normalizedCandidate = trimmedCandidate.toLowerCase()
  const normalizedCurrent = currentUsername.trim().toLowerCase()

  if (!trimmedCandidate) {
    return 'Nickname is required.'
  }

  if (trimmedCandidate.length < 3 || trimmedCandidate.length > 20) {
    return 'Nickname must be between 3 and 20 characters.'
  }

  if (/\s{2,}/.test(trimmedCandidate)) {
    return 'Nickname must not contain consecutive spaces.'
  }

  if (!/^[a-zA-ZäöüÄÖÜßñÑ0-9][a-zA-ZäöüÄÖÜßñÑ0-9_ -]*[a-zA-ZäöüÄÖÜßñÑ0-9]$/.test(trimmedCandidate)) {
    return 'Use only letters, numbers, underscores, hyphens, and single spaces.'
  }

  if (containsBadWord(trimmedCandidate)) {
    return 'Nickname contains a prohibited word.'
  }

  if (containsReservedWord(trimmedCandidate)) {
    return 'Nickname contains a reserved word.'
  }

  const brandGroup = getBrandGroupForBrand(currentBrand)
  if (!brandGroup) {
    return null
  }

  const groupUsernames = usernamesByGroup[brandGroup] ?? []
  const normalizedUsernames = new Set(groupUsernames.map((value) => value.trim().toLowerCase()))

  if (normalizedCandidate !== normalizedCurrent && normalizedUsernames.has(normalizedCandidate)) {
    return 'This nickname is already taken in your brand group.'
  }

  return null
}

export type VerificationStatus = 'required' | 'in_progress' | 'verified'
export type DocumentUploadStatus = 'required' | 'uploaded'

export interface ComplianceProgress {
  idVerification: VerificationStatus
  addressVerification: VerificationStatus
  paymentMethodVerification: VerificationStatus
  documentUpload: DocumentUploadStatus
}

export interface ComplianceAction {
  id: 'id-verification' | 'address-verification' | 'payment-method-verification' | 'document-upload'
  title: string
  description: string
  ctaLabel: string
  targetSection: AccountTargetSection
  priority: number
}

const PRIORITY_ORDER = {
  idVerification: 1,
  addressVerification: 2,
  paymentMethodVerification: 3,
  documentUpload: 4,
} as const

type ComplianceActionBuilder = (progress: ComplianceProgress) => ComplianceAction | null

const COMPLIANCE_ACTION_BUILDERS: ComplianceActionBuilder[] = [
  (progress) =>
    progress.idVerification !== 'verified'
      ? {
          id: 'id-verification',
          title: progress.idVerification === 'in_progress' ? 'Continue identity verification' : 'Verify your identity',
          description:
            progress.idVerification === 'in_progress'
              ? 'Your ID flow is in progress. Continue to complete verification.'
              : 'Identity verification is required to keep account features unlocked.',
          ctaLabel: progress.idVerification === 'in_progress' ? 'Continue ID Check' : 'Start ID Check',
          targetSection: 'verification-status',
          priority: PRIORITY_ORDER.idVerification,
        }
      : null,
  (progress) =>
    progress.addressVerification !== 'verified'
      ? {
          id: 'address-verification',
          title: progress.addressVerification === 'in_progress' ? 'Continue address verification' : 'Add your address',
          description:
            progress.addressVerification === 'in_progress'
              ? 'Your address review is underway. Continue the flow to finish.'
              : 'Address verification is required for payouts and account security.',
          ctaLabel: progress.addressVerification === 'in_progress' ? 'Continue Address Check' : 'Verify Address',
          targetSection: 'personal-information',
          priority: PRIORITY_ORDER.addressVerification,
        }
      : null,
  (progress) =>
    progress.paymentMethodVerification !== 'verified'
      ? {
          id: 'payment-method-verification',
          title:
            progress.paymentMethodVerification === 'in_progress'
              ? 'Continue payment method verification'
              : 'Verify your payment method',
          description: 'Confirm a payment method so withdrawals and account actions can proceed.',
          ctaLabel:
            progress.paymentMethodVerification === 'in_progress' ? 'Continue Payment Check' : 'Verify Payment Method',
          targetSection: 'payment-method-verification',
          priority: PRIORITY_ORDER.paymentMethodVerification,
        }
      : null,
  (progress) =>
    progress.documentUpload !== 'uploaded'
      ? {
          id: 'document-upload',
          title: 'Upload required documents',
          description: 'Upload supporting documents to complete your compliance profile.',
          ctaLabel: 'Upload Documents',
          targetSection: 'document-upload',
          priority: PRIORITY_ORDER.documentUpload,
        }
      : null,
]

/**
 * Provides the get Compliance Actions runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export function getComplianceActions(progress: ComplianceProgress): ComplianceAction[] {
  return COMPLIANCE_ACTION_BUILDERS.flatMap((builder) => builder(progress) ?? []).sort(
    (left, right) => left.priority - right.priority,
  )
}
