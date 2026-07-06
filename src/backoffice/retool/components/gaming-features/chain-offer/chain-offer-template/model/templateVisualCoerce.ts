import { asStringArray as readStringArray } from '@/backoffice/retool/shared/list'
import {
  asRecord,
  isRecord,
  readNullableNumber,
  readNullableString,
  readString,
} from '@/backoffice/retool/shared/retool'
import type {
  ChainOfferTemplate,
  DynamicFigmaThemeEmbed,
  FigmaTheme,
  MapThemeRef,
  MapTypeParams,
  Placement,
} from './types'
import { asInt } from './coercePrimitives'

/** Coerce a raw dynamicFigmaTheme blob into the typed embed or null. */
export function coerceDynamicFigmaTheme(raw: unknown): DynamicFigmaThemeEmbed | null {
  if (raw === null || raw === undefined || typeof raw !== 'object') return null
  const record = asRecord(raw)
  const headerRaw = asRecord(record.headerImages)
  return {
    configJson: readString(record.configJson),
    backgroundImage: readString(record.backgroundImage),
    headerImages: {
      active: readNullableString(headerRaw.active),
      success: readNullableString(headerRaw.success),
      fail: readNullableString(headerRaw.fail),
    },
  }
}

/** Coerce a raw mapTheme blob into a typed MapThemeRef or null. */
export function coerceMapTheme(raw: unknown): MapThemeRef | null {
  if (raw === null || raw === undefined || typeof raw !== 'object') return null
  const record = asRecord(raw)
  const code = readNullableString(record.code)
  if (code === null) return null
  return { code }
}

/** Coerce a raw placement row into a typed Placement record. */
export function coercePlacement(raw: unknown): Placement {
  const placement = asRecord(raw)
  return {
    placementTypeId: asInt(placement.placementTypeId, 0),
    placementTypeThemeId: readNullableNumber(placement.placementTypeThemeId),
  }
}

/** Coerce the mapType blob into the canonical { code, params } shape. */
export function coerceMapType(raw: unknown): ChainOfferTemplate['mapType'] {
  const mapType = asRecord(raw)
  const code = readString(mapType.code)
  const params = coerceMapTypeParams(mapType.params)
  return { code, params }
}

/** Coerce raw map-type params (header text + backgrounds list). */
export function coerceMapTypeParams(raw: unknown): MapTypeParams | null {
  if (raw === null || raw === undefined || typeof raw !== 'object') return null
  const params = asRecord(raw)
  const out: MapTypeParams = {}
  const header = asRecord(params.mapListHeader)
  if (typeof header.stringValue === 'string') {
    out.mapListHeader = { stringValue: header.stringValue }
  }
  const background = asRecord(params.mapListItemBackgrounds)
  if (Array.isArray(background.listValue)) {
    out.mapListItemBackgrounds = {
      listValue: [...readStringArray(background.listValue)],
    }
  }
  return out
}

/** Coerce a raw figmaTheme blob into a typed FigmaTheme or null. */
export function coerceFigmaTheme(raw: unknown): FigmaTheme | null {
  if (raw === null || raw === undefined || typeof raw !== 'object') return null
  const record = asRecord(raw)
  const headerRaw = asRecord(record.headerImages)
  return {
    configJson: coerceFigmaConfigJson(record.configJson),
    backgroundImage: readNullableString(record.backgroundImage),
    headerImages: {
      active: readNullableString(headerRaw.active),
      success: readNullableString(headerRaw.success),
      fail: readNullableString(headerRaw.fail),
    },
  }
}

/** Coerce a Figma configJson value (string or object) into a string or null. */
export function coerceFigmaConfigJson(raw: unknown): string | null {
  if (raw === null || raw === undefined) return null
  if (typeof raw === 'string') return readNullableString(raw)
  if (!isRecord(raw)) return null
  return JSON.stringify(raw, null, 2)
}
