import type { RewardConfig, RewardType } from '@/backoffice/data/games/lotteryTypes'

export interface ParsedRow {
  rowNumber: number
  positionFrom: number
  positionTo: number
  displayName: string
  rewardType: RewardType
  amount?: number
  gameCode?: string
  bonusCodePrefix?: string
  count?: number
  betValue?: number
  offerCode?: string
  discountPercentage?: number
  variantCode?: string
  xpAmount?: number
  templateCode?: string
  lotteryCode?: string
  regularTickets?: number
  goldenTickets?: number
  errors: string[]
}

export interface PreviewBucket {
  positionFrom: number
  positionTo: number
  displayName: string
  rewards: RewardConfig[]
  errors: string[]
}

export const VALID_REWARD_TYPES: RewardType[] = [
  'gc_coin',
  'sc_coin',
  'free_spin',
  'purchase_offer',
  'xp_variant',
  'random_reward',
  'lottery_ticket',
]

export const CSV_HEADERS = [
  'positionFrom',
  'positionTo',
  'displayName',
  'rewardType',
  'amount',
  'gameCode',
  'bonusCodePrefix',
  'count',
  'betValue',
  'offerCode',
  'discountPercentage',
  'variantCode',
  'xpAmount',
  'templateCode',
  'lotteryCode',
  'regularTickets',
  'goldenTickets',
]

export const TEMPLATE_CSV = `positionFrom,positionTo,displayName,rewardType,amount,gameCode,bonusCodePrefix,count,betValue,offerCode,discountPercentage,variantCode,xpAmount,templateCode,lotteryCode,regularTickets,goldenTickets
1,1,1st Place,gc_coin,50000,,,,,,,,,,,,
1,1,1st Place,sc_coin,500,,,,,,,,,,,,
2,3,Runner Up,gc_coin,25000,,,,,,,,,,,,
2,3,Runner Up,free_spin,,fortune-tiger,PRIZE_,10,0.50,,,,,,,
4,10,Top 10,gc_coin,10000,,,,,,,,,,,,
11,50,Top 50,xp_variant,,,,,,,XP_WINNER,100,,,,,
51,100,Participants,gc_coin,1000,,,,,,,,,,,,`

function validateRequiredRowFields(row: Partial<ParsedRow>): string[] {
  const errors: string[] = []

  if (row.positionFrom == null || row.positionFrom < 1) errors.push('positionFrom must be a positive integer')
  if (row.positionTo == null || row.positionTo < 1) errors.push('positionTo must be a positive integer')
  if (row.positionFrom != null && row.positionTo != null && row.positionFrom > row.positionTo) {
    errors.push('positionFrom must be <= positionTo')
  }
  if (!row.displayName?.trim()) errors.push('displayName is required')
  if (!row.rewardType || !VALID_REWARD_TYPES.includes(row.rewardType)) {
    errors.push(`Invalid rewardType: ${String(row.rewardType)}. Valid types: ${VALID_REWARD_TYPES.join(', ')}`)
  }

  return errors
}

function validateCoinRewardFields(row: Partial<ParsedRow>): string[] {
  return row.amount == null || row.amount <= 0 ? [`amount is required for ${String(row.rewardType)}`] : []
}

function validateFreeSpinRewardFields(row: Partial<ParsedRow>): string[] {
  const errors: string[] = []

  if (!row.gameCode?.trim()) errors.push('gameCode is required for free_spin')
  if (row.count == null || row.count <= 0) errors.push('count is required for free_spin')
  if (row.betValue === undefined || row.betValue < 0) errors.push('betValue is required for free_spin')

  return errors
}

function validatePurchaseOfferRewardFields(row: Partial<ParsedRow>): string[] {
  const errors: string[] = []

  if (!row.offerCode?.trim()) errors.push('offerCode is required for purchase_offer')
  if (row.discountPercentage === undefined || row.discountPercentage < 0 || row.discountPercentage > 100) {
    errors.push('discountPercentage (0-100) is required for purchase_offer')
  }

  return errors
}

