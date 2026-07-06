import type {
  LoyaltyLevel,
  LoyaltyLevelBenefit,
  LoyaltySystem,
} from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/model/types'
import type { BenefitErrors, LevelErrors, SystemErrors } from './validation-types'
import { checkImageUrl } from './urlValidation'

const LEVEL_NAME_MIN = 3
const LEVEL_NAME_MAX = 128
const LEVEL_DISPLAY_MIN = 1
const LEVEL_DISPLAY_MAX = 32
const LEVEL_DISPLAY_SHORT_MIN = 1
const LEVEL_DISPLAY_SHORT_MAX = 5
const XP_MULTIPLIER_MIN = 0.01
const XP_MULTIPLIER_MAX = 99999
const XP_ADVANCEMENT_MIN = 1
const LEVEL_RETENTION_MIN = 1
const LEVEL_RETENTION_MAX = 3650
const LEVEL_UP_URL_MAX = 2048
const FRONTEND_BUILDER_ID_MAX = 1024
const LEVEL_UP_TITLE_MAX = 256
const COLOR_TEXT_MAX = 40
const ICON_URL_MAX = 256
const BENEFIT_LABEL_MIN = 1

const HEX_COLOR_RE = /^#[0-9A-Fa-f]{6}$/

/** Validate a single benefit row. */
export function validateBenefit(benefit: LoyaltyLevelBenefit): BenefitErrors {
  const errors: BenefitErrors = {}
  if (benefit.label.trim().length < BENEFIT_LABEL_MIN) errors.label = 'Label is required.'
  if (benefit.type !== 'PRESENCE' && benefit.type !== 'PERCENTAGE') errors.type = 'Invalid benefit type.'
  if (benefit.type === 'PERCENTAGE') {
    if (benefit.value === null || !Number.isFinite(benefit.value) || benefit.value < 0 || benefit.value > 1) {
      errors.value = 'Value must be between 0% and 100%.'
    }
  }
  const iconErr = checkImageUrl(benefit.iconUrl, 'Benefit icon URL', true, ICON_URL_MAX)
  if (iconErr !== undefined) errors.iconUrl = iconErr
  return errors
}

function checkLevelName(name: string, errors: LevelErrors): void {
  const nameLen = name.trim().length
  if (nameLen < LEVEL_NAME_MIN || nameLen > LEVEL_NAME_MAX) {
    errors.internalName = `Internal name must be ${String(LEVEL_NAME_MIN)}–${String(LEVEL_NAME_MAX)} chars.`
  } else if (name.includes('|')) {
    errors.internalName = 'The "|" character is not allowed in level names.'
  }
}

function checkLevelDisplay(level: LoyaltyLevel, levelType: LoyaltySystem['type'], errors: LevelErrors): void {
  if (levelType !== 'numbered' && !level.subLevel) {
    const displayName = level.displayName.trim()
    if (displayName.length < LEVEL_DISPLAY_MIN || displayName.length > LEVEL_DISPLAY_MAX) {
      errors.displayName = `Display name must be ${String(LEVEL_DISPLAY_MIN)}–${String(LEVEL_DISPLAY_MAX)} chars.`
    }
  }
  if (levelType === 'named' && !level.subLevel) {
    const shortName = level.displayNameShort?.trim() ?? ''
    if (shortName.length < LEVEL_DISPLAY_SHORT_MIN || shortName.length > LEVEL_DISPLAY_SHORT_MAX) {
      errors.displayNameShort = `Short name must be ${String(LEVEL_DISPLAY_SHORT_MIN)}–${String(LEVEL_DISPLAY_SHORT_MAX)} chars.`
    }
  }
}

function checkLevelXp(level: LoyaltyLevel, errors: LevelErrors): void {
  if (!(level.xpRequired >= 0)) errors.xpRequired = 'XP required must be ≥ 0.'
  if (errors.xpRequired === undefined && !Number.isInteger(level.xpRequired)) {
    errors.xpRequired = 'XP required must be an integer.'
  }
  const multiplier = level.xpMultiplier
  if (!Number.isFinite(multiplier) || multiplier < XP_MULTIPLIER_MIN || multiplier > XP_MULTIPLIER_MAX) {
    errors.xpMultiplier = `XP multiplier must be ${String(XP_MULTIPLIER_MIN)}–${String(XP_MULTIPLIER_MAX)}.`
  }
}

