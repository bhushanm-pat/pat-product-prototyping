/**
 * useImageLoader Hook - Ported from production @patrianna-ui-features/random-rewards
 *
 * Loads images from URLs and returns them as HTMLImageElement objects
 * for use with canvas rendering.
 */

import { useEffect, useRef, useState } from 'react'

/**
 * Loads a single image from a URL
 */
const loadImage = (key: string, src: string): Promise<[string, HTMLImageElement]> => {
  return new Promise((res, rej) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.src = src

    img.onload = () => {
      res([key, img])
    }
    img.onerror = () => {
      rej(new Error(`Failed to load image: ${src}`))
    }
  })
}

/**
 * Loads multiple images in parallel
 */
const loadImages = (loadParams: { key: string; src: string }[]) => {
  const loaders = loadParams.map(({ key, src }) => loadImage(key, src))

  const p = Promise.allSettled(loaders).then((results) => {
    const imagesMap: Record<string, HTMLImageElement> = {}
    const keys: string[] = []

    results.forEach((result) => {
      if (result.status === 'fulfilled') {
        const [key, img] = result.value

        imagesMap[key] = img
        keys.push(key)
      }
    })

    return {
      keys,
      imagesMap,
    }
  })

  return p
}

function getLoadParams<IconConfig extends { src: string }>(configMap: Record<string, IconConfig>) {
  const loadParams: { key: string; src: string }[] = []
  for (const key of Object.keys(configMap)) {
    const entry = configMap[key]
    if (entry === undefined) continue
    loadParams.push({ key, src: entry.src })
  }
  return loadParams
}

function getLoadSignature(loadParams: { key: string; src: string }[]): string {
  return loadParams.map(({ key, src }) => `${key}:${src}`).join('|')
}

function mergeLoadedImages<IconConfig extends { src: string }>(
  sourceConfig: Record<string, IconConfig>,
  keys: string[],
  imagesMap: Record<string, HTMLImageElement>,
): Record<string, IconConfig & { image: HTMLImageElement }> {
  const nextConfig: Record<string, IconConfig & { image: HTMLImageElement }> = {}

  for (const key of keys) {
    const config = sourceConfig[key]
    const image = imagesMap[key]
    if (config !== undefined && image !== undefined) nextConfig[key] = { ...config, image }
  }

  return nextConfig
}

/**
 * Hook to load images from URLs and return them as HTMLImageElement objects
 *
 * @param _configMap - Record of icon configs with 'src' URLs
 * @returns { configMap, loaded } - Config map with added 'image' properties and load status
 *
 * @example
 * ```tsx
 * const { configMap, loaded } = useImageLoader({
 *   button: { src: '/button.png', w: 50, h: 50 },
 *   pointer: { src: '/pointer.png', w: 50, h: 62 },
 * })
 *
 * if (loaded) {
 *   // configMap.button.image is an HTMLImageElement
 *   wheel.init({ icons: configMap })
 * }
 * ```
 */
export const useImageLoader = <IconConfig extends { src: string }>(_configMap?: Record<string, IconConfig>) => {
  const [configMap, setConfigMap] = useState<
    Record<string, IconConfig & { image: HTMLImageElement }> | Record<string, never>
  >({})
  const [loaded, setLoaded] = useState(false)
  const loadedSignatureRef = useRef<string | null>(null)

  useEffect(() => {
    let cancelled = false

    if (!_configMap) {
      loadedSignatureRef.current = null
      setConfigMap({})
      setLoaded(false)
      return () => {
        cancelled = true
      }
    }

    const loadParams = getLoadParams(_configMap)
    const loadSignature = getLoadSignature(loadParams)

    // Only a COMPLETED load commits its signature (below). A cancelled run
    // (unmount, StrictMode double-invoke, dep identity change mid-load) must
    // not block the next run from loading, or `loaded` sticks at false.
    if (loadedSignatureRef.current === loadSignature) {
      return () => {
        cancelled = true
      }
    }

    setLoaded(false)

    void loadImages(loadParams).then(({ keys, imagesMap }) => {
      if (cancelled) return
      loadedSignatureRef.current = loadSignature
      setConfigMap(mergeLoadedImages(_configMap, keys, imagesMap))
      setLoaded(true)
    })

    return () => {
      cancelled = true
    }
  }, [_configMap])

  return { configMap, loaded }
}
