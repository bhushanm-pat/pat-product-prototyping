/**
 * Backoffice Account Data Types
 * TypeScript interfaces for Account category mock data.
 * Based on Retool remote-admin account management structure.
 */

// ============================================================================
// Account Core Types
// ============================================================================

export type AccountStatus = 'ACTIVE' | 'LOCKED' | 'SUSPENDED' | 'CLOSED'
export type AccountType = 'REGULAR' | 'VIP' | 'TEST' | 'INTERNAL'

export interface AccountProfile {
  id: string
  email: string
  firstName: string
  lastName: string
  displayName: string
  nickname: string
  status: AccountStatus
  accountType: AccountType
  isLocked: boolean
  isTestAccount: boolean
  createdAt: string
  lastActiveAt: string
  lastLoginIp: string
  country: string
  state: string | null
  timezone: string
  language: string
  referralCode: string | null
  referredBy: string | null
}

// ============================================================================
// Wallet Types
// ============================================================================

export type CurrencyType = 'GC' | 'SC' | 'USD'
export type TransactionType = 'PURCHASE' | 'REDEMPTION' | 'BONUS' | 'WIN' | 'BET' | 'REFUND' | 'ADJUSTMENT' | 'REWARD'
export type TransactionStatus = 'COMPLETED' | 'PENDING' | 'FAILED' | 'CANCELLED'

export interface WalletBalance {
  currency: CurrencyType
  balance: number
  pendingBalance: number
  lifetimeEarned: number
  lifetimeSpent: number
}

export interface WalletTransaction {
  id: string
  type: TransactionType
  currency: CurrencyType
  amount: number
  balanceBefore: number
  balanceAfter: number
  status: TransactionStatus
  description: string
  reference: string | null
  createdAt: string
}

export interface WalletRedemption {
  id: string
  amount: number
  currency: CurrencyType
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'CANCELLED'
  paymentMethod: string
  paymentDetails: string
  requestedAt: string
  processedAt: string | null
  completedAt: string | null
}

export interface WalletPurchase {
  id: string
  packageName: string
  amount: number
  currency: string
  gcAmount: number
  scAmount: number
  bonusGc: number
  bonusSc: number
  paymentMethod: string
  status: 'COMPLETED' | 'PENDING' | 'FAILED' | 'REFUNDED'
  purchasedAt: string
}

// ============================================================================
// KYC Types
// ============================================================================

export type KYCStatus = 'NOT_STARTED' | 'PENDING' | 'VERIFIED' | 'REJECTED' | 'EXPIRED'
export type KYCDocumentType = 'ID' | 'PASSPORT' | 'DRIVERS_LICENSE' | 'PROOF_OF_ADDRESS' | 'SELFIE'
export type KYCDocumentStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'EXPIRED'

export interface KYCOverview {
  status: KYCStatus
  level: number
  verifiedAt: string | null
  expiresAt: string | null
  idVerified: boolean
  addressVerified: boolean
  softKycCompleted: boolean
  documentsRequired: KYCDocumentType[]
}

export interface KYCDocument {
  id: string
  type: KYCDocumentType
  status: KYCDocumentStatus
  fileName: string
  uploadedAt: string
  reviewedAt: string | null
  reviewedBy: string | null
  rejectionReason: string | null
  expiresAt: string | null
}

export interface SoftKYCEntry {
  id: string
  field: string
  value: string
  verifiedAt: string | null
  source: string
}

// ============================================================================
// Free Spins Types
// ============================================================================

export type FreeSpinStatus = 'ACTIVE' | 'USED' | 'EXPIRED' | 'CANCELLED'

export interface FreeSpin {
  id: string
  campaignCode: string
  campaignName: string
  gameProvider: string
  gameName: string
  currency: CurrencyType
  totalSpins: number
  usedSpins: number
  remainingSpins: number
  status: FreeSpinStatus
  assignedAt: string
  expiresAt: string
  usedAt: string | null
}

// ============================================================================
// Restrictions Types
// ============================================================================

export type RestrictionType =
  | 'LOGIN_BLOCKED'
  | 'PURCHASE_BLOCKED'
  | 'REDEMPTION_BLOCKED'
  | 'PLAY_BLOCKED'
  | 'SELF_EXCLUSION'
  | 'COOLING_OFF'
  | 'DEPOSIT_LIMIT'
  | 'LOSS_LIMIT'
  | 'TIME_LIMIT'

export interface AccountRestriction {
  id: string
  type: RestrictionType
  reason: string
  isActive: boolean
  appliedAt: string
  appliedBy: string
  expiresAt: string | null
  removedAt: string | null
  removedBy: string | null
}

// ============================================================================
// Loyalty Types
// ============================================================================

export interface LoyaltyStatus {
  systemId: number
  systemName: string
  variantId: number
  variantName: string
  currentLevel: number
  currentLevelName: string
  xpBalance: number
  xpToNextLevel: number
  xpPercentToNext: number
  levelAchievedAt: string
  xpExpiresAt: string | null
}

export interface LoyaltyHistoryEntry {
  id: string
  type: 'LEVEL_UP' | 'XP_EARNED' | 'XP_EXPIRED' | 'XP_SPENT' | 'LEVEL_RESET'
  previousLevel: number | null
  newLevel: number | null
  xpChange: number
  xpBalance: number
  source: string
  createdAt: string
}

// ============================================================================
// Activity Types
// ============================================================================

export interface SessionEntry {
  id: string
  deviceType: 'MOBILE' | 'DESKTOP' | 'TABLET'
  platform: string
  ipAddress: string
  location: string
  startedAt: string
  endedAt: string | null
  duration: number | null
  isActive: boolean
}

export interface GamingActivity {
  id: string
  gameProvider: string
  gameName: string
  gameType: string
  currency: CurrencyType
  totalBets: number
  totalWins: number
  netResult: number
  roundsPlayed: number
  sessionStart: string
  sessionEnd: string
}

// ============================================================================
// Account Offers Types (subset of existing types for account context)
// ============================================================================

export interface AccountChainOffer {
  id: number
  code: string
  templateName: string
  currentStep: number
  totalSteps: number
  status: 'SCHEDULED' | 'ASSIGNED' | 'COMPLETED' | 'EXPIRED' | 'RETRACTED'
  assignedAt: string
  expiresAt: string
}

export interface AccountQuestLine {
  id: number
  code: string
  templateName: string
  questsCompleted: number
  questsTotal: number
  progressPercent: number
  status: 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED' | 'EXPIRED'
  assignedAt: string
  expiresAt: string
}

export interface AccountRandomReward {
  id: number
  code: string
  templateName: string
  status: 'ASSIGNED' | 'PLAYED' | 'CLAIMED' | 'EXPIRED'
  assignedAt: string
  expiresAt: string
  claimedAt: string | null
  prizeWon: string | null
}

// ============================================================================
// Full Account Data (aggregated)
// ============================================================================

export interface AccountData {
  profile: AccountProfile
  walletBalances: WalletBalance[]
  kycOverview: KYCOverview
  loyaltyStatus: LoyaltyStatus
  activeRestrictions: AccountRestriction[]
  stats: {
    totalPurchases: number
    totalRedemptions: number
    lifetimeValue: number
    daysSinceRegistration: number
    daysSinceLastLogin: number
  }
}
