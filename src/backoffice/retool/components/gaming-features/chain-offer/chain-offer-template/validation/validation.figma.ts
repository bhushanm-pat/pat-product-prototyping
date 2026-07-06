// Figma-theme validation for Chain Offer templates.
// Extracted from validation.ts so the parent file stays under the 500-line
// max-lines budget. Every rule is a direct port of saveCO.js.

import type {
  ChainOfferItem,
  ChainOfferTemplate,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/model/types'
import { isRecord } from '@/backoffice/retool/shared/retool'
import type { ChainOfferTemplateErrors, ValidateContext } from './validation'

const FIGMA_REQUIRED_TOP = ['frameSize', 'timer', 'offers', 'buttons'] as const
const EMPTY_CONFIG: Record<string, unknown> = {}

/** True when the template's map type carries the `figma` feature-key. */
export function detectFigmaMap(t: ChainOfferTemplate, ctx: ValidateContext): boolean {
  if (t.mapType.code.length === 0) return false
  const mt = ctx.mapTypes.find((m) => m.code === t.mapType.code)
  if (mt === undefined) return false
  return (mt.feature_key ?? '') === 'figma'
}

/** True when the template's map type carries the `dynamic_figma` feature-key.
 *  These maps reference a theme by id (`dynamicFigmaThemeId`) and never carry
 *  an inline `figmaTheme` block. */
export function detectDynamicFigmaMap(t: ChainOfferTemplate, ctx: ValidateContext): boolean {
  if (t.mapType.code.length === 0) return false
  const mt = ctx.mapTypes.find((m) => m.code === t.mapType.code)
  if (mt === undefined) return false
  return (mt.feature_key ?? '') === 'dynamic_figma'
}

/** Populate `errors.figmaTheme` when the template uses a Figma map. */
export function assignFigmaErrors(errors: ChainOfferTemplateErrors, t: ChainOfferTemplate, isFigmaMap: boolean): void {
  if (!isFigmaMap) return
  const err = validateFigmaTheme(t)
  if (err !== undefined) errors.figmaTheme = err
}

/** Validate the entire figmaTheme block against prod saveCO.js rules. */
function validateFigmaTheme(t: ChainOfferTemplate): string | undefined {
  const theme = t.figmaTheme
  const missing: string[] = []
  if (theme === null || theme.backgroundImage === null) missing.push('Background Image URL')
  if (theme === null || theme.headerImages.active === null) missing.push('Header Active Image URL')
  if (theme === null || theme.headerImages.success === null) missing.push('Header Success Image URL')
  if (theme === null || theme.headerImages.fail === null) missing.push('Header Fail Image URL')
  if (theme === null || theme.configJson === null || theme.configJson.length === 0) missing.push('Positions JSON')
  if (missing.length > 0) {
    return `Required Figma fields missing: ${missing.join(', ')}`
  }
  if (theme === null || theme.configJson === null || theme.configJson.length === 0) return undefined

  // Mirrors prod saveCO.js:120 — parse the textarea string and fall through
  // to the structural checks. JSON.parse failures must surface as a user
  // error so save is blocked (matches prod's jsonError catch branch).
  let parsed: unknown
  try {
    parsed = JSON.parse(theme.configJson)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    return `Invalid JSON syntax in Positions JSON. Please check your input. Error: ${message}`
  }
  if (parsed === null) {
    return "Invalid JSON syntax in Positions JSON. Please check your input. Error: Cannot read properties of null (reading 'frameSize')"
  }
  return validateFigmaConfigJson(toConfigRecord(parsed), t.items)
}

function toConfigRecord(parsed: unknown): Record<string, unknown> {
  return isRecord(parsed) ? parsed : EMPTY_CONFIG
}

/** Structural check on the parsed Positions JSON object. */
function validateFigmaConfigJson(config: Record<string, unknown>, items: ChainOfferItem[]): string | undefined {
  const missing: string[] = []
  for (const k of FIGMA_REQUIRED_TOP) {
    if (config[k] === undefined || config[k] === null) {
      missing.push(k)
    }
  }
  if (missing.length > 0) {
    return `Positions JSON is missing required fields: ${missing.join(', ')}`
  }
  const offers = config.offers as unknown
  const buttons = config.buttons as unknown
  if (!Array.isArray(offers)) return 'Positions JSON: "offers" must be an array'
  if (!Array.isArray(buttons)) return 'Positions JSON: "buttons" must be an array'

  const itemCount = items.length
  if (offers.length !== itemCount) {
    return `Positions JSON validation failed: "offers" array has ${String(offers.length)} entries but you have ${String(itemCount)} map items. These must match.`
  }
  if (buttons.length !== itemCount) {
    return `Positions JSON validation failed: "buttons" array has ${String(buttons.length)} entries but you have ${String(itemCount)} map items. These must match.`
  }
  const frameErr = validateFrameSize(config.frameSize)
  if (frameErr !== undefined) return frameErr
  const timerErr = validateTimer(config.timer)
  if (timerErr !== undefined) return timerErr
  const offerErr = validateFigmaOffers(offers)
  if (offerErr !== undefined) return offerErr
  const buttonErr = validateFigmaButtons(buttons)
  if (buttonErr !== undefined) return buttonErr
  return validateOfferKeysMatchItems(offers, buttons, items)
}

/** Validate the frameSize block: numeric width and height. */
function validateFrameSize(raw: unknown): string | undefined {
  if (!isRecord(raw))
    return 'Positions JSON: "frameSize" must be an object with numeric "width" and "height" properties'
  if (typeof raw.width !== 'number' || typeof raw.height !== 'number') {
    return 'Positions JSON: "frameSize" must be an object with numeric "width" and "height" properties'
  }
  return undefined
}

/** Validate the timer block: numeric position.x and position.y. */
function validateTimer(raw: unknown): string | undefined {
  if (!isRecord(raw)) return 'Positions JSON: "timer" must be an object'
  const pos = raw.position
  if (!isRecord(pos)) {
    return 'Positions JSON: "timer.position" must be an object with numeric "x" and "y" properties'
  }
  if (typeof pos.x !== 'number' || typeof pos.y !== 'number') {
    return 'Positions JSON: "timer.position" must be an object with numeric "x" and "y" properties'
  }
  return undefined
}

/** Validate every entry in the offers[] array of the Positions JSON. */
function validateFigmaOffers(offers: unknown[]): string | undefined {
  for (const o of offers) {
    if (!isRecord(o)) return INVALID_OFFERS_MESSAGE
    if (typeof o.offerKey !== 'string' || o.offerKey.length === 0) {
      return INVALID_OFFERS_MESSAGE
    }
    const sb = o.stateBounds
    if (!isRecord(sb)) {
      return INVALID_OFFERS_MESSAGE
    }
    const anyValid = (['Locked', 'Unlocked', 'Claimed'] as const).some((s) => {
      const b = sb[s]
      if (!isRecord(b)) return false
      return (
        typeof b.x === 'number' &&
        typeof b.y === 'number' &&
        (typeof b.w === 'number' || typeof b.width === 'number') &&
        (typeof b.h === 'number' || typeof b.height === 'number')
      )
    })
    if (!anyValid) {
      return INVALID_OFFERS_MESSAGE
    }
  }
  return undefined
}

/** Validate every entry in the buttons[] array of the Positions JSON. */
function validateFigmaButtons(buttons: unknown[]): string | undefined {
  for (const b of buttons) {
    if (!isRecord(b)) return INVALID_BUTTONS_MESSAGE
    if (typeof b.offerKey !== 'string' || b.offerKey.length === 0) {
      return INVALID_BUTTONS_MESSAGE
    }
    const pos = b.position
    if (!isRecord(pos)) {
      return INVALID_BUTTONS_MESSAGE
    }
    if (typeof pos.x !== 'number' || typeof pos.y !== 'number') {
      return INVALID_BUTTONS_MESSAGE
    }
  }
  return undefined
}

/** Validate that figma offerKey values match item names exactly. */
function validateOfferKeysMatchItems(
  offers: unknown[],
  buttons: unknown[],
  items: ChainOfferItem[],
): string | undefined {
  const offerKeys = offers
    .map(readOfferKey)
    .filter((key): key is string => key !== null)
    .sort()
  const buttonKeys = buttons
    .map(readOfferKey)
    .filter((key): key is string => key !== null)
    .sort()
  const itemNames = items.map((i) => i.name).sort()
  if (offerKeys.length !== items.length) {
    return `Positions JSON validation failed: "offers" array must have "offerKey" property for each offer. Found ${String(offerKeys.length)} offerKeys but expected ${String(items.length)}.`
  }
  if (buttonKeys.length !== items.length) {
    return `Positions JSON validation failed: "buttons" array must have "offerKey" property for each button. Found ${String(buttonKeys.length)} offerKeys but expected ${String(items.length)}.`
  }
  if (!offerKeys.every((k, i) => k === itemNames[i])) {
    return `Positions JSON validation failed: "offerKey" values in offers array must match map item names exactly. ${keyDiffDetails('offers', itemNames, offerKeys)}. Item names: [${itemNames.join(', ')}]`
  }
  if (!buttonKeys.every((k, i) => k === itemNames[i])) {
    return `Positions JSON validation failed: "offerKey" values in buttons array must match map item names exactly. ${keyDiffDetails('buttons', itemNames, buttonKeys)}. Item names: [${itemNames.join(', ')}]`
  }
  return undefined
}

function readOfferKey(row: unknown): string | null {
  if (!isRecord(row)) return null
  return typeof row.offerKey === 'string' ? row.offerKey : null
}

const INVALID_OFFERS_MESSAGE =
  'Positions JSON: Each item in "offers" array must have "offerKey" and "stateBounds" with at least one state (Locked/Unlocked/Claimed) containing x, y, w/width, h/height properties'

const INVALID_BUTTONS_MESSAGE =
  'Positions JSON: Each item in "buttons" array must have "offerKey" and "position" object with numeric "x" and "y" properties'

/** Format prod Figma offerKey diff text; mirrors retool/remote-admin/apps/admin/GameFeatures/lib/saveCO.js. */
function keyDiffDetails(label: 'offers' | 'buttons', itemNames: readonly string[], keys: readonly string[]): string {
  const missing = itemNames.filter((name) => !keys.includes(name))
  const extra = keys.filter((key) => !itemNames.includes(key))
  const details: string[] = []
  if (missing.length > 0) {
    details.push(`Missing in ${label}: "${missing.join('", "')}"`)
  }
  if (extra.length > 0) {
    details.push(`Unexpected in ${label}: "${extra.join('", "')}"`)
  }
  return details.join('. ')
}
