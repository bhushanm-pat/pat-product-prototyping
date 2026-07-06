import type { FC } from 'react'
import styles from './ImageUrlSlot.module.css'
import { Input } from '@/backoffice/retool/shared/ui/primitives/Input/Input'
import { UrlImagePreview } from '@/backoffice/retool/shared/ui/composites/UrlImagePreview/UrlImagePreview'
import {
  RetoolFieldTranslationButton,
  type RetoolFieldTranslationConfig,
} from '@/backoffice/retool/integration/translation'

/** Props for the shared <ImageUrlSlot> row. */
export interface ImageUrlSlotProps {
  /** Bold field label — left-aligned on the header row. */
  label: string
  /** Optional hint — muted, right-aligned on the header row. */
  description?: string
  /** When true, renders a danger-tinted asterisk beside the label. Default false. */
  required?: boolean
  /** Current URL. `null` / `undefined` render as empty. */
  value: string | null | undefined
  /** Input placeholder. Defaults to `https://…`. */
  placeholder?: string
  /** Inline error — tints the thumbnail + renders a message under the input. */
  error?: string
  /** URL-change handler. */
  onChange: (next: string) => void
  /**
   * Kebab-case id base. The Input itself gets this verbatim; the thumbnail
   * and preview derive `${testid}-thumb` / `${testid}-preview`; the error
   * message gets `${testid}-error`.
   */
  'data-testid': string
  /** Thumbnail pixel size. Defaults to 64 (propagated to UrlImagePreview). */
  thumbSizePx?: number
  /** Optional local mock translation hook for localized image URL columns. */
  translation?: RetoolFieldTranslationConfig
}

/**
 * ImageUrlSlot — one row in an image-URL editing grid. Composes a
 * thumbnail preview on the left against a two-row content block on the
 * right (label + description header, then the URL input). Mirrors the
 * canonical admin-editor "icon slot" layout used across reward themes,
 * questline banners, chain-offer artwork, and similar.
 *
 * Pair with `<ImageUrlGrid>` for the multi-slot layout.
 */
export const ImageUrlSlot: FC<ImageUrlSlotProps> = ({
  label,
  description,
  required = false,
  value,
  placeholder,
  error,
  onChange,
  'data-testid': testid,
  thumbSizePx,
  translation,
}) => {
  const urlValue = value ?? ''
  const hasError = typeof error === 'string' && error.length > 0
  const hasHeaderMeta = (description !== undefined && description.length > 0) || translation !== undefined
  return (
    <div className={styles.slot} data-testid={`${testid}-slot`}>
      <UrlImagePreview value={urlValue} error={error} testidSlug={testid} sizePx={thumbSizePx} />
      <div className={styles.content}>
        <div className={styles.headerRow}>
          <span className={styles.label} data-testid={`${testid}-label`}>
            {label}
            {required && (
              <span className={styles.required} aria-hidden='true' data-testid={`${testid}-required`}>
                *
              </span>
            )}
          </span>
          {hasHeaderMeta && (
            <span className={styles.headerMeta}>
              {description !== undefined && description.length > 0 && (
                <span className={styles.description} data-testid={`${testid}-description`}>
                  {description}
                </span>
              )}
              {translation !== undefined && <RetoolFieldTranslationButton {...translation} fallbackLabel={label} />}
            </span>
          )}
        </div>
        <Input
          data-testid={testid}
          value={urlValue}
          placeholder={placeholder ?? 'https://…'}
          error={error}
          onChange={(e) => onChange(e.target.value)}
        />
        {hasError && (
          <span className={styles.error} data-testid={`${testid}-error`}>
            {error}
          </span>
        )}
      </div>
    </div>
  )
}
