const MIN_MODAL_WIDTH = 320
const MAX_MODAL_WIDTH = 414

/** Clamp a themed modal's source width to the supported phone-dialog range. */
export function clampModalWidth(originalWidth: number): number {
  return Math.max(MIN_MODAL_WIDTH, Math.min(MAX_MODAL_WIDTH, originalWidth))
}

/** Return the scale factor from source modal width to rendered modal width. */
export function modalScale(originalWidth: number): number {
  return clampModalWidth(originalWidth) / originalWidth
}
