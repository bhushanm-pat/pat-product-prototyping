import { useCallback, useEffect, useRef, useState } from 'react'

type FigmaZipAssetMessage = string | ((sourceUrl: string) => string)
type FigmaZipMutableRef<TValue> = {
  current: TValue
}

export interface UseFigmaZipAssetsOptions<TAssets> {
  isOpen: boolean
  sourceUrl: string
  fileName: string
  extract: (file: File) => Promise<TAssets>
  revoke: (assets: TAssets) => void
  fetchErrorMessage: FigmaZipAssetMessage
  unknownErrorMessage: string
  onError?: (error: unknown) => void
}

export interface UseFigmaZipAssetsResult<TAssets> {
  assets: TAssets | null
  isLoading: boolean
  error: string | null
  retry: () => void
  reset: () => void
}

interface FigmaZipAssetStorage<TAssets> {
  assets: TAssets | null
  assetsRef: FigmaZipMutableRef<TAssets | null>
  abortControllerRef: FigmaZipMutableRef<AbortController | null>
  loadedSourceUrlRef: FigmaZipMutableRef<string | null>
  loadRequestIdRef: FigmaZipMutableRef<number>
  clearStoredAssets: () => void
  revokeAssets: (assets: TAssets) => void
  storeAssets: (assets: TAssets, sourceUrl: string) => void
}

interface FigmaZipAssetLoadEffectOptions<TAssets> extends Omit<
  LoadFigmaZipAssetsOptions<TAssets>,
  'signal' | 'isCurrentRequest'
> {
  isOpen: boolean
  retryToken: number
  assetsRef: FigmaZipMutableRef<TAssets | null>
  abortControllerRef: FigmaZipMutableRef<AbortController | null>
  loadedSourceUrlRef: FigmaZipMutableRef<string | null>
  loadRequestIdRef: FigmaZipMutableRef<number>
  clearStoredAssets: () => void
}

interface FigmaZipAssetUnmountCleanupOptions<TAssets> {
  assetsRef: FigmaZipMutableRef<TAssets | null>
  abortControllerRef: FigmaZipMutableRef<AbortController | null>
  loadedSourceUrlRef: FigmaZipMutableRef<string | null>
  loadRequestIdRef: FigmaZipMutableRef<number>
  revokeAssets: (assets: TAssets) => void
}

interface LoadFigmaZipAssetsOptions<TAssets> {
  sourceUrl: string
  fileName: string
  signal: AbortSignal
  extract: (file: File) => Promise<TAssets>
  fetchErrorMessage: FigmaZipAssetMessage
  unknownErrorMessage: string
  isCurrentRequest: () => boolean
  revokeAssets: (assets: TAssets) => void
  storeAssets: (assets: TAssets, sourceUrl: string) => void
  setIsLoading: (isLoading: boolean) => void
  setError: (error: string | null) => void
  onError?: (error: unknown) => void
}

/**
 * Loads and owns extracted assets for a ZIP-backed Figma dialog.
 *
 * @param options - ZIP URL, extractor, revoker, and lifecycle settings.
 * @returns Current assets, load state, error text, retry, and reset actions.
 */
export function useFigmaZipAssets<TAssets>({
  isOpen,
  sourceUrl,
  fileName,
  extract,
  revoke,
  fetchErrorMessage,
  unknownErrorMessage,
  onError,
}: UseFigmaZipAssetsOptions<TAssets>): UseFigmaZipAssetsResult<TAssets> {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [retryToken, setRetryToken] = useState(0)
  const {
    assets,
    assetsRef,
    abortControllerRef,
    loadedSourceUrlRef,
    loadRequestIdRef,
    clearStoredAssets,
    revokeAssets,
    storeAssets,
  } = useFigmaZipAssetStorage(revoke)

  const reset = useCallback(() => {
    loadRequestIdRef.current += 1
    abortControllerRef.current?.abort()
    abortControllerRef.current = null
    clearStoredAssets()
    setError(null)
    setIsLoading(false)
  }, [abortControllerRef, clearStoredAssets, loadRequestIdRef])

  const retry = useCallback(() => {
    reset()
    setRetryToken((currentToken) => currentToken + 1)
  }, [reset])

  useFigmaZipAssetLoadEffect({
    isOpen,
    retryToken,
    sourceUrl,
    fileName,
    extract,
    fetchErrorMessage,
    unknownErrorMessage,
    assetsRef,
    abortControllerRef,
    loadedSourceUrlRef,
    loadRequestIdRef,
    clearStoredAssets,
    revokeAssets,
    storeAssets,
    setIsLoading,
    setError,
    onError,
  })

  useFigmaZipAssetUnmountCleanup({
    assetsRef,
    abortControllerRef,
    loadedSourceUrlRef,
    loadRequestIdRef,
    revokeAssets,
  })

  return { assets, isLoading, error, retry, reset }
}

