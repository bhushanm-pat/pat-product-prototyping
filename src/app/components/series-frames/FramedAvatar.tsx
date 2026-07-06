import type { SeriesFrameId } from '@/app/data/prototypes/seriesFrames'
import { sx } from '@/shared/utils/sx'

interface FramedAvatarProps {
  /** Avatar image source. */
  src: string
  /** Frame to render (null = plain avatar). */
  frameId: SeriesFrameId | null
  /** Outer size in px. */
  size?: number
  alt?: string
}

/**
 * Renders an avatar inside its earned Series Frame ring. Pure display —
 * tier styling is token CSS (`series-frame--{id}`), no images required.
 */
export function FramedAvatar({ src, frameId, size = 36, alt = '' }: FramedAvatarProps) {
  const frameClass = frameId === null ? '' : ` series-frame--${frameId}`
  return (
    <span
      className={`series-frame${frameClass}`}
      style={sx({ blockSize: `${String(size)}px`, inlineSize: `${String(size)}px` })}
      data-testid='series-framed-avatar'
      data-frame={frameId ?? 'none'}
    >
      <img src={src} alt={alt} draggable={false} />
    </span>
  )
}
