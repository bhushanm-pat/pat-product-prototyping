import type {
  Lottery,
  LotteryType,
  GoldenTicketMultiplier,
  LotteryTheme,
  TemplatePlacements,
  TicketEarningEvent,
} from '@/backoffice/data/games/lotteryTypes'
import { createEmptyPlacements, GOLDEN_TICKET_MULTIPLIER_OPTIONS } from '@/backoffice/data/games/lotteryTypes'

// ============================================================================
// Type Aliases & Interfaces
// ============================================================================

/** Backwards compatibility alias */
export type LotteryTemplate = Lottery

export type TemplatesViewMode = 'list' | 'detail' | 'form'

export interface TemplatesFilters {
  searchTerm: string
  type: string
  status: string
}

export interface SelectOption {
  value: string
  label: string
}

export interface LockedLotterySummary {
  startAt: string
  endAt: string | null
  participants: string
}

/** Form data interface matching PRD Story 2 */
export interface LotteryFormData {
  id: number | null
  // Basic section
  code: string
  name: string
  displayName: string
  description: string
  displayDescription: string
  detailsUrl: string
  // Schedule section
  type: LotteryType
  startAt: string
  endAt: string
  intervalMinutes: string
  // Tickets section
  normalTicketIconUrl: string
  normalTicketDisplayName: string
  normalTicketParticleFontColor: string
  goldenTicketIconUrl: string
  goldenTicketDisplayName: string
  goldenTicketParticleFontColor: string
  goldenTicketsEnabled: boolean
  goldenTicketThreshold: string
  goldenTicketFinalDrawMultiplier: GoldenTicketMultiplier
  // Rewards section
  claimExpirationMinutes: string
  // Display section
  themeId: string
  // Placements section
  placements: TemplatePlacements
  // Ticket Earning Events (Story 6)
  ticketEarningEvents: TicketEarningEvent[]
  // Status - per PRD, status is managed via action buttons, not form field
  // testMode is only relevant for display purposes in the form
  testMode: boolean
}

/** Backwards compatibility alias */
export type TemplateFormData = LotteryFormData

export type FormTab = 'basic' | 'tickets' | 'events' | 'placements' | 'status'

export const FORM_TABS = [
  { id: 'basic' as const, label: 'Basic & Schedule' },
  { id: 'tickets' as const, label: 'Tickets & Rewards' },
  { id: 'events' as const, label: 'Ticket Events' },
  { id: 'placements' as const, label: 'Placements' },
  { id: 'status' as const, label: 'Status' },
]

/**
 * Builds active lottery theme select options with the no-theme sentinel.
 */
export const getLotteryThemeOptions = (themes: readonly LotteryTheme[]): SelectOption[] => [
  { value: '', label: 'No theme' },
  ...themes.filter((theme) => theme.active).map((theme) => ({ value: String(theme.id), label: theme.name })),
]

/**
 * Builds Golden Ticket multiplier select options.
 */
export const getGoldenTicketMultiplierOptions = (): SelectOption[] =>
  GOLDEN_TICKET_MULTIPLIER_OPTIONS.map((option) => ({
    value: option.value,
    label: option.label,
  }))

/**
 * Builds lock warning display values for an existing lottery.
 */
export const getLockedLotterySummary = (lottery: Lottery | null): LockedLotterySummary => ({
  startAt: lottery ? new Date(lottery.startAt).toLocaleDateString() : '-',
  endAt: lottery?.endAt ? new Date(lottery.endAt).toLocaleDateString() : null,
  participants: lottery?.participantCount.toLocaleString() ?? '0',
})

/**
 * Returns whether the active-but-not-locked warning should be shown.
 */
export const shouldShowActiveLotteryWarning = (lottery: Lottery | null, isLocked: boolean): boolean =>
  lottery?.status === 'active' && !isLocked

// ============================================================================
// Factory / Converter Functions
// ============================================================================

