/**
 * Payment Backoffice Types
 * TypeScript interfaces for Payment category mock data.
 * Based on Retool remote-admin/apps/admin/Payments SQL queries.
 *
 * Data structures derived from:
 * - payment.offer_templates (getOfferTemplates.sql, getOfferTemplateById.sql)
 * - payment.providers (getProviders.sql, getProviderById.sql)
 * - payment.payment_orders (getPaymentOrders.sql)
 * - payment.withdraw_money_requests (getRiskRedemption.sql, getPaymentRedeemSearch.sql)
 * - payment.routing_rules (getRoutingRules.sql)
 * - payment.routing_error_config (getRoutingErrors.sql)
 * - payment.blacklist (getBlacklists.sql)
 * - payment.transaction_limit (getTransactionLimits.sql)
 * - payment.provider_redeem_limit_policies (getRedeemPolicy.sql)
 * - payment.currency_rate (getCurrencyRateByCurrency.sql)
 * - payment.volume_allocation_config (getVolumeAllocation.sql)
 * - payment.rescue_purchase_providers_settings (getRescueProviders.sql)
 * - payment.error_mapping (getErrorMapping.sql)
 * - payment.offer_reward_triggers (getOfferTemplateTriggers.sql)
 * - payment.dynamic_secure_3d_checks (getDynamic3dsCheckById.sql)
 * - payment_admin.backoffice_events (GetBackOfficeEventsQuery.sql)
 */

// ============================================================================
// Enums & Status Types
// ============================================================================

/** Offer template types */
export type OfferTemplateType = 'welcome' | 'standard' | 'vip' | 'reward' | 'promo' | 'special' | 'daily' | 'weekly'

/** Offer template approval status */
export type OfferApprovalStatus = 'draft' | 'sent_for_approval' | 'approved' | 'rejected'

/** Offer template category */
export type OfferCategory = 'PURCHASE' | 'BONUS' | 'REWARD' | 'PROMOTIONAL'

/** Offer template package type */
export type OfferPackageType = 'STANDARD' | 'PREMIUM' | 'VIP' | 'STARTER'

/** Provider type */
export type ProviderType = 'purchase' | 'redemption' | 'both'

/** Provider integration type */
export type ProviderIntegrationType =
  | 'spreedly'
  | 'skrill'
  | 'trustly'
  | 'paysafe'
  | 'nuvei'
  | 'paypal'
  | 'venmo'
  | 'apple_pay'
  | 'google_pay'
  | 'ach'
  | 'wire'
  | 'crypto'

/** Provider payment mode */
export type PaymentMode = 'live' | 'sandbox' | 'test'

/** Purchase order status */
export type PurchaseOrderStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'refunded' | 'cancelled'

/** Redemption request status */
export type RedemptionStatus =
  'new' | 'pre_authorized' | 'locked' | 'approved' | 'rejected' | 'completed' | 'failed' | 'cancelled'

/** Risk status for redemption */
export type RiskStatus = 'pending' | 'approved' | 'bi_approved' | 'rejected' | 'payment_hold' | 'manual_review'

/** Routing rule type */
export type RoutingRuleType = 'include' | 'exclude' | 'priority'

/** Routing type */
export type RoutingType = 'round_robin' | 'weighted' | 'fallback' | 'primary'

/** Routing error fail policy */
export type FailPolicy = 'retry' | 'fail' | 'fallback' | 'skip'

/** Error type for routing errors */
export type RoutingErrorType = 'network' | 'validation' | 'fraud' | 'insufficient_funds' | 'declined' | 'timeout'

/** Blacklist type */
export type BlacklistType = 'email' | 'ip' | 'card' | 'device' | 'account'

/** Transaction limit type */
export type TransactionLimitType = 'daily' | 'weekly' | 'monthly' | 'per_transaction' | 'lifetime'

/** Offer reward trigger type */
export type OfferRewardTriggerType =
  'first_purchase' | 'nth_purchase' | 'vip_level_up' | 'referral' | 'birthday' | 'anniversary'

/** 3DS action */
export type Secure3dsAction = 'enabled' | 'disabled' | 'challenge'

