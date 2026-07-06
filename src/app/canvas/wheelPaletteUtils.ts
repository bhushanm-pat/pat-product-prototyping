/**
 * Wheel Palette Utilities
 *
 * Type guard and utility functions for wheel palette operations.
 * Extracted from Wheel.ts to reduce file size.
 */

import type {
  CanvasLG,
  CanvasRG,
  WheelPalette,
  WheelPaletteColor,
  WheelPaletteGradient,
  WheelPaletteKeys,
} from '@/app/canvas/types'

const FALLBACK_COLOR = '#f00'
const TRANSPARENT_FILL_STYLE = 'transparent'

/** Palette value returned after resolving a wheel palette key path. */
export type WheelPaletteEntry = WheelPaletteColor | WheelPaletteGradient

/** Fill style returned by palette gradient resolution. */
export type WheelRenderedFillStyle = string | CanvasGradient

/** Logger dependency used when palette gradient resolution fails. */
export interface WheelPaletteLogger {
  error: (message: string) => void
}

/** Runtime palette helpers consumed by the wheel drawing pipeline. */
export interface WheelPaletteMethods {
  getPaletteEntry: (keyChain: WheelPaletteKeys) => WheelPaletteEntry
  getColor: (keyChain: WheelPaletteKeys) => string
  addGradientColors: (gradient: CanvasGradient, config: WheelPaletteGradient) => void
  getGradient: (params: CanvasLG | CanvasRG, keyChain: WheelPaletteKeys) => WheelRenderedFillStyle
}

/** Dependencies required to create wheel palette helper methods. */
export interface CreateWheelPaletteMethodsParams {
  palette: WheelPalette
  ctx: CanvasRenderingContext2D
  logger: WheelPaletteLogger
}

interface GetGradientParams {
  params: CanvasLG | CanvasRG
  keyChain: WheelPaletteKeys
  ctx: CanvasRenderingContext2D
  logger: WheelPaletteLogger
  getPaletteEntry: WheelPaletteMethods['getPaletteEntry']
  addGradientColors: WheelPaletteMethods['addGradientColors']
}

/**
 * Checks whether a value can be read as a plain record-like object.
 *
 * @param value - Value to inspect before nested palette key lookup.
 * @returns True when the value is a non-null object.
 */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

/**
 * Checks whether a value has the wheel gradient entry shape.
 *
 * @param value - Value resolved from the wheel palette.
 * @returns True when the value exposes gradient stop entries.
 */
export function isPaletteGradient(value: unknown): value is WheelPaletteGradient {
  if (!isRecord(value)) {
    return false
  }
  return Array.isArray(value.entries)
}

function getInvalidGradientConfigMessage(keyChain: WheelPaletteKeys): string {
  return `The key ${keyChain} is invalid, it doesn't refers to the valid config`
}

function normalizePaletteEntry(paletteEntry: unknown): WheelPaletteEntry {
  if (typeof paletteEntry === 'string' || isPaletteGradient(paletteEntry)) {
    return paletteEntry
  }

  return FALLBACK_COLOR
}

function getWheelPaletteEntry(palette: WheelPalette, keyChain: WheelPaletteKeys): WheelPaletteEntry {
  const paletteKeys = keyChain.split('.')
  let paletteEntry: unknown = palette

  try {
    for (const key of paletteKeys) {
      if (isRecord(paletteEntry) && key in paletteEntry) {
        paletteEntry = paletteEntry[key]
      } else {
        throw new Error(key)
      }
    }
  } catch {
    return FALLBACK_COLOR
  }

  return normalizePaletteEntry(paletteEntry)
}

function getWheelPaletteColor(
  getPaletteEntry: WheelPaletteMethods['getPaletteEntry'],
  keyChain: WheelPaletteKeys,
): string {
  const entry = getPaletteEntry(keyChain)

  if (typeof entry === 'string') {
    return entry
  }

  return FALLBACK_COLOR
}

function createCanvasGradient(ctx: CanvasRenderingContext2D, params: CanvasLG | CanvasRG): CanvasGradient {
  if (params.length === 4) {
    return ctx.createLinearGradient(...params)
  }

  return ctx.createRadialGradient(...params)
}

function addWheelGradientColors(gradient: CanvasGradient, config: WheelPaletteGradient): void {
  config.entries.forEach((entry) => {
    const color = config[entry.c]
    if (color === undefined) return

    if (Array.isArray(entry.d)) {
      entry.d.forEach((pos) => {
        gradient.addColorStop(pos, color)
      })
      return
    }

    gradient.addColorStop(entry.d, color)
  })
}

function getWheelGradient({
  params,
  keyChain,
  ctx,
  logger,
  getPaletteEntry,
  addGradientColors,
}: GetGradientParams): WheelRenderedFillStyle {
  const gradientConfig = getPaletteEntry(keyChain)
  let fillStyle: WheelRenderedFillStyle = typeof gradientConfig === 'string' ? gradientConfig : TRANSPARENT_FILL_STYLE

  try {
    if (typeof gradientConfig === 'string') {
      return gradientConfig
    }

    const gradient = createCanvasGradient(ctx, params)
    addGradientColors(gradient, gradientConfig)
    fillStyle = gradient
  } catch {
    logger.error(getInvalidGradientConfigMessage(keyChain))
  }

  return fillStyle
}

/**
 * Creates palette lookup and gradient helpers for the wheel renderer.
 *
 * @param params - Factory dependencies.
 * @param params.palette - Resolved wheel palette to read from.
 * @param params.ctx - Canvas context used to create linear and radial gradients.
 * @param params.logger - Logger used for invalid gradient creation or application errors.
 * @returns Palette helper methods with the same fallback behavior as the base renderer.
 */
export function createWheelPaletteMethods({
  palette,
  ctx,
  logger,
}: CreateWheelPaletteMethodsParams): WheelPaletteMethods {
  const getPaletteEntry: WheelPaletteMethods['getPaletteEntry'] = (keyChain) => getWheelPaletteEntry(palette, keyChain)
  const getColor: WheelPaletteMethods['getColor'] = (keyChain) => getWheelPaletteColor(getPaletteEntry, keyChain)
  const addGradientColors: WheelPaletteMethods['addGradientColors'] = addWheelGradientColors
  const getGradient: WheelPaletteMethods['getGradient'] = (params, keyChain) =>
    getWheelGradient({ params, keyChain, ctx, logger, getPaletteEntry, addGradientColors })

  return {
    getPaletteEntry,
    getColor,
    addGradientColors,
    getGradient,
  }
}