function useFigmaZipAssetLoadEffect<TAssets>({
  isOpen,
  retryToken,
  sourceUrl,
  fileName,
  extract,
  fetchErrorMessage,
  unknownErrorMessage,
  assetsRef,
  abortControllerRef,
  loadedSourceUrlRef,
  loadRequestIdRef,
  clearStoredAssets,
  revokeAssets,
  storeAssets,
  setIsLoading,
  setError,
  onError,
}: FigmaZipAssetLoadEffectOptions<TAssets>): void {
  useEffect(() => {
    if (!isOpen) return
    if (assetsRef.current !== null && loadedSourceUrlRef.current === sourceUrl) return

    const requestId = loadRequestIdRef.current + 1
    loadRequestIdRef.current = requestId
    abortControllerRef.current?.abort()

    const abortController = new AbortController()
    abortControllerRef.current = abortController
    let isActive = true

    if (assetsRef.current !== null) {
      clearStoredAssets()
    }

    const isCurrentRequest = () => isActive && !abortController.signal.aborted && requestId === loadRequestIdRef.current

    void loadFigmaZipAssets({
      sourceUrl,
      fileName,
      signal: abortController.signal,
      extract,
      fetchErrorMessage,
      unknownErrorMessage,
      isCurrentRequest,
      revokeAssets,
      storeAssets,
      setIsLoading,
      setError,
      onError,
    })

    return () => {
      isActive = false
      abortController.abort()
      if (abortControllerRef.current === abortController) {
        abortControllerRef.current = null
      }
    }
  }, [
    abortControllerRef,
    assetsRef,
    clearStoredAssets,
    extract,
    fetchErrorMessage,
    fileName,
    isOpen,
    loadRequestIdRef,
    loadedSourceUrlRef,
    onError,
    retryToken,
    revokeAssets,
    sourceUrl,
    storeAssets,
    unknownErrorMessage,
    setIsLoading,
    setError,
  ])
}

function useFigmaZipAssetUnmountCleanup<TAssets>({
  assetsRef,
  abortControllerRef,
  loadedSourceUrlRef,
  loadRequestIdRef,
  revokeAssets,
}: FigmaZipAssetUnmountCleanupOptions<TAssets>): void {
  useEffect(() => {
    return () => {
      loadRequestIdRef.current += 1
      abortControllerRef.current?.abort()
      abortControllerRef.current = null

      const currentAssets = assetsRef.current
      if (currentAssets !== null) {
        revokeAssets(currentAssets)
        assetsRef.current = null
        loadedSourceUrlRef.current = null
      }
    }
  }, [abortControllerRef, assetsRef, loadRequestIdRef, loadedSourceUrlRef, revokeAssets])
}

function useFigmaZipAssetStorage<TAssets>(revoke: (assets: TAssets) => void): FigmaZipAssetStorage<TAssets> {
  const [assets, setAssets] = useState<TAssets | null>(null)
  const assetsRef = useRef<TAssets | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)
  const loadedSourceUrlRef = useRef<string | null>(null)
  const loadRequestIdRef = useRef(0)
  const revokeRef = useRef(revoke)

  useEffect(() => {
    revokeRef.current = revoke
  }, [revoke])

  const revokeAssets = useCallback((assetsToRevoke: TAssets) => {
    revokeRef.current(assetsToRevoke)
  }, [])

  const clearStoredAssets = useCallback(() => {
    const currentAssets = assetsRef.current
    if (currentAssets !== null) {
      revokeAssets(currentAssets)
    }

    assetsRef.current = null
    loadedSourceUrlRef.current = null
    setAssets(null)
  }, [revokeAssets])

  const storeAssets = useCallback((assetsToStore: TAssets, sourceUrl: string) => {
    assetsRef.current = assetsToStore
    loadedSourceUrlRef.current = sourceUrl
    setAssets(assetsToStore)
  }, [])

  return {
    assets,
    assetsRef,
    abortControllerRef,
    loadedSourceUrlRef,
    loadRequestIdRef,
    clearStoredAssets,
    revokeAssets,
    storeAssets,
  }
}

async function loadFigmaZipAssets<TAssets>({
  sourceUrl,
  fileName,
  signal,
  extract,
  fetchErrorMessage,
  unknownErrorMessage,
  isCurrentRequest,
  revokeAssets,
  storeAssets,
  setIsLoading,
  setError,
  onError,
}: LoadFigmaZipAssetsOptions<TAssets>): Promise<void> {
  try {
    setIsLoading(true)
    setError(null)

    const response = await fetch(sourceUrl, { signal })
    if (!response.ok) throw new Error(resolveFigmaZipAssetMessage(fetchErrorMessage, sourceUrl))
    if (!isCurrentRequest()) return

    const blob = await response.blob()
    if (!isCurrentRequest()) return

    const file = new File([blob], fileName, { type: 'application/zip' })
    const extractedAssets = await extract(file)

    if (!isCurrentRequest()) {
      revokeAssets(extractedAssets)
      return
    }

    storeAssets(extractedAssets, sourceUrl)
  } catch (caughtError) {
    if (isAbortError(caughtError) || !isCurrentRequest()) return

    onError?.(caughtError)
    setError(caughtError instanceof Error ? caughtError.message : unknownErrorMessage)
  } finally {
    if (isCurrentRequest()) {
      setIsLoading(false)
    }
  }
}

function resolveFigmaZipAssetMessage(message: FigmaZipAssetMessage, sourceUrl: string): string {
  return typeof message === 'function' ? message(sourceUrl) : message
}

function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError'
}