/** Backoffice event entity type */
export type BackofficeEventEntityType =
  'offer_template' | 'provider' | 'routing_rule' | 'blacklist' | 'redemption' | 'transaction_limit'

// ============================================================================
// Offer Templates
// ============================================================================

/**
 * Offer Template
 * From payment.offer_templates (getOfferTemplates.sql)
 */
export interface OfferTemplate {
  id: number
  brandId: number
  code: string
  title: string
  type: OfferTemplateType
  price: number
  oldPrice: number | null
  goldAmount: number
  goldFirstOfferAmount: number | null
  sweepstakeAmount: number
  sweepstakeFirstOfferAmount: number | null
  active: boolean
  inactive: boolean
  priority: number
  capacityPerOffer: number | null
  capacityPerPlayer: number | null
  countries: string[] | null
  dayOfWeek: number[] | null
  startAt: string | null
  endAt: string | null
  segment: string | null
  segmentTags: string[] | null
  excludeSegment: string | null
  excludeSegmentTags: string[] | null
  vipLevel: number | null
  vipLevels: number[] | null
  vipPoints: number | null
  xpLevels: number[] | null
  rules: string | null
  tags: string[] | null
  supportedPlatform: string | null
  supportedPlatforms: string[] | null
  showStickybar: boolean
  showTimeLeft: boolean
  isInboxNotification: boolean
  minWeeklyWageredGoldCoins: number | null
  externalRewardCode: string | null
  externalRewardCodes: string[] | null
  specialOfferUrl: string | null
  popUpImageUrl: string | null
  bannerImageUrl: string | null
  iconImageUrl: string | null
  backgroundImageUrl: string | null
  backgroundBorder: string | null
  homepageBannerImageUrl: string | null
  upgradeId: number | null
  upgradeCode: string | null
  approvalStatus: OfferApprovalStatus
  creator: string | null
  approver: string | null
  approverComment: string | null
  approverActionedAt: string | null
  modifiedById: number | null
  welcomeOfferType: string | null
  utmSource: string | null
  utmMedium: string | null
  utmCampaign: string | null
  utmContent: string | null
  utmTerm: string | null
  affiliateCxd: string | null
  referralCode: string | null
  freeSpins: number | null
  extraBenefitsValue: number | null
  extraBenefitsType: string | null
  category: OfferCategory | null
  subCategory: string | null
  packageType: OfferPackageType | null
  packageSubType: string | null
  hideIfPurchasedCodes: string[] | null
  advertisingId: string | null
}

/**
 * Offer Reward Trigger
 * From payment.offer_reward_triggers (getOfferTemplateTriggers.sql)
 */
export interface OfferRewardTrigger {
  id: number
  offerId: number
  code: string
  triggerType: OfferRewardTriggerType
  durationMinutes: number | null
  purchaseCount: number | null
  active: boolean
}

// ============================================================================
// Payment Providers
// ============================================================================

/**
 * Payment Provider
 * From payment.providers (getProviders.sql)
 */
export interface PaymentProvider {
  id: number
  brand: string
  code: string
  type: ProviderType
  integrationType: ProviderIntegrationType
  paymentMode: PaymentMode | null
  displayName: string | null
  description: string | null
  billingDescriptor: string | null
  countries: string[] | null
  active: boolean
  skipFirstOrder: boolean
}

/**
 * Volume Allocation Config
 * From payment.volume_allocation_config (getVolumeAllocation.sql)
 */
export interface VolumeAllocation {
  id: number
  provider: string
  country: string | null
  currency: string | null
  integrationType: ProviderIntegrationType
  allocation: number
  paymentMode: PaymentMode | null
}

/**
 * Routing Error Config
 * From payment.routing_error_config (getRoutingErrors.sql)
 */
export interface RoutingError {
  id: number
  brandSpecific: boolean
  provider: string | null
  integrationType: ProviderIntegrationType | null
  errorCode: string
  errorType: RoutingErrorType
  providerType: ProviderType | null
  countries: string[] | null
  failPolicy: FailPolicy
  retryCondition: string | null
  description: string | null
  inactive: boolean
  createdAt: string
  modifiedAt: string
}

