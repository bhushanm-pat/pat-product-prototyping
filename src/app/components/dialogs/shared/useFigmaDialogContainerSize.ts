import { useCallback, useEffect, useRef, useState } from 'react'

export interface FigmaDialogContainerSize {
  width: number
  height: number
}

export interface UseFigmaDialogContainerSizeResult<TElement extends Element = HTMLDivElement> {
  ref: (element: TElement | null) => void
  size: FigmaDialogContainerSize | null
}

/**
 * Measures a Figma dialog container while its modal is open.
 *
 * @param isOpen - Whether the dialog content is currently mounted/open.
 * @returns Callback ref plus latest measured container size.
 */
export function useFigmaDialogContainerSize<TElement extends Element = HTMLDivElement>(
  isOpen: boolean,
): UseFigmaDialogContainerSizeResult<TElement> {
  const [size, setSize] = useState<FigmaDialogContainerSize | null>(null)
  const observerRef = useRef<ResizeObserver | null>(null)

  const updateSize = useCallback((nextSize: FigmaDialogContainerSize) => {
    setSize((currentSize) => {
      if (currentSize?.width === nextSize.width && currentSize.height === nextSize.height) {
        return currentSize
      }

      return nextSize
    })
  }, [])

  const disconnectObserver = useCallback(() => {
    observerRef.current?.disconnect()
    observerRef.current = null
  }, [])

  const ref = useCallback(
    (element: TElement | null) => {
      disconnectObserver()

      if (!element || !isOpen) return

      if (typeof ResizeObserver !== 'undefined') {
        const observer = new ResizeObserver((entries) => {
          const entry = entries[0]
          if (!entry) return

          updateSize({
            width: entry.contentRect.width,
            height: entry.contentRect.height,
          })
        })

        observer.observe(element)
        observerRef.current = observer
      }

      const rect = element.getBoundingClientRect()
      updateSize({ width: rect.width, height: rect.height })
    },
    [disconnectObserver, isOpen, updateSize],
  )

  useEffect(() => {
    if (!isOpen) {
      disconnectObserver()
    }
  }, [disconnectObserver, isOpen])

  useEffect(() => disconnectObserver, [disconnectObserver])

  return { ref, size }
}
