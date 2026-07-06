export interface DialogSize {
  width: number
  height: number
}

export interface ScaledDialogSize {
  scale: number
  scaledWidth: number
  scaledHeight: number
}

/** Calculates width-fit scale and rendered dimensions for dialog artwork. */
export function calculateWidthFitScale(originalSize: DialogSize, targetSize: DialogSize): ScaledDialogSize {
  const scale = targetSize.width / originalSize.width

  return {
    scale,
    scaledWidth: originalSize.width * scale,
    scaledHeight: originalSize.height * scale,
  }
}