/**
 * Routing Rule
 * From payment.routing_rules (getRoutingRules.sql)
 */
export interface RoutingRule {
  id: number
  priority: number
  brandSpecific: boolean
  ruleType: RoutingRuleType
  routingType: RoutingType
  countries: string[] | null
  currency: string | null
  integrationTypes: ProviderIntegrationType[] | null
  ruleId: string | null
  provider: string[] | null
  condition: string | null
  description: string | null
  inactive: boolean
  createdAt: string
  modifiedAt: string
}

/**
 * Rescue Provider Settings
 * From payment.rescue_purchase_providers_settings (getRescueProviders.sql)
 */
export interface RescueProviderSettings {
  id: number
  brandId: number | null
  paymentMethodType: string
  excludeErrorCodes: string[] | null
  excludeInternalErrorCodes: string[] | null
  countries: string[] | null
  rescueProviders: string[] | null
  currentBrandOnly: boolean
}

/**
 * Error Mapping
 * From payment.error_mapping (getErrorMapping.sql)
 */
export interface ErrorMapping {
  id: number
  errorCode: string
  type: string
  description: string | null
  mappedErrorCode: string | null
}

/**
 * Provider Secret (for secret manager view)
 */
export interface ProviderSecret {
  id: number
  providerId: number
  providerCode: string
  secretKey: string
  secretValue: string
  environment: 'live' | 'sandbox' | 'test'
  createdAt: string
  modifiedAt: string
  createdBy: string
}

// ============================================================================
// Purchase Orders
// ============================================================================

/**
 * Purchase Order / Payment Order
 * From payment.payment_orders (getPaymentOrders.sql)
 */
export interface PurchaseOrder {
  transactionId: string
  code: string
  provider: string
  accountId: string
  currency: string
  amount: number
  status: PurchaseOrderStatus
  offerId: number | null
  cardNetworkError: string | null
  errorCode: string | null
  httpCode: number | null
  apiError: string | null
  appliedRoutingRules: string | null
}

// ============================================================================
// Redemption Queues
// ============================================================================

/**
 * Redemption Request (Risk & Payment Queue)
 * From payment.withdraw_money_requests (getRiskRedemption.sql, getPaymentRedeemSearch.sql)
 */
export interface RedemptionRequest {
  id: number
  createdAt: string
  modifiedAt: string
  preConfirmedAt: string | null
  accountId: string
  fullName: string
  baseAmount: number
  currency: string
  amount: number
  localCurrency: string
  provider: string
  method: string
  status: RedemptionStatus
  state: string
  country: string
  fraudScore: number | null
  agentName: string | null
  lockedByAgent: string | null
  modifiedBy: string | null
  riskStatus: RiskStatus | null
  comments: string | null
  vipLevel: string | null
  transactionId: string | null
  code: string | null
  manualInterventionNeeded: boolean
  restrictions: string | null
  kyc: string | null
  locked: boolean
  internal: boolean
  test: boolean
}

/**
 * Redemption Log Entry
 * From getRiskRedemptionLog.sql
 */
export interface RedemptionLogEntry {
  createdAt: string
  modifiedAt: string
  amount: number
  localCurrency: string
  status: RedemptionStatus
  agentName: string | null
  riskStatus: RiskStatus | null
  comments: string | null
  provider: string | null
  error: string | null
}

// ============================================================================
// Transaction Rules
// ============================================================================

/**
 * Transaction Limit
 * From payment.transaction_limit (getTransactionLimits.sql)
 */
export interface TransactionLimit {
  id: number
  brandId: number
  limitType: TransactionLimitType
  currency: string
  minAmount: number | null
  maxAmount: number | null
  transactionType: 'purchase' | 'redemption' | 'both'
  vipLevel: number | null
  countries: string[] | null
  active: boolean
  createdAt: string
  modifiedAt: string
}

/**
 * Redeem Policy
 * From payment.provider_redeem_limit_policies (getRedeemPolicy.sql)
 */