function validateXpVariantRewardFields(row: Partial<ParsedRow>): string[] {
  const errors: string[] = []

  if (!row.variantCode?.trim()) errors.push('variantCode is required for xp_variant')
  if (row.xpAmount == null || row.xpAmount <= 0) errors.push('xpAmount is required for xp_variant')

  return errors
}

function validateRandomRewardFields(row: Partial<ParsedRow>): string[] {
  return row.templateCode?.trim() ? [] : ['templateCode is required for random_reward']
}

function validateLotteryTicketRewardFields(row: Partial<ParsedRow>): string[] {
  const errors: string[] = []

  if (!row.lotteryCode?.trim()) errors.push('lotteryCode is required for lottery_ticket')
  if (row.regularTickets == null || row.regularTickets <= 0)
    errors.push('regularTickets is required for lottery_ticket')

  return errors
}

function validateRewardSpecificFields(row: Partial<ParsedRow>): string[] {
  switch (row.rewardType) {
    case 'gc_coin':
    case 'sc_coin':
      return validateCoinRewardFields(row)
    case 'free_spin':
      return validateFreeSpinRewardFields(row)
    case 'purchase_offer':
      return validatePurchaseOfferRewardFields(row)
    case 'xp_variant':
      return validateXpVariantRewardFields(row)
    case 'random_reward':
      return validateRandomRewardFields(row)
    case 'lottery_ticket':
      return validateLotteryTicketRewardFields(row)
    default:
      return []
  }
}

function toParsedRow(row: Partial<ParsedRow>, rowNumber: number, errors: string[]): ParsedRow {
  return {
    rowNumber,
    positionFrom: row.positionFrom ?? 0,
    positionTo: row.positionTo ?? 0,
    displayName: row.displayName || '',
    rewardType: row.rewardType as RewardType,
    amount: row.amount,
    gameCode: row.gameCode,
    bonusCodePrefix: row.bonusCodePrefix,
    count: row.count,
    betValue: row.betValue,
    offerCode: row.offerCode,
    discountPercentage: row.discountPercentage,
    variantCode: row.variantCode,
    xpAmount: row.xpAmount,
    templateCode: row.templateCode,
    lotteryCode: row.lotteryCode,
    regularTickets: row.regularTickets,
    goldenTickets: row.goldenTickets,
    errors,
  }
}

