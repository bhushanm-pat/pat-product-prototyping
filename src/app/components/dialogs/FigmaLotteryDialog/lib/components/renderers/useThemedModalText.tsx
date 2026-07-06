import React, { useCallback, useMemo } from 'react'
import type { ModalMeta } from '@/app/components/dialogs/FigmaLotteryDialog/lib/types'
import { sx } from '@/shared/utils/sx'
import { ThemedText } from './ThemedModal'
import { modalScale } from './themedModalLayout'

/**
 * Hook to get text rendering functions for themed modal content.
 * Scale is calculated internally based on modal width constraints.
 */
export function useThemedModalText(modalMeta: ModalMeta) {
  const scale = useMemo(() => modalScale(modalMeta.w), [modalMeta.w])

  const renderTitle = useCallback(
    (text: React.ReactNode, className?: string) => {
      if (!modalMeta.title) return null
      return (
        <ThemedText style={modalMeta.title} scale={scale} className={className}>
          {text}
        </ThemedText>
      )
    },
    [modalMeta.title, scale],
  )

  const renderText = useCallback(
    (text: React.ReactNode, className?: string) => {
      if (!modalMeta.text) return null
      return (
        <ThemedText style={modalMeta.text} scale={scale} className={className}>
          {text}
        </ThemedText>
      )
    },
    [modalMeta.text, scale],
  )

  const renderLink = useCallback(
    (text: React.ReactNode, onClick?: () => void, className?: string) => {
      if (!modalMeta.link) return null
      return (
        <div
          data-testid='lottery-modal-link'
          onClick={onClick}
          style={sx({ cursor: onClick ? 'pointer' : 'default' })}
          role={onClick ? 'button' : undefined}
          tabIndex={onClick ? 0 : undefined}
        >
          <ThemedText style={modalMeta.link} scale={scale} className={className}>
            {text}
          </ThemedText>
        </div>
      )
    },
    [modalMeta.link, scale],
  )

  return { renderTitle, renderText, renderLink, scale }
}
