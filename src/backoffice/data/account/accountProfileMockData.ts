/**
 * Backoffice Account Profile Mock Data
 * Profile, KYC, restrictions, loyalty, sessions, gaming activity, and free spins.
 */

import type {
  AccountProfile,
  KYCOverview,
  KYCDocument,
  SoftKYCEntry,
  FreeSpin,
  AccountRestriction,
  LoyaltyStatus,
  LoyaltyHistoryEntry,
  SessionEntry,
  GamingActivity,
} from './accountTypes'

// ============================================================================
// Mock Account Profile
// ============================================================================

export const mockAccountProfile: AccountProfile = {
  id: '12847563',
  email: 'john.doe.player@gmail.com',
  firstName: 'John',
  lastName: 'Doe',
  displayName: 'JohnnyD_92',
  nickname: 'LuckyJohn42',
  status: 'ACTIVE',
  accountType: 'VIP',
  isLocked: false,
  isTestAccount: false,
  createdAt: '2023-06-15T10:30:00Z',
  lastActiveAt: '2025-01-14T08:45:00Z',
  lastLoginIp: '192.168.1.105',
  country: 'US',
  state: 'CA',
  timezone: 'America/Los_Angeles',
  language: 'en-US',
  referralCode: 'JOHND2023',
  referredBy: null,
}

// ============================================================================
// Mock KYC Data
// ============================================================================

export const mockKYCOverview: KYCOverview = {
  status: 'VERIFIED',
  level: 2,
  verifiedAt: '2023-07-20T14:30:00Z',
  expiresAt: '2026-07-20T14:30:00Z',
  idVerified: true,
  addressVerified: true,
  softKycCompleted: true,
  documentsRequired: [],
}

export const mockKYCDocuments: KYCDocument[] = [
  {
    id: 'doc-001',
    type: 'DRIVERS_LICENSE',
    status: 'APPROVED',
    fileName: 'drivers_license_front.jpg',
    uploadedAt: '2023-07-18T10:15:00Z',
    reviewedAt: '2023-07-20T14:30:00Z',
    reviewedBy: 'admin@playfame.com',
    rejectionReason: null,
    expiresAt: '2028-06-15T00:00:00Z',
  },
  {
    id: 'doc-002',
    type: 'PROOF_OF_ADDRESS',
    status: 'APPROVED',
    fileName: 'utility_bill.pdf',
    uploadedAt: '2023-07-18T10:20:00Z',
    reviewedAt: '2023-07-20T14:30:00Z',
    reviewedBy: 'admin@playfame.com',
    rejectionReason: null,
    expiresAt: null,
  },
  {
    id: 'doc-003',
    type: 'SELFIE',
    status: 'APPROVED',
    fileName: 'selfie_verification.jpg',
    uploadedAt: '2023-07-18T10:25:00Z',
    reviewedAt: '2023-07-20T14:30:00Z',
    reviewedBy: 'admin@playfame.com',
    rejectionReason: null,
    expiresAt: null,
  },
]

export const mockSoftKYCEntries: SoftKYCEntry[] = [
  {
    id: 'skyc-001',
    field: 'Full Name',
    value: 'John Michael Doe',
    verifiedAt: '2023-06-15T10:30:00Z',
    source: 'User Input',
  },
  {
    id: 'skyc-002',
    field: 'Date of Birth',
    value: '1992-03-15',
    verifiedAt: '2023-06-15T10:30:00Z',
    source: 'User Input',
  },
  {
    id: 'skyc-003',
    field: 'Address',
    value: '123 Main St, Los Angeles, CA 90001',
    verifiedAt: '2023-07-20T14:30:00Z',
    source: 'Document Verification',
  },
  {
    id: 'skyc-004',
    field: 'Phone Number',
    value: '+1 (555) 123-4567',
    verifiedAt: '2023-06-15T11:00:00Z',
    source: 'SMS Verification',
  },
]

// ============================================================================
// Mock Free Spins Data
// ============================================================================

export const mockFreeSpins: FreeSpin[] = [
  {
    id: 'fs-001',
    campaignCode: 'WELCOME-FS-50',
    campaignName: 'Welcome Free Spins',
    gameProvider: 'Pragmatic Play',
    gameName: 'Gates of Olympus',
    currency: 'SC',
    totalSpins: 50,
    usedSpins: 35,
    remainingSpins: 15,
    status: 'ACTIVE',
    assignedAt: '2025-01-13T10:00:00Z',
    expiresAt: '2025-01-20T23:59:59Z',
    usedAt: null,
  },
  {
    id: 'fs-002',
    campaignCode: 'VIP-BONUS-25',
    campaignName: 'VIP Weekly Bonus',
    gameProvider: 'NetEnt',
    gameName: 'Starburst',
    currency: 'GC',
    totalSpins: 25,
    usedSpins: 25,
    remainingSpins: 0,
    status: 'USED',
    assignedAt: '2025-01-07T00:00:00Z',
    expiresAt: '2025-01-14T23:59:59Z',
    usedAt: '2025-01-10T15:30:00Z',
  },
  {
    id: 'fs-003',
    campaignCode: 'DAILY-10',
    campaignName: 'Daily Spin Reward',
    gameProvider: "Play'n GO",
    gameName: 'Book of Dead',
    currency: 'SC',
    totalSpins: 10,
    usedSpins: 0,
    remainingSpins: 10,
    status: 'ACTIVE',
    assignedAt: '2025-01-14T00:00:00Z',
    expiresAt: '2025-01-14T23:59:59Z',
    usedAt: null,
  },
]

