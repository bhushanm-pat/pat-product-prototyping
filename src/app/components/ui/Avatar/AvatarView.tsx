import { cn } from '@/app/utils/cn'
import { type CSSProperties, type HTMLAttributes, type ReactNode, useEffect, useState } from 'react'

export type AvatarAlign = 'start' | 'center' | 'end'

export interface AvatarViewProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Avatar image source */
  src: string
  /** Accessible alt text */
  alt: string
  /** Square avatar size in px */
  size?: number
  /** Horizontal alignment of the avatar block */
  align?: AvatarAlign
  /** Optional ring color around avatar */
  ringColor?: string
  /** Optional fallback source if main image fails */
  fallbackSrc?: string
  /** Optional floating badge rendered on avatar edge */
  badge?: ReactNode
  /** Optional style override for avatar image */
  imageStyle?: CSSProperties
}

interface AvatarFrameVars extends CSSProperties {
  '--pf-avatar-size'?: string
  '--pf-avatar-ring-color'?: string
}

/**
 * Display-only avatar primitive used by editable and read-only profile contexts.
 */
export const AvatarView = ({
  ref,
  src,
  alt,
  size = 112,
  align = 'center',
  ringColor = 'var(--color-border-focus)',
  fallbackSrc = '/assets/images/creators/profile-avatar.webp',
  badge,
  className,
  style,
  imageStyle,
  ...props
}: AvatarViewProps & { ref?: React.RefObject<HTMLDivElement | null> }) => {
  const [resolvedSrc, setResolvedSrc] = useState(src)
  useEffect(() => {
    setResolvedSrc(src)
  }, [src])

  const frameVars: AvatarFrameVars = {
    '--pf-avatar-size': `${String(size)}px`,
    '--pf-avatar-ring-color': ringColor,
  }

  return (
    <div ref={ref} className={cn('pf-avatar-view', `pf-avatar-view--${align}`, className)} style={style} {...props}>
      <div className='pf-avatar-view__frame' style={frameVars}>
        <img
          src={resolvedSrc}
          alt={alt}
          loading='eager'
          onError={(event) => {
            if (event.currentTarget.src !== fallbackSrc) {
              setResolvedSrc(fallbackSrc)
            }
          }}
          className='pf-avatar-view__image'
          style={imageStyle}
        />

        {Boolean(badge) && <div className='pf-avatar-view__badge'>{badge}</div>}
      </div>
    </div>
  )
}

AvatarView.displayName = 'AvatarView'

export default AvatarView
