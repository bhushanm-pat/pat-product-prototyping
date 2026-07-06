/**
 * Backoffice Account Wallet Mock Data
 * Wallet balances, transactions, redemptions, purchases, chain offers,
 * quest lines, random rewards, and aggregated account data.
 */

import type {
  WalletBalance,
  WalletTransaction,
  WalletRedemption,
  WalletPurchase,
  AccountChainOffer,
  AccountQuestLine,
  AccountRandomReward,
  AccountData,
} from './accountTypes'
import { mockAccountProfile, mockKYCOverview, mockLoyaltyStatus, mockRestrictions } from './accountProfileMockData'

// ============================================================================
// Mock Wallet Data
// ============================================================================

export const mockWalletBalances: WalletBalance[] = [
  {
    currency: 'GC',
    balance: 2_450_000,
    pendingBalance: 0,
    lifetimeEarned: 15_780_000,
    lifetimeSpent: 13_330_000,
  },
  {
    currency: 'SC',
    balance: 847.5,
    pendingBalance: 125.0,
    lifetimeEarned: 4_250.0,
    lifetimeSpent: 3_402.5,
  },
]

export const mockWalletTransactions: WalletTransaction[] = [
  {
    id: 'txn-001',
    type: 'PURCHASE',
    currency: 'GC',
    amount: 500000,
    balanceBefore: 1950000,
    balanceAfter: 2450000,
    status: 'COMPLETED',
    description: 'Purchase: Gold Coins Package',
    reference: 'PKG-GOLD-500K',
    createdAt: '2025-01-14T08:30:00Z',
  },
  {
    id: 'txn-002',
    type: 'WIN',
    currency: 'SC',
    amount: 125.5,
    balanceBefore: 722.0,
    balanceAfter: 847.5,
    status: 'COMPLETED',
    description: 'Game Win: Fortune Tiger',
    reference: 'GAME-FT-12345',
    createdAt: '2025-01-14T07:15:00Z',
  },
  {
    id: 'txn-003',
    type: 'BET',
    currency: 'SC',
    amount: -50.0,
    balanceBefore: 772.0,
    balanceAfter: 722.0,
    status: 'COMPLETED',
    description: 'Bet: Fortune Tiger',
    reference: 'GAME-FT-12344',
    createdAt: '2025-01-14T07:10:00Z',
  },
  {
    id: 'txn-004',
    type: 'BONUS',
    currency: 'GC',
    amount: 100000,
    balanceBefore: 1850000,
    balanceAfter: 1950000,
    status: 'COMPLETED',
    description: 'Daily Login Bonus',
    reference: 'BONUS-DAILY-001',
    createdAt: '2025-01-14T00:01:00Z',
  },
  {
    id: 'txn-005',
    type: 'REWARD',
    currency: 'SC',
    amount: 50.0,
    balanceBefore: 722.0,
    balanceAfter: 772.0,
    status: 'COMPLETED',
    description: 'Chain Offer Reward: Step 3',
    reference: 'CO-STEP-003',
    createdAt: '2025-01-13T22:45:00Z',
  },
]

export const mockWalletRedemptions: WalletRedemption[] = [
  {
    id: 'red-001',
    amount: 100.0,
    currency: 'SC',
    status: 'COMPLETED',
    paymentMethod: 'Bank Transfer',
    paymentDetails: '****4532',
    requestedAt: '2025-01-10T14:30:00Z',
    processedAt: '2025-01-11T09:00:00Z',
    completedAt: '2025-01-12T16:45:00Z',
  },
  {
    id: 'red-002',
    amount: 125.0,
    currency: 'SC',
    status: 'PENDING',
    paymentMethod: 'PayPal',
    paymentDetails: 'j***@gmail.com',
    requestedAt: '2025-01-14T06:00:00Z',
    processedAt: null,
    completedAt: null,
  },
  {
    id: 'red-003',
    amount: 75.0,
    currency: 'SC',
    status: 'COMPLETED',
    paymentMethod: 'Skrill',
    paymentDetails: '****@gmail.com',
    requestedAt: '2025-01-05T11:20:00Z',
    processedAt: '2025-01-05T15:30:00Z',
    completedAt: '2025-01-06T10:15:00Z',
  },
]

