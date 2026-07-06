import { useEffect, useState } from 'react'
import type { PackType } from '@/shared/gamification/cardCollections'
import {
  cardPackBackImage,
  cardPackBasicImage,
  cardPackCheaterImage,
  cardPackDiamondImage,
  cardPackGoldImage,
  cardPackRoyalPurpleImage,
  crystalShatterDustImage,
  crystalShatterPrismaticRingImage,
  crystalShatterSparkleImage,
} from './cardImages'
import { ALL_CARD_IMAGES } from './cardSets'

const PACK_IMAGE_MAP: Record<PackType, string> = {
  basic: cardPackBasicImage,
  gold: cardPackGoldImage,
  diamond: cardPackDiamondImage,
  cheater: cardPackCheaterImage,
  royal_purple: cardPackRoyalPurpleImage,
}

type RngFunction = () => number

export const CARD_PACK_OPEN_IMAGES = [
  cardPackBasicImage,
  cardPackGoldImage,
  cardPackDiamondImage,
  cardPackCheaterImage,
  cardPackRoyalPurpleImage,
  cardPackBackImage,
  ...ALL_CARD_IMAGES,
  crystalShatterDustImage,
  crystalShatterPrismaticRingImage,
  crystalShatterSparkleImage,
]

/** Resolve configured pack art; omitted pack type intentionally randomizes. */
export function resolvePackImage(packType?: PackType, rng: RngFunction = Math.random): string {
  if (packType) return PACK_IMAGE_MAP[packType]
  const keys = Object.keys(PACK_IMAGE_MAP) as PackType[]
  const key = keys[Math.floor(rng() * keys.length)]
  return key ? PACK_IMAGE_MAP[key] : PACK_IMAGE_MAP.basic
}

/** Preload image URLs and unblock even when an optional asset fails. */
export function useImagePreloader(srcs: readonly string[]): boolean {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let cancelled = false
    void Promise.all(srcs.map(loadImage)).then(() => {
      if (!cancelled) setReady(true)
    })
    return () => {
      cancelled = true
    }
  }, [srcs])
  return ready
}

function loadImage(src: string): Promise<void> {
  return new Promise<void>((resolve) => {
    const img = new Image()
    img.onload = () => {
      resolve()
    }
    img.onerror = () => {
      resolve()
    }
    img.src = src
  })
}