// ============================================================================
// Mock Restrictions Data
// ============================================================================

export const mockRestrictions: AccountRestriction[] = [
  {
    id: 'rst-001',
    type: 'DEPOSIT_LIMIT',
    reason: 'Self-imposed daily limit',
    isActive: true,
    appliedAt: '2024-12-01T00:00:00Z',
    appliedBy: 'self',
    expiresAt: null,
    removedAt: null,
    removedBy: null,
  },
]

export const mockRestrictionsHistory: AccountRestriction[] = [
  ...mockRestrictions,
  {
    id: 'rst-002',
    type: 'COOLING_OFF',
    reason: '24-hour cooling off period',
    isActive: false,
    appliedAt: '2024-11-15T10:00:00Z',
    appliedBy: 'self',
    expiresAt: '2024-11-16T10:00:00Z',
    removedAt: '2024-11-16T10:00:00Z',
    removedBy: 'system',
  },
]

// ============================================================================
// Mock Loyalty Data
// ============================================================================

export const mockLoyaltyStatus: LoyaltyStatus = {
  systemId: 1,
  systemName: 'PlayFame Rewards',
  variantId: 1,
  variantName: 'Standard XP',
  currentLevel: 12,
  currentLevelName: 'Gold',
  xpBalance: 45_250,
  xpToNextLevel: 4_750,
  xpPercentToNext: 90.5,
  levelAchievedAt: '2024-11-20T15:30:00Z',
  xpExpiresAt: '2025-02-14T23:59:59Z',
}

export const mockLoyaltyHistory: LoyaltyHistoryEntry[] = [
  {
    id: 'lh-001',
    type: 'XP_EARNED',
    previousLevel: null,
    newLevel: null,
    xpChange: 500,
    xpBalance: 45250,
    source: 'Game Play: Fortune Tiger',
    createdAt: '2025-01-14T07:15:00Z',
  },
  {
    id: 'lh-002',
    type: 'XP_EARNED',
    previousLevel: null,
    newLevel: null,
    xpChange: 250,
    xpBalance: 44750,
    source: 'Daily Login',
    createdAt: '2025-01-14T00:01:00Z',
  },
  {
    id: 'lh-003',
    type: 'LEVEL_UP',
    previousLevel: 11,
    newLevel: 12,
    xpChange: 0,
    xpBalance: 44500,
    source: 'Level Achievement',
    createdAt: '2024-11-20T15:30:00Z',
  },
]

// ============================================================================
// Mock Activity Data
// ============================================================================

export const mockSessions: SessionEntry[] = [
  {
    id: 'ses-001',
    deviceType: 'MOBILE',
    platform: 'iOS 17.2',
    ipAddress: '192.168.1.105',
    location: 'Los Angeles, CA, US',
    startedAt: '2025-01-14T08:00:00Z',
    endedAt: null,
    duration: null,
    isActive: true,
  },
  {
    id: 'ses-002',
    deviceType: 'DESKTOP',
    platform: 'Chrome 120 / macOS',
    ipAddress: '192.168.1.100',
    location: 'Los Angeles, CA, US',
    startedAt: '2025-01-13T20:00:00Z',
    endedAt: '2025-01-13T23:45:00Z',
    duration: 225,
    isActive: false,
  },
  {
    id: 'ses-003',
    deviceType: 'MOBILE',
    platform: 'iOS 17.2',
    ipAddress: '192.168.1.105',
    location: 'Los Angeles, CA, US',
    startedAt: '2025-01-13T12:30:00Z',
    endedAt: '2025-01-13T14:15:00Z',
    duration: 105,
    isActive: false,
  },
]

export const mockGamingActivity: GamingActivity[] = [
  {
    id: 'ga-001',
    gameProvider: 'Pragmatic Play',
    gameName: 'Fortune Tiger',
    gameType: 'Slots',
    currency: 'SC',
    totalBets: 150.0,
    totalWins: 275.5,
    netResult: 125.5,
    roundsPlayed: 45,
    sessionStart: '2025-01-14T07:00:00Z',
    sessionEnd: '2025-01-14T08:30:00Z',
  },
  {
    id: 'ga-002',
    gameProvider: 'NetEnt',
    gameName: 'Starburst',
    gameType: 'Slots',
    currency: 'GC',
    totalBets: 50000,
    totalWins: 35000,
    netResult: -15000,
    roundsPlayed: 100,
    sessionStart: '2025-01-13T20:00:00Z',
    sessionEnd: '2025-01-13T21:30:00Z',
  },
]
