import {
  toRetoolSerializableArray,
  useRetoolCatalogBridge,
  type CatalogBridge,
} from '@/backoffice/retool/shared/retool'
import { coerceTagSuggestions } from '@/backoffice/retool/shared/tags/tagSuggestions'
import { useGamePickerBridge, type GamePickerBridge } from '@/backoffice/retool/shared/pickers/game-picker'
import { useOfferPickerBridge, type OfferPickerBridge } from '@/backoffice/retool/shared/pickers/purchase-offer-picker'
import {
  useRandomRewardPickerBridge,
  type RandomRewardPickerBridge,
} from '@/backoffice/retool/shared/pickers/random-reward-picker'
import {
  useXpVariantPickerBridge,
  type XpVariantPickerBridge,
} from '@/backoffice/retool/shared/pickers/xp-variant-picker'
import {
  useChainOfferThemePickerBridge,
  type ChainOfferThemePickerBridge,
} from '@/backoffice/retool/shared/pickers/chain-offer-theme-picker'
import { coerceRewardList, type Reward } from '@/backoffice/retool/shared/pickers/rewards-picker'
import { Retool } from '@tryretool/custom-component-support'
import { useMemo } from 'react'
import type {
  MapType,
  PlacementTheme,
  PlacementType,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/model/types'

/** Reward-details bridge — like a CatalogBridge but parameterised by codes.
 *  Mirrors questline-template / prize-table RewardDetailsBridge: React calls
 *  `loadForCodes([...])`, the hook writes the codes into a hidden Retool
 *  state variable and fires `fetchRewardDetailsByCodes` so the
 *  `rewardsByCodes` query reads the codes from that state at trigger time. */
export interface RewardDetailsBridge {
  data: readonly Reward[]
  isLoading: boolean
  loadForCodes: (codes: readonly string[]) => void
}

/** Shape returned by the catalog-inputs hook. */
export interface ChainOfferCatalogs {
  /** Shared game-picker bridge — drives the free-spin game + fallback game
   *  fields inside the rewards-picker for FREE items. */
  gamePicker: GamePickerBridge
  /** Purchase-offer picker bridge — drives the per-offer PURCHASE_OFFER
   *  typed-scalar row AND the rewards-picker purchase_offer atom form. */
  offerPicker: OfferPickerBridge
  /** Random-reward picker bridge. */
  randomRewardPicker: RandomRewardPickerBridge
  /** XP-variant picker bridge — drives the rewards-picker xp_variant atom form. */
  xpVariantPicker: XpVariantPickerBridge
  /** Hydrated Reward[] for codes returned by chainOfferTemplatesGet. See ADR-0003. */
  rewardDetails: RewardDetailsBridge
  /** Brand-wide tag dictionary suggestions from prod GetTagsDictionaryQuery. */
  tagSuggestions: readonly string[]
  mapTypes: CatalogBridge<MapType>
  placementTypes: CatalogBridge<PlacementType>
  placementThemes: CatalogBridge<PlacementTheme>
  /** Dynamic-figma theme picker. Populated only when the active map type's
   *  `feature_key === 'dynamic_figma'`. */
  themePicker: ChainOfferThemePickerBridge
}

/**
 * Declare every Retool-bound catalog as three hooks (data, isLoading, fetch
 * event) with literal names — retool-ccl's build-time manifest scan requires
 * string literals here.
 */
export function useChainOfferCatalogs(): ChainOfferCatalogs {
  const gamePicker = useGamePickerBridge()
  const offerPicker = useOfferPickerBridge()
  const randomRewardPicker = useRandomRewardPickerBridge()
  const xpVariantPicker = useXpVariantPickerBridge()
  const rewardDetails = useRewardDetailsBridge()
  const tagSuggestions = useTagSuggestions()
  const mapTypes = useMapTypes()
  const placementTypes = usePlacementTypes()
  const placementThemes = usePlacementThemes()
  const themePicker = useChainOfferThemePickerBridge()
  return {
    gamePicker,
    offerPicker,
    randomRewardPicker,
    xpVariantPicker,
    rewardDetails,
    tagSuggestions,
    mapTypes,
    placementTypes,
    placementThemes,
    themePicker,
  }
}

/** Coerce prod GetTagsDictionaryQuery rows into TagEditor suggestions. */
function useTagSuggestions(): readonly string[] {
  const [data] = Retool.useStateArray({
    name: 'tagsDictionary',
    label: 'Tags dictionary',
    description: '{{ loyaltyTagsDictionaryList.data }}',
    initialValue: [],
  })
  return useMemo(() => coerceTagSuggestions(data), [data])
}

/** Build the reward-details hydration bridge backed by `rewardsByCodes`. */
function useRewardDetailsBridge(): RewardDetailsBridge {
  const [data] = Retool.useStateArray({
    name: 'rewardDetails',
    label: 'Hydrated reward details (by rewardCode)',
    description: '{{ rewardsByCodes.data }}',
    initialValue: [],
  })
  const [isLoading] = Retool.useStateBoolean({
    name: 'rewardDetailsLoading',
    label: 'Reward details — isFetching',
    description: '{{ rewardsByCodes.isFetching }}',
    initialValue: false,
  })
  const [, setCodesToFetch] = Retool.useStateArray({
    name: 'rewardCodesToFetch',
    label: 'Reward codes to hydrate (set by React before fetch)',
    inspector: 'hidden',
    initialValue: [],
  })
  const onFetch = Retool.useEventCallback({
    name: 'fetchRewardDetailsByCodes',
  })
  const loadForCodes = (codes: readonly string[]): void => {
    setCodesToFetch(toRetoolSerializableArray(codes))
    onFetch()
  }
  // List-page row source: hydrated reward atoms come from the rewards table
  // and may include legacy/orphan rows. Coerce per row so one bad row does
  // not crash the editor; coerceReward defaults unknown types to no_win.
  const rewards = useMemo<readonly Reward[]>(() => coerceRewardList(data), [data])
  return {
    data: rewards,
    isLoading,
    loadForCodes,
  }
}

/** Build the map-types catalog bridge from chainOfferMapTypesList. */
function useMapTypes(): CatalogBridge<MapType> {
  const [data] = Retool.useStateArray({
    name: 'mapTypes',
    label: 'Map types',
    description: '{{ chainOfferMapTypesList.data }}',
    initialValue: [],
  })
  const [isLoading] = Retool.useStateBoolean({
    name: 'mapTypesLoading',
    label: 'Map types — isFetching',
    description: '{{ chainOfferMapTypesList.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'mapTypesError',
    label: 'mapTypes — error message',
    description: "{{ chainOfferMapTypesList.error ? chainOfferMapTypesList.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const onFetch = Retool.useEventCallback({ name: 'fetchMapTypes' })
  return useRetoolCatalogBridge<MapType>({
    data,
    isLoading,
    errorMessage,
    onFetch,
  })
}

/** Build the placement-types catalog bridge. */
function usePlacementTypes(): CatalogBridge<PlacementType> {
  const [data] = Retool.useStateArray({
    name: 'placementTypes',
    label: 'Placement types',
    description: '{{ chainOfferPlacementTypesList.data }}',
    initialValue: [],
  })
  const [isLoading] = Retool.useStateBoolean({
    name: 'placementTypesLoading',
    label: 'Placement types — isFetching',
    description: '{{ chainOfferPlacementTypesList.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'placementTypesError',
    label: 'placementTypes — error message',
    description: "{{ chainOfferPlacementTypesList.error ? chainOfferPlacementTypesList.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const onFetch = Retool.useEventCallback({ name: 'fetchPlacementTypes' })
  return useRetoolCatalogBridge<PlacementType>({
    data,
    isLoading,
    errorMessage,
    onFetch,
  })
}

/** Build the placement-themes catalog bridge. */
function usePlacementThemes(): CatalogBridge<PlacementTheme> {
  const [data] = Retool.useStateArray({
    name: 'placementThemes',
    label: 'Placement themes',
    description: '{{ chainOfferPlacementThemesList.data }}',
    initialValue: [],
  })
  const [isLoading] = Retool.useStateBoolean({
    name: 'placementThemesLoading',
    label: 'Placement themes — isFetching',
    description: '{{ chainOfferPlacementThemesList.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'placementThemesError',
    label: 'Placement themes — error message',
    description: "{{ chainOfferPlacementThemesList.error ? chainOfferPlacementThemesList.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const onFetch = Retool.useEventCallback({ name: 'fetchPlacementThemes' })
  return useRetoolCatalogBridge<PlacementTheme>({
    data,
    isLoading,
    errorMessage,
    onFetch,
  })
}
