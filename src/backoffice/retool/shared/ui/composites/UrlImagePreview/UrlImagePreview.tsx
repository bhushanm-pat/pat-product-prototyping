import { useMemo, useState, type CSSProperties, type FC } from 'react'
import styles from './UrlImagePreview.module.css'

const PREVIEWABLE_IMAGE_URL_RX = /^(https?:\/\/|\/(?!\/)|data:image\/|blob:)/i

/** Lifecycle of the thumbnail image — empty/loading/loaded/error. */
type ThumbStatus = 'empty' | 'loading' | 'loaded' | 'error'

/** Props for the shared <UrlImagePreview> thumbnail primitive. */
export interface UrlImagePreviewProps {
  /** Current URL value. Empty / non-previewable strings render the empty placeholder. */
  value: string
  /** Inline error — when present, tints the thumbnail border + background red. */
  error?: string | null
  /**
   * Kebab-case id base. The outer thumbnail span gets `${testidSlug}-thumb`;
   * the inner `<img>` element (when rendering) gets `${testidSlug}-preview`.
   */
  testidSlug: string
  /** Pixel size of the square thumbnail. Defaults to 64. */
  sizePx?: number
}

/**
 * UrlImagePreview — the square thumbnail used to preview an image URL.
 * Tracks four states (`empty | loading | loaded | error`) and exposes the
 * current state via `data-thumb-status` so tests and CSS can key off it.
 *
 * Composes inside both `UrlImageField` (thumb + inline input) and
 * `ImageUrlSlot` (thumb + titled input row). Supports absolute, root-relative,
 * data, and blob image URLs.
 */
export const UrlImagePreview: FC<UrlImagePreviewProps> = ({ value, error, testidSlug, sizePx }) => {
  // Per-URL load state: keyed by the current value so switching URLs
  // reliably resets to "loading" without calling setState inside useEffect.
  const baseStatus = useMemo<ThumbStatus>(() => initialStatus(value), [value])
  const [runtimeByUrl, setRuntimeByUrl] = useState<Map<string, ThumbStatus>>(() => new Map())
  const runtime = runtimeByUrl.get(value)
  const status: ThumbStatus = runtime ?? baseStatus
  const recordStatus = (s: ThumbStatus): void =>
    setRuntimeByUrl((prev) => {
      const next = new Map(prev)
      next.set(value, s)
      return next
    })

  const showPreview = status === 'loaded' || status === 'loading'
  const showError = status === 'error' || (error !== null && error !== undefined && error.length > 0)

  const wrapperStyle: CSSProperties | undefined =
    sizePx !== undefined && sizePx > 0
      ? ({
          ['--url-image-thumb-size' as string]: `${String(sizePx)}px`,
        } as CSSProperties)
      : undefined

  return (
    <span
      className={buildThumbClass(status, showError)}
      data-testid={`${testidSlug}-thumb`}
      data-thumb-status={status}
      style={wrapperStyle}
    >
      {showPreview ? (
        <img
          src={value}
          alt=''
          loading='lazy'
          draggable={false}
          className={styles.thumbImage}
          data-testid={`${testidSlug}-preview`}
          onLoad={() => recordStatus('loaded')}
          onError={() => recordStatus('error')}
        />
      ) : (
        <span className={styles.thumbPlaceholder} aria-hidden='true'>
          {status === 'error' ? <span className={styles.thumbBang}>!</span> : 'IMG'}
        </span>
      )}
    </span>
  )
}

/** Picks the initial status for a value: empty, or loading for a previewable image URL. */
function initialStatus(v: string): ThumbStatus {
  if (v.length === 0) return 'empty'
  if (!PREVIEWABLE_IMAGE_URL_RX.test(v)) return 'empty'
  return 'loading'
}

/** Joins the thumbnail CSS-module classes for the current status/error. */
function buildThumbClass(status: ThumbStatus, showError: boolean): string {
  const parts: string[] = [styles.thumb]
  if (status === 'loaded') parts.push(styles.thumbLoaded)
  if (showError || status === 'error') parts.push(styles.thumbError)
  return parts.join(' ')
}