function checkTimeBoxedLevelExtras(level: LoyaltyLevel, errors: LevelErrors): void {
  if (level.xpAdvancement === null || !(level.xpAdvancement >= XP_ADVANCEMENT_MIN)) {
    errors.xpAdvancement = `XP advancement must be ≥ ${String(XP_ADVANCEMENT_MIN)}.`
  }
  if (errors.xpAdvancement === undefined && !Number.isInteger(level.xpAdvancement)) {
    errors.xpAdvancement = 'XP advancement must be an integer.'
  }
  const days = level.levelRetentionDays
  if (days === null || days < LEVEL_RETENTION_MIN || days > LEVEL_RETENTION_MAX) {
    errors.levelRetentionDays = `Retention days must be ${String(LEVEL_RETENTION_MIN)}–${String(LEVEL_RETENTION_MAX)}.`
  }
  if (errors.levelRetentionDays === undefined && !Number.isInteger(days)) {
    errors.levelRetentionDays = 'Retention days must be an integer.'
  }
}

function checkLevelStringCaps(level: LoyaltyLevel, errors: LevelErrors): void {
  if (level.colorText !== null && level.colorText.trim().length > 0) {
    if (!HEX_COLOR_RE.test(level.colorText.trim())) {
      errors.colorText = 'Color must be a hex value like #FF0000.'
    } else if (level.colorText.trim().length > COLOR_TEXT_MAX) {
      errors.colorText = `Color value must be ≤ ${String(COLOR_TEXT_MAX)} chars.`
    }
  }
  if (level.frontendBuilderId !== null && level.frontendBuilderId.length > FRONTEND_BUILDER_ID_MAX) {
    errors.frontendBuilderId = `Builder ID must be ≤ ${String(FRONTEND_BUILDER_ID_MAX)} chars.`
  }
  if (level.levelUpTitle !== null && level.levelUpTitle.length > LEVEL_UP_TITLE_MAX) {
    errors.levelUpTitle = `Title must be ≤ ${String(LEVEL_UP_TITLE_MAX)} chars.`
  }
}

function checkLevelIcons(level: LoyaltyLevel, levelType: LoyaltySystem['type'], errors: LevelErrors): void {
  const iconRequired = levelType !== 'numbered' && !level.subLevel
  const smErr = checkImageUrl(level.iconUrlSm, 'Small icon URL', iconRequired, ICON_URL_MAX)
  if (smErr !== undefined) errors.iconUrlSm = smErr
  const lgErr = checkImageUrl(level.iconUrlLg, 'Large icon URL', iconRequired, ICON_URL_MAX)
  if (lgErr !== undefined) errors.iconUrlLg = lgErr
  const sec = checkImageUrl(level.secondaryIconUrl, 'Secondary icon URL', false, ICON_URL_MAX)
  if (sec !== undefined) errors.secondaryIconUrl = sec
  const levelUpIcon = checkImageUrl(level.levelUpIconUrl, 'Level-up icon URL', false, LEVEL_UP_URL_MAX)
  if (levelUpIcon !== undefined) errors.levelUpIconUrl = levelUpIcon
}

/** Validate a single level in isolation. */
export function validateLevel(level: LoyaltyLevel, levelType: LoyaltySystem['type'] = 'numbered'): LevelErrors {
  const errors: LevelErrors = {}
  checkLevelName(level.internalName, errors)
  checkLevelDisplay(level, levelType, errors)
  checkLevelXp(level, errors)
  if (levelType === 'time_boxed') checkTimeBoxedLevelExtras(level, errors)
  checkLevelStringCaps(level, errors)
  checkLevelIcons(level, levelType, errors)
  if (level.benefits.length > 0) errors.benefits = level.benefits.map(validateBenefit)
  return errors
}

function checkLevelsList(rows: LevelErrors[], levels: readonly LoyaltyLevel[], levelType: LoyaltySystem['type']): void {
  const names = new Set<string>()
  const xpRequired = new Set<number>()
  for (let index = 0; index < levels.length; index += 1) {
    const level = levels[index]
    const row = rows[index]
    if (level === undefined || row === undefined) continue
    const key = level.internalName.trim()
    if (key.length > 0) {
      if (names.has(key)) row.internalName = 'Internal name must be unique.'
      names.add(key)
    }
    if (levelType !== 'time_boxed' && row.xpRequired === undefined) {
      if (xpRequired.has(level.xpRequired)) {
        row.xpRequired = 'XP required must be unique.'
      }
      xpRequired.add(level.xpRequired)
    }
  }
}

/** Validate the levels array — order, uniqueness, per-row rules. */
export function validateLevels(
  levels: readonly LoyaltyLevel[],
  levelType: LoyaltySystem['type'] = 'numbered',
): SystemErrors['levels'] {
  const rows = levels.map((level) => validateLevel(level, levelType))
  const result: SystemErrors['levels'] = { rows }
  if (levels.length === 0 && levelType !== 'time_boxed') {
    result.list = 'At least one level is required.'
    return result
  }
  checkLevelsList(rows, levels, levelType)
  return result
}