export interface RedeemPolicy {
  id: number
  brandId: number
  provider: string // integration_type
  currency: string
  maxAmount: number
}

/**
 * Currency Rate
 * From payment.currency_rate (getCurrencyRateByCurrency.sql)
 */
export interface CurrencyRate {
  id: number
  brandId: number
  currencyCode: string
  rate: number
}

// ============================================================================
// Security & Compliance
// ============================================================================

/**
 * Dynamic 3DS Check
 * From payment.dynamic_secure_3d_checks (getDynamic3dsCheckById.sql)
 */
export interface Dynamic3dsCheck {
  id: number
  brandId: number | null
  condition: string | null
  secure3dAction: Secure3dsAction
  countries: string[] | null
  allowHighFraudScore: boolean
}

/**
 * Account 3DS Settings (for mass update)
 */
export interface Account3dsSettings {
  accountId: string
  secure3dEnabled: boolean
  modifiedAt: string
  modifiedBy: string
}

/**
 * Account RTP Settings
 * From getAccountRTP.sql
 */
export interface AccountRtpSettings {
  id: number
  accountId: string
  rtpEnabled: boolean
}

/**
 * Blacklist Entry
 * From payment.blacklist (getBlacklists.sql)
 */
export interface BlacklistEntry {
  id: number
  brandId: number | null
  type: BlacklistType
  value: string
  reason: string | null
  active: boolean
  createdAt: string
  modifiedAt: string
  createdBy: string | null
}

// ============================================================================
// Deposit Bonus
// ============================================================================

/**
 * Deposit Bonus Reward
 * From reward.bonus_deposit_details (getBonusDepositRewards.sql)
 */
export interface DepositBonusReward {
  id: number
  brandId: number
  type: 'bonus_deposit'
  name: string
  description: string | null
  minDeposit: number | null
  maxDeposit: number | null
  bonusPercent: number | null
  bonusAmount: number | null
  gcAmount: number | null
  scAmount: number | null
  active: boolean
  createdAt: string
  modifiedAt: string
}

// ============================================================================
// Events & Audit
// ============================================================================

/**
 * Backoffice Event
 * From payment_admin.backoffice_events (GetBackOfficeEventsQuery.sql)
 */
export interface BackofficeEvent {
  id: number
  brandId: number
  entityType: BackofficeEventEntityType
  entityId: string
  reference: string | null
  action: string
  payload: string | null
  createdBy: string
  createdAt: string
}

// ============================================================================
// ACH Provider Update (Reprocess Redeems)
// ============================================================================

/**
 * ACH Provider Update Request
 */
export interface AchProviderUpdateRequest {
  redeemIds: number[]
  newProvider: string
  reason: string
}

// ============================================================================
// Send Email
// ============================================================================

/**
 * Email Send Request
 */
export interface EmailSendRequest {
  accountIds: string[]
  templateCode: string
  subject: string
  body: string | null
  variables: Record<string, string> | null
}

// ============================================================================
// Aggregated Types for Views
// ============================================================================

/**
 * Offer Templates Page Data
 */
export interface OfferTemplatesPageData {
  templates: OfferTemplate[]
  totalCount: number
  filters: {
    types: OfferTemplateType[]
    statuses: OfferApprovalStatus[]
    categories: OfferCategory[]
  }
}

/**
 * Providers Page Data
 */
export interface ProvidersPageData {
  providers: PaymentProvider[]
  volumeAllocations: VolumeAllocation[]
  routingErrors: RoutingError[]
  routingRules: RoutingRule[]
  rescueProviders: RescueProviderSettings[]
  errorMappings: ErrorMapping[]
}

/**
 * Redemption Queue Page Data
 */
export interface RedemptionQueuePageData {
  requests: RedemptionRequest[]
  totalCount: number
  filters: {
    statuses: RedemptionStatus[]
    riskStatuses: RiskStatus[]
    providers: string[]
    currencies: string[]
    countries: string[]
  }
}

/**
 * Transaction Rules Page Data
 */
export interface TransactionRulesPageData {
  limits: TransactionLimit[]
  policies: RedeemPolicy[]
  currencyRates: CurrencyRate[]
}
