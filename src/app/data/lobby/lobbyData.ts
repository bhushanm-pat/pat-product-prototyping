import type { BrandId } from '@/app/brands'

import mockLobbyData from '../mockLobbyData.json'
import mockAceLobbyData from './mockAceLobbyData'
import mockJackpotaLobbyData from './mockJackpotaLobbyData'
import mockMBLobbyData from './mockMBLobbyData.json'
import mockSpindooLobbyData from './mockSpindooLobbyData'

export interface LobbyGame {
  code: string
  title: string
  supplierCode: string
  tags?: string[]
  thumbnailPath?: string
}

export interface LobbyCategory {
  code: string
  title: string
  icon?: string
  type?: string
  style?: string
  lines?: number
  index?: number
  products: LobbyGame[]
}

export interface LobbyData {
  categories: LobbyCategory[]
}

const lobbyDataByBrand: Record<BrandId, LobbyData> = {
  playfame: mockLobbyData,
  megabonanza: mockMBLobbyData,
  jackpota: mockJackpotaLobbyData,
  spindoo: mockSpindooLobbyData,
  ace: mockAceLobbyData,
}

/**
 * Get raw lobby mock data for a given brand through the app data boundary.
 *
 * @param brandId - Brand whose lobby data should be returned.
 * @returns Typed lobby categories and products for the brand.
 */
export function getLobbyData(brandId: BrandId): LobbyData {
  return lobbyDataByBrand[brandId]
}

/**
 * Get lobby categories for a given brand.
 *
 * @param brandId - Brand whose category list should be returned.
 * @returns Ordered lobby categories for the brand.
 */
export function getLobbyCategories(brandId: BrandId): LobbyCategory[] {
  return getLobbyData(brandId).categories
}