/**
 * Provides the validate Row runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export function validateRow(row: Partial<ParsedRow>, rowNumber: number): ParsedRow {
  const errors = [...validateRequiredRowFields(row), ...validateRewardSpecificFields(row)]
  return toParsedRow(row, rowNumber, errors)
}

/**
 * Provides the row To Reward runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export function rowToReward(row: ParsedRow): RewardConfig | null {
  switch (row.rewardType) {
    case 'gc_coin':
      return { type: 'gc_coin', amount: row.amount ?? 0 }
    case 'sc_coin':
      return { type: 'sc_coin', amount: row.amount ?? 0 }
    case 'free_spin':
      return {
        type: 'free_spin',
        gameCode: row.gameCode || '',
        bonusCodePrefix: row.bonusCodePrefix || '',
        count: row.count ?? 0,
        betValue: row.betValue ?? 0,
      }
    case 'purchase_offer':
      return {
        type: 'purchase_offer',
        offerCode: row.offerCode || '',
        discountPercentage: row.discountPercentage ?? 0,
      }
    case 'xp_variant':
      return {
        type: 'xp_variant',
        variantCode: row.variantCode || '',
        xpAmount: row.xpAmount ?? 0,
      }
    case 'random_reward':
      return {
        type: 'random_reward',
        templateCode: row.templateCode || '',
      }
    case 'lottery_ticket':
      return {
        type: 'lottery_ticket',
        lotteryCode: row.lotteryCode || '',
        regularTickets: row.regularTickets ?? 0,
        goldenTickets: row.goldenTickets,
      }
    default:
      return null
  }
}

/**
 * Provides the group Rows Into Buckets runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export function groupRowsIntoBuckets(rows: ParsedRow[]): PreviewBucket[] {
  const bucketMap = new Map<string, PreviewBucket>()

  for (const row of rows) {
    appendRowToBucket(bucketMap, row)
  }

  const buckets = Array.from(bucketMap.values()).sort((a, b) => a.positionFrom - b.positionFrom)
  validateBucketContiguity(buckets)

  return buckets
}

function getBucketKey(row: ParsedRow): string {
  return `${String(row.positionFrom)}-${String(row.positionTo)}`
}

function getOrCreateBucket(bucketMap: Map<string, PreviewBucket>, row: ParsedRow): PreviewBucket {
  const key = getBucketKey(row)
  const existing = bucketMap.get(key)
  if (existing) return existing

  const bucket: PreviewBucket = {
    positionFrom: row.positionFrom,
    positionTo: row.positionTo,
    displayName: row.displayName,
    rewards: [],
    errors: [],
  }

  bucketMap.set(key, bucket)
  return bucket
}

function appendRowToBucket(bucketMap: Map<string, PreviewBucket>, row: ParsedRow): void {
  const bucket = getOrCreateBucket(bucketMap, row)
  bucket.errors.push(...row.errors)

  if (row.errors.length > 0) return

  const reward = rowToReward(row)
  if (reward) bucket.rewards.push(reward)
}

function validateBucketContiguity(buckets: PreviewBucket[]): void {
  for (let i = 0; i < buckets.length; i++) {
    const current = buckets[i]
    if (!current) continue
    if (i === 0 && current.positionFrom !== 1) {
      current.errors.push('First bucket must start at position 1')
    }
    const prev = buckets[i - 1]
    if (i > 0 && prev && current.positionFrom !== prev.positionTo + 1) {
      current.errors.push(
        `Gap detected: expected positionFrom ${String(prev.positionTo + 1)}, got ${String(current.positionFrom)}`,
      )
    }
  }
}

function parseOptionalFloat(value: string | undefined): number | undefined {
  return value ? parseFloat(value) : undefined
}

function parseOptionalInt(value: string | undefined): number | undefined {
  return value ? parseInt(value, 10) : undefined
}

function parseCsvRowValues(values: string[]): Partial<ParsedRow> {
  return {
    positionFrom: parseInt(values[0] ?? '0', 10) || 0,
    positionTo: parseInt(values[1] ?? '0', 10) || 0,
    displayName: values[2] || '',
    rewardType: values[3] as RewardType,
    amount: parseOptionalFloat(values[4]),
    gameCode: values[5] || undefined,
    bonusCodePrefix: values[6] || undefined,
    count: parseOptionalInt(values[7]),
    betValue: parseOptionalFloat(values[8]),
    offerCode: values[9] || undefined,
    discountPercentage: parseOptionalFloat(values[10]),
    variantCode: values[11] || undefined,
    xpAmount: parseOptionalFloat(values[12]),
    templateCode: values[13] || undefined,
    lotteryCode: values[14] || undefined,
    regularTickets: parseOptionalInt(values[15]),
    goldenTickets: parseOptionalInt(values[16]),
  }
}

/**
 * Provides the parse CSVContent runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export function parseCSVContent(content: string): { rows: ParsedRow[]; error?: string } {
  const lines = content.trim().split('\n')

  if (lines.length < 2) {
    return { rows: [], error: 'CSV must have a header row and at least one data row' }
  }

  const headerLine = (lines[0] ?? '').toLowerCase().trim()
  if (!headerLine.startsWith('positionfrom,positionto')) {
    return { rows: [], error: 'Invalid CSV header. Expected columns: ' + CSV_HEADERS.join(', ') }
  }

  const rows: ParsedRow[] = []

  for (let i = 1; i < lines.length; i++) {
    const line = (lines[i] ?? '').trim()
    if (!line) continue

    rows.push(validateRow(parseCsvRowValues(line.split(',')), i + 1))
  }

  return { rows }
}
