import { use } from 'react'
import { Info, X } from 'lucide-react'
import { BrandContext } from '@/app/brands/_context'
import { DEFAULT_BRAND_ID } from '@/app/brands/_registry'
import { resolveMegaBonanzaDialogIcon } from '@/app/utils/dialog-assets/megabonanzaDialogAssets'

export interface BrandDialogIconProps {
  /** Popup icon role. */
  type: 'close' | 'info'
  /** Rendered icon size in CSS pixels. */
  size?: number
  /** Stroke width for the fallback Lucide close icon. */
  strokeWidth?: number
  /** Optional class name applied to the rendered icon. */
  className?: string
  /** Optional color for the fallback Lucide close icon. */
  color?: string
}

/**
 * Renders brand-specific popup chrome icons while preserving shared fallbacks.
 */
export function BrandDialogIcon({
  type,
  size = type === 'info' ? 24 : 18,
  strokeWidth = 2.75,
  className,
  color,
}: BrandDialogIconProps) {
  const brand = use(BrandContext)
  const brandId = brand?.id ?? DEFAULT_BRAND_ID
  const assetUrl = resolveMegaBonanzaDialogIcon(brandId, type)

  if (assetUrl) {
    return <img src={assetUrl} alt='' aria-hidden='true' className={className} width={size} height={size} />
  }

  if (type === 'info') {
    return (
      <Info
        size={size}
        strokeWidth={strokeWidth}
        color={color}
        aria-hidden='true'
        focusable='false'
        className={className}
      />
    )
  }

  return (
    <X size={size} strokeWidth={strokeWidth} color={color} aria-hidden='true' focusable='false' className={className} />
  )
}
