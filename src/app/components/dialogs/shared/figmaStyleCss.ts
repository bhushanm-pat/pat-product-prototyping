interface FigmaCssGradientStop {
  color: string
  position: number
}

interface FigmaCssGradient {
  rotation: number
  stops: readonly FigmaCssGradientStop[]
}

interface FigmaCssFill {
  type: 'solid' | 'gradient'
  color?: string
  gradient?: FigmaCssGradient
}

interface FigmaCssDropShadow {
  x: number
  y: number
  blur: number
  spread?: number
  color: string
}

/**
 * Converts a structural Figma fill into a CSS color or gradient value.
 *
 * @param fill - Figma fill shape with solid color or gradient stops.
 * @returns CSS color/gradient text, or null when the fill has no renderable value.
 */
export function fillToCSS(fill: FigmaCssFill | undefined): string | null {
  if (!fill) return null

  if (fill.type === 'solid' && fill.color) {
    return fill.color
  }

  if (fill.type === 'gradient' && fill.gradient) {
    const { rotation, stops } = fill.gradient
    const cssStops = stops.map((stop) => `${stop.color} ${String(stop.position * 100)}%`).join(', ')
    return `linear-gradient(${String(rotation)}deg, ${cssStops})`
  }

  return null
}

/**
 * Converts structural Figma drop shadows into a CSS box-shadow value.
 *
 * @param shadows - Figma shadow shapes; omitted spread values default to 0.
 * @returns CSS box-shadow text, or null when no shadows are provided.
 */
export function dropShadowsToCSS(shadows: readonly FigmaCssDropShadow[] | undefined): string | null {
  if (!shadows || shadows.length === 0) return null

  return shadows
    .map((shadow) => {
      const spread = shadow.spread ?? 0
      return `${String(shadow.x)}px ${String(shadow.y)}px ${String(shadow.blur)}px ${String(spread)}px ${shadow.color}`
    })
    .join(', ')
}