/**
 * Provides the get Empty Lottery Form Data runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export const getEmptyLotteryFormData = (): LotteryFormData => ({
  id: null,
  // Basic section
  code: '',
  name: '',
  displayName: '',
  description: '',
  displayDescription: '',
  detailsUrl: '',
  // Schedule section
  type: 'one_time',
  startAt: '',
  endAt: '',
  intervalMinutes: '60',
  // Tickets section
  normalTicketIconUrl: '',
  normalTicketDisplayName: 'Tickets',
  normalTicketParticleFontColor: '#FFFFFF',
  goldenTicketIconUrl: '',
  goldenTicketDisplayName: 'Golden Tickets',
  goldenTicketParticleFontColor: '#FFD700',
  goldenTicketsEnabled: true,
  goldenTicketThreshold: '100',
  goldenTicketFinalDrawMultiplier: '1x',
  // Rewards section
  claimExpirationMinutes: '1440',
  // Display section
  themeId: '',
  // Placements section
  placements: createEmptyPlacements(),
  // Ticket Earning Events (Story 6)
  ticketEarningEvents: [],
  // New lotteries start with testMode=false (will be set via "Start Test" or "Activate" actions)
  testMode: false,
})

/** Backwards compatibility alias */
export const getEmptyTemplateFormData = getEmptyLotteryFormData

/**
 * Provides the lottery To Form Data runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export const lotteryToFormData = (lottery: Lottery): LotteryFormData => ({
  id: lottery.id,
  // Basic section
  code: lottery.code,
  name: lottery.name,
  displayName: lottery.displayName,
  description: lottery.description ?? '',
  displayDescription: lottery.displayDescription ?? '',
  detailsUrl: lottery.detailsUrl ?? '',
  // Schedule section
  type: lottery.type,
  startAt: lottery.startAt.split('T')[0] ?? '',
  endAt: lottery.endAt?.split('T')[0] ?? '',
  intervalMinutes: lottery.intervalMinutes?.toString() ?? '60',
  // Tickets section
  normalTicketIconUrl: lottery.normalTicketIconUrl,
  normalTicketDisplayName: lottery.normalTicketDisplayName,
  normalTicketParticleFontColor: lottery.normalTicketParticleFontColor,
  goldenTicketIconUrl: lottery.goldenTicketIconUrl,
  goldenTicketDisplayName: lottery.goldenTicketDisplayName,
  goldenTicketParticleFontColor: lottery.goldenTicketParticleFontColor,
  goldenTicketsEnabled: lottery.goldenTicketsEnabled,
  goldenTicketThreshold: lottery.goldenTicketThreshold?.toString() ?? '100',
  goldenTicketFinalDrawMultiplier: lottery.goldenTicketFinalDrawMultiplier,
  // Rewards section
  claimExpirationMinutes: lottery.claimExpirationMinutes.toString(),
  // Display section
  themeId: lottery.themeId?.toString() ?? '',
  // Placements section
  placements: lottery.placements,
  // Ticket Earning Events (Story 6)
  ticketEarningEvents: lottery.ticketEarningEvents,
  // testMode for display purposes
  testMode: lottery.testMode,
})

/** Backwards compatibility alias */
export const templateToFormData = lotteryToFormData

/** Create duplicate form data with (Copy) suffix per PRD Story 10 */
export const createDuplicateLotteryFormData = (lottery: Lottery): LotteryFormData => {
  const formData = lotteryToFormData(lottery)
  return {
    ...formData,
    id: null,
    code: `${lottery.code}_COPY`,
    name: `${lottery.name} (Copy)`,
    displayName: `${lottery.displayName} (Copy)`,
    // Per PRD: Duplicate is created in Draft status with testMode=false
    testMode: false,
  }
}

/** Backwards compatibility alias */
export const createDuplicateFormData = createDuplicateLotteryFormData

// ============================================================================
// Validation
// ============================================================================

const isValidUrl = (url: string): boolean => {
  if (!url) return true
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}

const isValidHexColor = (color: string): boolean => {
  if (!color) return true
  return /^#[0-9A-Fa-f]{6}$/.test(color)
}

function validateTemplateCode(formData: LotteryFormData, isEdit: boolean, existingTemplates: Lottery[]): string[] {
  if (!formData.code.trim()) return ['Code is required']
  if (isEdit) return []

  const existingCode = existingTemplates.find(
    (t) => t.code.toLowerCase() === formData.code.toLowerCase() && t.id !== formData.id,
  )

  return existingCode ? ['Code already exists'] : []
}

