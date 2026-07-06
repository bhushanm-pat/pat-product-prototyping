/**
 * Retool state bridge for ChainOfferTemplateEditor.
 *
 * Catalogs live in `useChainOfferCatalogs.ts`; everything else (loaded entity,
 * load/save signals, hidden form outputs) lives here. See
 * `docs/guides/how-to/build-a-custom-component.md` for the contract.
 */

import { useMemo } from 'react'
import { Retool } from '@tryretool/custom-component-support'
import { useEditorLoadContract, useRetoolFormOutputs, type RetoolFormOutputs } from '@/backoffice/retool/shared/retool'
import {
  coerceLoadedTemplate,
  type ChainOfferTemplate,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/model/types'

export { useRetoolFormOutputs }
export type { RetoolFormOutputs }

/** Visible + hidden inputs the editor reads from the Retool host.
 *
 *  No brand prop. Brand identity is ambient — load queries filter by brand
 *  inside their SQL CTE using `configVar_BRAND_NAME.value`, and the save
 *  event script reads the same configVar into `additionalScope.brandName`
 *  at trigger time. The React editor stays brand-blind. */
export interface RetoolInputs {
  loaded: ChainOfferTemplate | null
  requestedCode: string
  templateLoading: boolean
  templateError: string | null
  isSaving: boolean
  saveError: string | null
}

/** Read every visible + hidden input the editor needs from the Retool host. */
export function useRetoolInputs(): RetoolInputs {
  const [raw] = Retool.useStateObject({
    name: 'loadedTemplate',
    label: 'Loaded chain offer template',
    description:
      'Bind to `{{ url.searchParams.code ? chainOfferTemplatesGet.data : {} }}` so new-mode navigations receive an empty object.',
    initialValue: {},
  })

  const [requestedCode] = Retool.useStateString({
    name: 'requestedCode',
    label: 'Requested code',
    description: "{{ url.searchParams.code ?? '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [templateLoading] = Retool.useStateBoolean({
    name: 'templateLoading',
    label: 'Template — isFetching',
    description: '{{ chainOfferTemplatesGet.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [templateError] = Retool.useStateString({
    name: 'templateError',
    label: 'Template — error message',
    description: "{{ chainOfferTemplatesGet.error ? chainOfferTemplatesGet.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [isSaving] = Retool.useStateBoolean({
    name: 'isSaving',
    label: 'Save — isFetching',
    description: '{{ rewardAtomsSave.isFetching || chainOfferTemplateSave.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [saveError] = Retool.useStateString({
    name: 'saveError',
    label: 'Save — error message',
    description:
      "{{ rewardAtomsSave.error ? rewardAtomsSave.error.message : (chainOfferTemplateSave.error ? chainOfferTemplateSave.error.message : '') }}",
    inspector: 'hidden',
    initialValue: '',
  })

  const c = useEditorLoadContract({
    requestedCode,
    isLoading: templateLoading,
    loadErrorRaw: templateError,
    isSaving,
    saveErrorRaw: saveError,
  })
  return {
    loaded: useMemo(() => coerceLoadedTemplate(raw), [raw]),
    requestedCode: c.requestedCode,
    templateLoading: c.isLoading,
    templateError: c.loadError,
    isSaving: c.isSaving,
    saveError: c.saveError,
  }
}

/** Delete-instances control surface. The Retool host wires:
 *   - `instanceCount` ← `{{ chainOfferInstancesCountByTemplate.data?.count ?? 0 }}`
 *   - `deleteInstancesCode` ← published by React from `entity.value.code`
 *   - `deleteInstances` event ← runs scripts/events/.../deleteInstances.js
 *  Mirrors prod ChainOffersTemplatesContainer.rsx:690-707 +
 *  CODeleteAllInstancesConfirmModal.rsx, swapping the modal for a
 *  React-side ConfirmDialog. */
export interface DeleteInstancesBridge {
  /** Live count of instances of this template. 0 hides the header button. */
  instanceCount: number
  /** Publishes the loaded template's `code` to Retool host state so the
   *  delete-instances event handler reads a fresh value at trigger time. */
  setDeleteInstancesCode: (v: string) => void
  /** Fires the `deleteInstances` event on the host. */
  fireDeleteInstances: () => void
}

/** Build the delete-instances bridge (input + output + event). */
export function useDeleteInstancesBridge(): DeleteInstancesBridge {
  const [instanceCount] = Retool.useStateNumber({
    name: 'instanceCount',
    label: 'Instance count (for Remove Instances button)',
    description: '{{ chainOfferInstancesCountByTemplate.data?.count ?? 0 }}',
    inspector: 'hidden',
    initialValue: 0,
  })
  const [, setDeleteInstancesCode] = Retool.useStateString({
    name: 'deleteInstancesCode',
    label: 'Code passed to chainOfferInstancesDeleteByTemplate',
    inspector: 'hidden',
    initialValue: '',
  })
  const fireDeleteInstances = Retool.useEventCallback({
    name: 'deleteInstances',
  })
  return {
    instanceCount: Number.isFinite(instanceCount) ? instanceCount : 0,
    setDeleteInstancesCode,
    fireDeleteInstances,
  }
}
