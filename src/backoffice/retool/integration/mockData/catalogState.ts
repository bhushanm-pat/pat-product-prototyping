import {
  chainOfferMapTypes,
  chainOfferThemes,
  loyaltySystemPlacements,
  loyaltyXpVariants,
  miniGameThemeDetails,
  miniGameTypes,
  placementTypes,
  randomRewardPrizeTables,
  randomRewardTemplates,
} from '@/backoffice/data'
import { toTagsDictionary } from '@/backoffice/retool/integration/mockData/shared'

const gameSuppliers = [
  { code: 'bgaming', name: 'BGaming' },
  { code: 'pragmatic', name: 'Pragmatic Play' },
]

const gameTypes = [
  { code: 'slot', name: 'Slot' },
  { code: 'table', name: 'Table' },
]

const games = [
  { code: 'bgaming/SweetBonanza', name: 'Sweet Bonanza', supplierCode: 'bgaming' },
  { code: 'pragmatic/GatesOfOlympus', name: 'Gates of Olympus', supplierCode: 'pragmatic' },
  { code: 'oa_space_coins', name: 'Space Coins', supplierCode: 'oa' },
]

const offers = [
  { code: 'offer-welcome-special', name: 'Welcome Special' },
  { code: 'offer-vip-gold', name: 'VIP Gold' },
  { code: '120kgc_60sc_0xtra_49_99_multi4_m1', name: '120k GC / 60 SC' },
]

/** Shared Retool catalog state seeded into editor widgets. */
export const retoolCatalogState = (): Record<string, unknown> => ({
  tagsDictionary: toTagsDictionary(),
  brandName: 'PlayFame',
  noLossEnabled: true,
  metaGameRandomRewardEnabled: true,
  miniGames: miniGameTypes.map((game) => ({
    id: game.id,
    code: game.code,
    name: game.name,
    mini_game_type_id: game.id,
    feature_key: game.featureKey,
    featureKey: game.featureKey,
    usesFigmaWheel: game.featureKey === 'figma_wheel',
  })),
  miniGameThemes: miniGameThemeDetails.map((theme) => ({
    id: theme.id,
    code: theme.code,
    name: theme.name,
    featureKey: theme.featureKey,
    miniGameTypeFeatureKey: theme.miniGameTypeFeatureKey,
    hasFigmaWheel: theme.figmaWheelThemeJson !== null,
    hasDetailsJson: theme.detailsJson !== null,
    createdAt: theme.createdAt,
    modifiedAt: theme.modifiedAt,
  })),
  prizeTables: randomRewardPrizeTables.map((table) => ({
    id: table.id,
    code: table.code,
    name: table.name,
  })),
  placementTypes: placementTypes.map((placement) => ({
    id: placement.id,
    code: placement.code,
    name: placement.name,
    brand_placement_type_id: placement.id,
    brand_placement_type_code: placement.code,
    placement_type_id: placement.id,
    placement_type_code: placement.code,
  })),
  existingTemplates: randomRewardTemplates.map((template) => ({
    code: template.code,
    name: template.name,
  })),
  mapTypes: chainOfferMapTypes.map((type) => ({
    id: type.id,
    code: type.code,
    name: type.name,
    feature_key: type.featureKey,
  })),
  placementThemes: chainOfferThemes.map((theme) => ({
    id: theme.id,
    code: theme.code,
    name: theme.name,
  })),
  placementTemplates: loyaltySystemPlacements.map((placement) => ({
    id: Number(placement.id),
    name: placement.name,
    featureId: placement.id,
    type: placement.name.toLowerCase().replace(/\s+/g, '_'),
    themes: placement.themes,
  })),
  xpVariants: loyaltyXpVariants.map((variant) => ({
    id: variant.id,
    code: variant.code,
    name: variant.name,
    displayName: variant.displayName,
    abbreviation: variant.abbreviation,
  })),
  xpVariantsRows: loyaltyXpVariants,
  gameSuppliers,
  gameTypes,
  games,
  offers,
  randomRewards: randomRewardTemplates.map((template) => ({
    code: template.code,
    name: template.name,
  })),
})