export const mockWalletPurchases: WalletPurchase[] = [
  {
    id: 'pur-001',
    packageName: 'Gold Coins Mega Pack',
    amount: 99.99,
    currency: 'USD',
    gcAmount: 500000,
    scAmount: 50.0,
    bonusGc: 100000,
    bonusSc: 10.0,
    paymentMethod: 'Credit Card',
    status: 'COMPLETED',
    purchasedAt: '2025-01-14T08:30:00Z',
  },
  {
    id: 'pur-002',
    packageName: 'Starter Pack',
    amount: 4.99,
    currency: 'USD',
    gcAmount: 25000,
    scAmount: 2.5,
    bonusGc: 5000,
    bonusSc: 0.5,
    paymentMethod: 'Apple Pay',
    status: 'COMPLETED',
    purchasedAt: '2025-01-12T19:45:00Z',
  },
  {
    id: 'pur-003',
    packageName: 'VIP Special',
    amount: 49.99,
    currency: 'USD',
    gcAmount: 250000,
    scAmount: 25.0,
    bonusGc: 75000,
    bonusSc: 7.5,
    paymentMethod: 'Credit Card',
    status: 'COMPLETED',
    purchasedAt: '2025-01-08T12:00:00Z',
  },
]

// ============================================================================
// Mock Account Offers Data
// ============================================================================

export const mockAccountChainOffers: AccountChainOffer[] = [
  {
    id: 1001,
    code: 'CO-2025-001',
    templateName: 'New Year Special',
    currentStep: 3,
    totalSteps: 5,
    status: 'ASSIGNED',
    assignedAt: '2025-01-01T00:00:00Z',
    expiresAt: '2025-01-31T23:59:59Z',
  },
  {
    id: 1002,
    code: 'CO-2024-052',
    templateName: 'Holiday Bonus Chain',
    currentStep: 7,
    totalSteps: 7,
    status: 'COMPLETED',
    assignedAt: '2024-12-20T00:00:00Z',
    expiresAt: '2024-12-31T23:59:59Z',
  },
]

export const mockAccountQuestLines: AccountQuestLine[] = [
  {
    id: 2001,
    code: 'QL-2025-001',
    templateName: 'Weekly Challenge',
    questsCompleted: 4,
    questsTotal: 7,
    progressPercent: 57,
    status: 'IN_PROGRESS',
    assignedAt: '2025-01-13T00:00:00Z',
    expiresAt: '2025-01-19T23:59:59Z',
  },
]

export const mockAccountRandomRewards: AccountRandomReward[] = [
  {
    id: 3001,
    code: 'RR-2025-001',
    templateName: 'Mystery Box',
    status: 'ASSIGNED',
    assignedAt: '2025-01-14T08:00:00Z',
    expiresAt: '2025-01-15T08:00:00Z',
    claimedAt: null,
    prizeWon: null,
  },
  {
    id: 3002,
    code: 'RR-2025-000',
    templateName: 'Daily Spin',
    status: 'CLAIMED',
    assignedAt: '2025-01-13T00:00:00Z',
    expiresAt: '2025-01-13T23:59:59Z',
    claimedAt: '2025-01-13T10:30:00Z',
    prizeWon: '10,000 GC',
  },
]

// ============================================================================
// Aggregated Account Data
// ============================================================================

export const mockAccountData: AccountData = {
  profile: mockAccountProfile,
  walletBalances: mockWalletBalances,
  kycOverview: mockKYCOverview,
  loyaltyStatus: mockLoyaltyStatus,
  activeRestrictions: mockRestrictions.filter((r) => r.isActive),
  stats: {
    totalPurchases: 15,
    totalRedemptions: 8,
    lifetimeValue: 1250.75,
    daysSinceRegistration: 578,
    daysSinceLastLogin: 0,
  },
}