function validateBasicLotteryFields(formData: LotteryFormData): string[] {
  const errors: string[] = []

  if (!formData.name.trim()) errors.push('Internal Name is required')
  if (!formData.displayName.trim()) errors.push('Display Name is required')
  if (!formData.startAt) errors.push('Start Date is required')
  if (!formData.endAt) errors.push('End Date is required')

  return errors
}

function validateScheduleFields(formData: LotteryFormData): string[] {
  const errors: string[] = []

  if (formData.startAt && formData.endAt && new Date(formData.endAt) <= new Date(formData.startAt)) {
    errors.push('End date must be after start date')
  }
  if (formData.type === 'repeating' && (parseInt(formData.intervalMinutes, 10) || 0) < 1) {
    errors.push('Interval must be at least 1 minute')
  }

  return errors
}

function validateRequiredUrl(value: string, requiredMessage: string, invalidMessage: string): string[] {
  if (!value.trim()) return [requiredMessage]
  return isValidUrl(value) ? [] : [invalidMessage]
}

function validateRequiredHexColor(value: string, requiredMessage: string, invalidMessage: string): string[] {
  if (!value.trim()) return [requiredMessage]
  return isValidHexColor(value) ? [] : [invalidMessage]
}

function validateTicketFields(formData: LotteryFormData): string[] {
  return [
    ...validateRequiredUrl(
      formData.normalTicketIconUrl,
      'Normal ticket icon URL is required',
      'Please enter a valid URL',
    ),
    ...validateRequiredUrl(
      formData.goldenTicketIconUrl,
      'Golden ticket icon URL is required',
      'Please enter a valid URL',
    ),
    ...validateRequiredHexColor(
      formData.normalTicketParticleFontColor,
      'Normal ticket particle font color is required',
      'Please enter a valid hex color code (e.g., #FFFFFF)',
    ),
    ...validateRequiredHexColor(
      formData.goldenTicketParticleFontColor,
      'Golden ticket particle font color is required',
      'Please enter a valid hex color code (e.g., #FFFFFF)',
    ),
  ]
}

function validateHomeIconPlacement(formData: LotteryFormData): string[] {
  const defaultIconUrl = formData.placements.homeIcon?.defaultIconUrl
  if (defaultIconUrl === undefined) return []

  return validateRequiredUrl(
    defaultIconUrl,
    'Default Icon URL is required for Home Feature Icon',
    'Please enter a valid URL for Home Feature Icon',
  )
}

function validateInGameIconPlacement(formData: LotteryFormData): string[] {
  const icon = formData.placements.inGameIcon
  if (!icon) return []

  const errors: string[] = []

  if (!icon.frontsideImageUrl.trim()) errors.push('Active Frontside Image URL is required for In-Game Icon')
  if (!icon.backsideImageUrl.trim()) errors.push('Active Backside Image URL is required for In-Game Icon')
  if (!icon.drawImageUrl.trim()) errors.push('Draw Image URL is required for In-Game Icon')
  if (!icon.claimImageUrl.trim()) errors.push('Claim Image URL is required for In-Game Icon')

  return errors
}

function validateInboxNotificationPlacement(formData: LotteryFormData): string[] {
  const notification = formData.placements.inboxNotification
  if (!notification?.enabled) return []

  const errors: string[] = []

  if (!notification.winNotificationIconUrl?.trim()) {
    errors.push('Win Notification Icon URL is required when Inbox Notifications is enabled')
  }
  if (!notification.lossNotificationIconUrl?.trim()) {
    errors.push('Loss Notification Icon URL is required when Inbox Notifications is enabled')
  }

  return errors
}

function validatePlacementFields(formData: LotteryFormData): string[] {
  return [
    ...validateHomeIconPlacement(formData),
    ...validateInGameIconPlacement(formData),
    ...validateInboxNotificationPlacement(formData),
  ]
}

/**
 * Validates lottery template form data per PRD Story 2 & 3.
 *
 * @returns Array of error messages. Empty array means valid.
 */
export const validateTemplateFormData = (
  formData: LotteryFormData,
  isEdit: boolean,
  existingTemplates: Lottery[],
): string[] => {
  return [
    ...validateTemplateCode(formData, isEdit, existingTemplates),
    ...validateBasicLotteryFields(formData),
    ...validateScheduleFields(formData),
    ...validateTicketFields(formData),
    ...validatePlacementFields(formData),
  ]
}
