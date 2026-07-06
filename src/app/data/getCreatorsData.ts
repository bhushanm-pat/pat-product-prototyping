/**
 * Typed Creator Data Accessor
 *
 * Provides a typed accessor for the creators JSON data.
 * Maps JSON null values to undefined to match the StreamingCreatorInfo interface.
 *
 * @module data/getCreatorsData
 */

import type { StreamingCreatorInfo } from '@/app/types/creator'
import rawData from './creatorsData.json'

/** Raw JSON shape — startAt is null in JSON, not undefined */
interface RawCreatorItem {
  handle: string
  displayName: string
  creatorCode: string
  avatarImageUrl: string
  startAt: number | null
  live: boolean
}

/**
 * Get the mock creators data with proper typing.
 *
 * Maps JSON `null` startAt values to `undefined` to satisfy the
 * StreamingCreatorInfo interface where startAt is `number | undefined`.
 *
 * @returns Array of typed creator info objects
 */
export function getCreatorsData(): StreamingCreatorInfo[] {
  const items = rawData.items as RawCreatorItem[]
  return items.map((item) => ({
    ...item,
    startAt: item.startAt ?? undefined,
  }))
}
