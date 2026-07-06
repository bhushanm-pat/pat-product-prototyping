import { m } from 'motion/react'
import { useBrand } from '@/app/brands'
import { sx } from '@/shared/utils/sx'
import type { ExtractedLotteryAssets, IconMeta, IconPosition, ModalMeta } from '../types'
import { getIconButtonBounds } from './lotteryViewerModel'
import { ThemedModal, useThemedModalText } from './renderers'

interface LotteryIconButtonProps {
  ariaLabel: string
  iconUrl: string | undefined
  imageAlt: string
  meta: IconMeta | undefined
  onClick: () => void
  position: IconPosition | undefined
  scale: number
  'data-testid': string
}

/** Renders a scaled themed lottery icon button when position, meta, and asset are available. */
export function LotteryIconButton({
  ariaLabel,
  iconUrl,
  imageAlt,
  meta,
  onClick,
  position,
  scale,
  'data-testid': testId,
}: LotteryIconButtonProps) {
  if (!position || !meta || !iconUrl) return null

  const bounds = getIconButtonBounds(position, meta, scale)
  if (!bounds) return null

  return (
    <m.button
      data-testid={testId}
      type='button'
      onClick={onClick}
      aria-label={ariaLabel}
      style={sx({
        position: 'absolute',
        left: bounds.left,
        top: bounds.top,
        width: bounds.width,
        height: bounds.height,
        background: 'none',
        border: 'none',
        padding: 0,
        cursor: 'pointer',
        zIndex: 100,
      })}
    >
      <img
        src={iconUrl}
        alt={imageAlt}
        style={sx({ width: '100%', height: '100%', objectFit: 'contain' })}
        draggable={false}
      />
    </m.button>
  )
}

interface ThemedHelpModalContentProps {
  modalMeta: ModalMeta
  onClose: () => void
}

function ThemedHelpModalContent({ modalMeta, onClose }: ThemedHelpModalContentProps) {
  const brand = useBrand()
  const { renderTitle, renderText, renderLink, scale } = useThemedModalText(modalMeta)

  return (
    <div style={sx({ textAlign: 'center' })}>
      {renderTitle('How to Play', 'margin-bottom: 16px')}
      <div style={sx({ marginBottom: scale * 20 })}>
        {renderText(
          `Collect tickets by playing games on ${brand.label}. The more you play, the more tickets you earn! When the countdown reaches zero, a draw is held and lucky winners are selected. Golden tickets give you extra chances to win amazing prizes including SC, GC, and Free Spins!`,
        )}
      </div>
      {renderLink('Got it!', onClose)}
    </div>
  )
}

function FallbackHelpModal({ onClose }: { onClose: () => void }) {
  const brand = useBrand()

  return (
    <div
      data-testid='lottery-viewer-is-help-modal-open-2'
      style={sx({
        position: 'fixed',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'var(--color-surface-overlay)',
        zIndex: 200,
      })}
      onClick={onClose}
      role='dialog'
      aria-modal='true'
      aria-labelledby='help-modal-title'
    >
      <div
        data-testid='lottery-viewer-stop-propagation'
        style={sx({
          backgroundColor: 'var(--color-surface-base)',
          borderRadius: '16px',
          padding: '24px',
          maxWidth: '90%',
          width: '320px',
          boxShadow: 'var(--shadow-card)',
          border: '1px solid var(--color-border-subtle)',
        })}
        onClick={(event) => {
          event.stopPropagation()
        }}
      >
        <h2
          id='help-modal-title'
          style={sx({
            color: 'var(--color-gold)',
            fontSize: '20px',
            fontWeight: 700,
            marginBottom: '16px',
            textAlign: 'center',
          })}
        >
          How to Play
        </h2>
        <p
          style={sx({
            color: 'var(--color-text-on-dark)',
            fontSize: '14px',
            lineHeight: 1.6,
            marginBottom: '20px',
          })}
        >
          Collect tickets by playing games on {brand.label}. The more you play, the more tickets you earn! When the
          countdown reaches zero, a draw is held and lucky winners are selected. Golden tickets give you extra chances
          to win amazing prizes including SC, GC, and Free Spins!
        </p>
        <m.button
          data-testid='lottery-viewer-is-help-modal-open-3'
          type='button'
          onClick={onClose}
          style={sx({
            width: '100%',
            padding: '12px',
            backgroundColor: 'var(--color-cyan-400)',
            color: 'var(--color-base-0)',
            border: 'none',
            borderRadius: '8px',
            fontSize: '16px',
            fontWeight: 700,
            cursor: 'pointer',
          })}
        >
          Got it!
        </m.button>
      </div>
    </div>
  )
}

interface LotteryHelpModalProps {
  assets: ExtractedLotteryAssets
  modalMeta: ModalMeta | undefined
  onClose: () => void
}

/** Renders the themed lottery help modal with fallback chrome when theme modal assets are missing. */
export function LotteryHelpModal({ assets, modalMeta, onClose }: LotteryHelpModalProps) {
  if (!modalMeta || !assets.modalAssets) {
    return <FallbackHelpModal onClose={onClose} />
  }

  return (
    <ThemedModal modalMeta={modalMeta} assets={assets.modalAssets} onClose={onClose} zIndex={200}>
      <ThemedHelpModalContent modalMeta={modalMeta} onClose={onClose} />
    </ThemedModal>
  )
}
