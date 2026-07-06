/**
 * Retool hook bridge for the Place-Puzzle Template editor. Mirrors
 * questline's `retoolBridge.ts` — every Retool.useStateX and
 * useEventCallback call lives here as a string-literal so retool-ccl's
 * build-time manifest scan picks up the prop names.
 *
 * No brand prop. Brand identity is ambient — the load query reads
 * `configVar_BRAND_NAME.value` inline, and the save event script reads
 * the same configVar into `additionalScope.brandName`. (ADR-0005.)
 */

import { useMemo } from 'react'
import { Retool } from '@tryretool/custom-component-support'
import { useEditorLoadContract, useRetoolFormOutputs, type RetoolFormOutputs } from '@/backoffice/retool/shared/retool'
import {
  useChainOfferTemplatePickerBridge,
  type ChainOfferTemplatePickerBridge,
} from '@/backoffice/retool/shared/pickers/chain-offer-template-picker'
import { useGamePickerBridge, type GamePickerBridge } from '@/backoffice/retool/shared/pickers/game-picker'
import { useOfferPickerBridge, type OfferPickerBridge } from '@/backoffice/retool/shared/pickers/purchase-offer-picker'
import {
  useRandomRewardPickerBridge,
  type RandomRewardPickerBridge,
} from '@/backoffice/retool/shared/pickers/random-reward-picker'
import {
  useQuestlineTemplatePickerBridge,
  type QuestlineTemplatePickerBridge,
} from '@/backoffice/retool/shared/pickers/questline-template-picker'
import {
  useXpVariantPickerBridge,
  type XpVariantPickerBridge,
} from '@/backoffice/retool/shared/pickers/xp-variant-picker'
import { coerceLoadedTemplate } from '@/backoffice/retool/components/gaming-features/meta-game/place-puzzle-template/model/coerce'
import type { PlacePuzzleTemplate } from '@/backoffice/retool/components/gaming-features/meta-game/place-puzzle-template/model/types'

/** Inputs bundle the editor consumes. */
export interface PlacePuzzleRetoolInputs {
  loadedTemplate: PlacePuzzleTemplate | null
  requestedCode: string
  templateLoading: boolean
  templateError: string | null
  isSaving: boolean
  saveError: string | null
  randomRewardsPrizeTableRewardEnabled: boolean
  catalogs: {
    offerPicker: OfferPickerBridge
    xpVariantPicker: XpVariantPickerBridge
    randomRewardPicker: RandomRewardPickerBridge
    gamePicker: GamePickerBridge
    questlineTemplatePicker: QuestlineTemplatePickerBridge
    chainOfferTemplatePicker: ChainOfferTemplatePickerBridge
  }
}

/** Hidden-output setters the editor pushes back to Retool. */
export type PlacePuzzleFormOutputs = RetoolFormOutputs
/** Editor-local alias for the shared form-outputs hook. */
export const usePlacePuzzleFormOutputs = useRetoolFormOutputs

/** Declares every Retool input the editor consumes. */
export function usePlacePuzzleInputs(): PlacePuzzleRetoolInputs {
  const [rawTemplate] = Retool.useStateObject({
    name: 'loadedTemplate',
    label: 'Loaded place-puzzle template',
    description: '{{ placePuzzleTemplateEditTarget.value ? placePuzzleTemplatesGet.data : {} }}',
    initialValue: {},
  })

  const [requestedCode] = Retool.useStateString({
    name: 'requestedCode',
    label: 'Requested code',
    description: "{{ placePuzzleTemplateEditTarget.value || '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [templateLoading] = Retool.useStateBoolean({
    name: 'templateLoading',
    label: 'Template — isFetching',
    description: '{{ placePuzzleTemplatesGet.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [templateError] = Retool.useStateString({
    name: 'templateError',
    label: 'Template — error message',
    description: "{{ placePuzzleTemplatesGet.error ? placePuzzleTemplatesGet.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [isSaving] = Retool.useStateBoolean({
    name: 'isSaving',
    label: 'Save — isFetching',
    description: '{{ placePuzzleTemplatesSave.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [saveError] = Retool.useStateString({
    name: 'saveError',
    label: 'Save — error message',
    description: "{{ placePuzzleTemplatesSave.error ? placePuzzleTemplatesSave.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [randomRewardsPrizeTableRewardEnabled] = Retool.useStateBoolean({
    name: 'randomRewardsPrizeTableRewardEnabled',
    label: 'Random Reward prize-table reward enabled',
    description:
      "{{ configVar_RandomRewardsPrizeTableRewardEnabled.value === true || configVar_RandomRewardsPrizeTableRewardEnabled.value === 'true' }}",
    inspector: 'hidden',
    initialValue: false,
  })

  const loadedTemplate = useMemo(() => coerceLoadedTemplate(rawTemplate), [rawTemplate])

  const c = useEditorLoadContract({
    requestedCode,
    isLoading: templateLoading,
    loadErrorRaw: templateError,
    isSaving,
    saveErrorRaw: saveError,
  })
  return {
    loadedTemplate,
    requestedCode: c.requestedCode,
    templateLoading: c.isLoading,
    templateError: c.loadError,
    isSaving: c.isSaving,
    saveError: c.saveError,
    randomRewardsPrizeTableRewardEnabled,
    catalogs: useCatalogs(),
  }
}

/** Wire up every catalog bridge the editor consumes. */
function useCatalogs(): PlacePuzzleRetoolInputs['catalogs'] {
  return {
    offerPicker: useOfferPickerBridge(),
    xpVariantPicker: useXpVariantPickerBridge(),
    randomRewardPicker: useRandomRewardPickerBridge(),
    gamePicker: useGamePickerBridge(),
    questlineTemplatePicker: useQuestlineTemplatePickerBridge(),
    chainOfferTemplatePicker: useChainOfferTemplatePickerBridge(),
  }
}
