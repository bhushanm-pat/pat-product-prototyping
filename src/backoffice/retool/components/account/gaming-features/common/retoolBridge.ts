import { useMemo } from 'react'
import { Retool } from '@tryretool/custom-component-support'
import type { Retool as RetoolNS } from '@tryretool/custom-component-support'
import { readString } from '@/backoffice/retool/shared/retool'
import { coerceRestrictions, coerceRows } from './helpers'
import type { AccountFeaturePayload, FeatureRow } from './types'

/** Visible AccountFeatures inputs from Retool. */
export interface RetoolInputs {
  accountId: number
  isFetching: boolean
  isReadOnly: boolean
  errorMessage: string
  restrictions: readonly string[]
  randomRewardInstances: readonly FeatureRow[]
  randomRewardTemplates: readonly FeatureRow[]
  rewardLogs: readonly FeatureRow[]
  chainOfferInstances: readonly FeatureRow[]
  chainOfferTemplates: readonly FeatureRow[]
  questlineInstances: readonly FeatureRow[]
  questlineTemplates: readonly FeatureRow[]
  loyaltyInstances: readonly FeatureRow[]
  loyaltyTemplates: readonly FeatureRow[]
  xpBalances: readonly FeatureRow[]
  xpLogs: readonly FeatureRow[]
  metaGameInstances: readonly FeatureRow[]
  metaGameTemplates: readonly FeatureRow[]
}

/** Hidden output setter for prod-shaped operation payloads. */
export interface RetoolOutputs {
  setPayload: (payload: AccountFeaturePayload) => void
  setXpLogsParams: (payload: AccountFeaturePayload) => void
}

/** Retool events fired by account gaming-feature lists. */
export interface RetoolEvents {
  createRandomReward: () => void
  deleteRandomReward: () => void
  fetchRandomRewardTemplatesSearch: () => void
  hydrateRandomRewardCodes: () => void
  createChainOffer: () => void
  deleteChainOffer: () => void
  fetchChainOfferTemplatePicker: () => void
  hydrateChainOfferTemplateCodes: () => void
  createQuestline: () => void
  retractQuestline: () => void
  retractAllQuestlines: () => void
  fetchQuestlineTemplatePicker: () => void
  hydrateQuestlineTemplateCodes: () => void
  assignLoyalty: () => void
  setLoyaltyStatus: () => void
  setLoyaltyXp: () => void
  updateLoyaltyGrace: () => void
  fetchXpLogs: () => void
  fetchLoyaltySystemPicker: () => void
  hydrateLoyaltySystemCodes: () => void
  fetchXpVariantsSearch: () => void
  hydrateXpVariantCodes: () => void
  createMetaGameInstance: () => void
  deleteMetaGameInstance: () => void
  fetchMetaGameTemplatePicker: () => void
}

/** Read base account/permission inputs shared by every tab. */
function useBaseInputs(): Pick<
  RetoolInputs,
  'accountId' | 'isFetching' | 'isReadOnly' | 'errorMessage' | 'restrictions'
> {
  const [accountId] = Retool.useStateNumber({
    name: 'accountId',
    label: 'Account ID',
    description: '{{ Number(url.searchParams.accountId || url.hashParams.accountId || accountEditTarget.value) || 0 }}',
    initialValue: 0,
  })
  const [isFetching] = Retool.useStateBoolean({
    name: 'isFetching',
    label: 'Loading',
    description:
      '{{ accountFeatureRandomRewardInstances.isFetching || accountFeatureRandomRewardTemplates.isFetching || accountFeatureRewardLogs.isFetching || accountFeatureChainOfferInstances.isFetching || accountFeatureChainOfferTemplates.isFetching || accountFeatureQuestlineInstances.isFetching || accountFeatureQuestlineTemplates.isFetching || accountFeatureLoyaltyInstances.isFetching || accountFeatureLoyaltyTemplates.isFetching || accountFeatureXpBalances.isFetching || accountFeatureXpLogs.isFetching || accountFeatureMetaGameInstances.isFetching || accountFeatureMetaGameTemplates.isFetching }}',
    initialValue: false,
  })
  const [isReadOnly] = Retool.useStateBoolean({
    name: 'isReadOnly',
    label: 'Read-only mode',
    description: 'Role gate — disables all mutations when true',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'errorMessage',
    label: 'Error message',
    description:
      '{{ (accountFeatureRandomRewardInstances.error && accountFeatureRandomRewardInstances.error.message ? accountFeatureRandomRewardInstances.error.message : "") || (accountFeatureRandomRewardTemplates.error && accountFeatureRandomRewardTemplates.error.message ? accountFeatureRandomRewardTemplates.error.message : "") || (accountFeatureRewardLogs.error && accountFeatureRewardLogs.error.message ? accountFeatureRewardLogs.error.message : "") || (accountFeatureChainOfferInstances.error && accountFeatureChainOfferInstances.error.message ? accountFeatureChainOfferInstances.error.message : "") || (accountFeatureChainOfferTemplates.error && accountFeatureChainOfferTemplates.error.message ? accountFeatureChainOfferTemplates.error.message : "") || (accountFeatureQuestlineInstances.error && accountFeatureQuestlineInstances.error.message ? accountFeatureQuestlineInstances.error.message : "") || (accountFeatureQuestlineTemplates.error && accountFeatureQuestlineTemplates.error.message ? accountFeatureQuestlineTemplates.error.message : "") || (accountFeatureLoyaltyInstances.error && accountFeatureLoyaltyInstances.error.message ? accountFeatureLoyaltyInstances.error.message : "") || (accountFeatureLoyaltyTemplates.error && accountFeatureLoyaltyTemplates.error.message ? accountFeatureLoyaltyTemplates.error.message : "") || (accountFeatureXpBalances.error && accountFeatureXpBalances.error.message ? accountFeatureXpBalances.error.message : "") || (accountFeatureXpLogs.error && accountFeatureXpLogs.error.message ? accountFeatureXpLogs.error.message : "") || (accountFeatureMetaGameInstances.error && accountFeatureMetaGameInstances.error.message ? accountFeatureMetaGameInstances.error.message : "") || (accountFeatureMetaGameTemplates.error && accountFeatureMetaGameTemplates.error.message ? accountFeatureMetaGameTemplates.error.message : "") }}',
    initialValue: '',
  })
  const [restrictionsRaw] = Retool.useStateArray({
    name: 'restrictions',
    label: 'Account restrictions',
    description: '{{ accountRestrictions.value || [] }}',
    initialValue: [],
  })
  const restrictions = useMemo(() => coerceRestrictions(restrictionsRaw), [restrictionsRaw])
  return {
    accountId: finiteNumber(accountId),
    isFetching: isFetching === true,
    isReadOnly: isReadOnly === true,
    errorMessage: readString(errorMessage),
    restrictions,
  }
}

/** Read reward tab query rows from Retool state. */
function useRewardRows(): Pick<RetoolInputs, 'randomRewardInstances' | 'randomRewardTemplates' | 'rewardLogs'> {
  const [rawRandomRewardInstances] = Retool.useStateArray({
    name: 'randomRewardInstances',
    label: 'Random reward instances',
    description: '{{ formatDataAsArray(accountFeatureRandomRewardInstances.data || []) }}',
    initialValue: [],
  })
  const [rawRandomRewardTemplates] = Retool.useStateArray({
    name: 'randomRewardTemplates',
    label: 'Random reward templates',
    description: '{{ formatDataAsArray(accountFeatureRandomRewardTemplates.data || []) }}',
    initialValue: [],
  })
  const [rawRewardLogs] = Retool.useStateArray({
    name: 'rewardLogs',
    label: 'Reward logs',
    description: '{{ formatDataAsArray(accountFeatureRewardLogs.data || []) }}',
    initialValue: [],
  })
  return {
    randomRewardInstances: useMemo(() => coerceRows(rawRandomRewardInstances), [rawRandomRewardInstances]),
    randomRewardTemplates: useMemo(() => coerceRows(rawRandomRewardTemplates), [rawRandomRewardTemplates]),
    rewardLogs: useMemo(() => coerceRows(rawRewardLogs), [rawRewardLogs]),
  }
}

/** Read chain-offer tab query rows from Retool state. */
function useChainOfferRows(): Pick<RetoolInputs, 'chainOfferInstances' | 'chainOfferTemplates'> {
  const [rawChainOfferInstances] = Retool.useStateArray({
    name: 'chainOfferInstances',
    label: 'Chain offer instances',
    description: '{{ formatDataAsArray(accountFeatureChainOfferInstances.data || []) }}',
    initialValue: [],
  })
  const [rawChainOfferTemplates] = Retool.useStateArray({
    name: 'chainOfferTemplates',
    label: 'Chain offer templates',
    description: '{{ formatDataAsArray(accountFeatureChainOfferTemplates.data || []) }}',
    initialValue: [],
  })
  return {
    chainOfferInstances: useMemo(() => coerceRows(rawChainOfferInstances), [rawChainOfferInstances]),
    chainOfferTemplates: useMemo(() => coerceRows(rawChainOfferTemplates), [rawChainOfferTemplates]),
  }
}

/** Read questline tab query rows from Retool state. */
function useQuestlineRows(): Pick<RetoolInputs, 'questlineInstances' | 'questlineTemplates'> {
  const [rawQuestlineInstances] = Retool.useStateArray({
    name: 'questlineInstances',
    label: 'Questline instances',
    description: '{{ formatDataAsArray(accountFeatureQuestlineInstances.data || []) }}',
    initialValue: [],
  })
  const [rawQuestlineTemplates] = Retool.useStateArray({
    name: 'questlineTemplates',
    label: 'Questline templates',
    description: '{{ formatDataAsArray(accountFeatureQuestlineTemplates.data || []) }}',
    initialValue: [],
  })
  return {
    questlineInstances: useMemo(() => coerceRows(rawQuestlineInstances), [rawQuestlineInstances]),
    questlineTemplates: useMemo(() => coerceRows(rawQuestlineTemplates), [rawQuestlineTemplates]),
  }
}

/** Read loyalty tab query rows from Retool state. */
function useLoyaltyRows(): Pick<RetoolInputs, 'loyaltyInstances' | 'loyaltyTemplates' | 'xpBalances' | 'xpLogs'> {
  const [rawLoyaltyInstances] = Retool.useStateArray({
    name: 'loyaltyInstances',
    label: 'Loyalty instances',
    description: '{{ formatDataAsArray(accountFeatureLoyaltyInstances.data || []) }}',
    initialValue: [],
  })
  const [rawLoyaltyTemplates] = Retool.useStateArray({
    name: 'loyaltyTemplates',
    label: 'Loyalty templates',
    description: '{{ formatDataAsArray(accountFeatureLoyaltyTemplates.data || []) }}',
    initialValue: [],
  })
  const [rawXpBalances] = Retool.useStateArray({
    name: 'xpBalances',
    label: 'XP balances',
    description: '{{ formatDataAsArray(accountFeatureXpBalances.data || []) }}',
    initialValue: [],
  })
  const [rawXpLogs] = Retool.useStateArray({
    name: 'xpLogs',
    label: 'XP logs',
    description: '{{ formatDataAsArray(accountFeatureXpLogs.data || []) }}',
    initialValue: [],
  })
  return {
    loyaltyInstances: useMemo(() => coerceRows(rawLoyaltyInstances), [rawLoyaltyInstances]),
    loyaltyTemplates: useMemo(() => coerceRows(rawLoyaltyTemplates), [rawLoyaltyTemplates]),
    xpBalances: useMemo(() => coerceRows(rawXpBalances), [rawXpBalances]),
    xpLogs: useMemo(() => coerceRows(rawXpLogs), [rawXpLogs]),
  }
}

/** Read Meta Game account instance/template rows from Retool state. */
function useMetaGameRows(): Pick<RetoolInputs, 'metaGameInstances' | 'metaGameTemplates'> {
  const [rawMetaGameInstances] = Retool.useStateArray({
    name: 'metaGameInstances',
    label: 'Meta game instances',
    description: '{{ formatDataAsArray(accountFeatureMetaGameInstances.data || []) }}',
    initialValue: [],
  })
  const [rawMetaGameTemplates] = Retool.useStateArray({
    name: 'metaGameTemplates',
    label: 'Meta game templates',
    description:
      '{{ Array.isArray(accountFeatureMetaGameTemplates.data) ? accountFeatureMetaGameTemplates.data : (Array.isArray(accountFeatureMetaGameTemplates.data?.rows?.[0]) ? accountFeatureMetaGameTemplates.data.rows[0] : formatDataAsArray(accountFeatureMetaGameTemplates.data || [])) }}',
    initialValue: [],
  })
  return {
    metaGameInstances: useMemo(() => coerceRows(rawMetaGameInstances), [rawMetaGameInstances]),
    metaGameTemplates: useMemo(() => coerceRows(rawMetaGameTemplates), [rawMetaGameTemplates]),
  }
}

/** Read every visible AccountFeatures input from the Retool host. */
export function useRetoolInputs(): RetoolInputs {
  return {
    ...useBaseInputs(),
    ...useRewardRows(),
    ...useChainOfferRows(),
    ...useQuestlineRows(),
    ...useLoyaltyRows(),
    ...useMetaGameRows(),
  }
}

/** Declare hidden output setter. */
export function useRetoolOutputs(): RetoolOutputs {
  const [, setPayloadRaw] = Retool.useStateObject({
    name: 'accountFeaturePayload',
    label: 'Account feature payload (output)',
    inspector: 'hidden',
    initialValue: {},
  })
  const [, setXpLogsParamsRaw] = Retool.useStateObject({
    name: 'xpLogsParams',
    label: 'Account XP logs params',
    inspector: 'hidden',
    initialValue: {},
  })
  return {
    setPayload: (payload) => setPayloadRaw(payload as RetoolNS.SerializableObject),
    setXpLogsParams: (payload) => setXpLogsParamsRaw(payload as RetoolNS.SerializableObject),
  }
}

/** Declare Retool events. */
export function useRetoolEvents(): RetoolEvents {
  return {
    createRandomReward: Retool.useEventCallback({ name: 'createRandomReward' }),
    deleteRandomReward: Retool.useEventCallback({ name: 'deleteRandomReward' }),
    fetchRandomRewardTemplatesSearch: Retool.useEventCallback({
      name: 'fetchRandomRewardTemplatesSearch',
    }),
    hydrateRandomRewardCodes: Retool.useEventCallback({
      name: 'hydrateRandomRewardCodes',
    }),
    createChainOffer: Retool.useEventCallback({ name: 'createChainOffer' }),
    deleteChainOffer: Retool.useEventCallback({ name: 'deleteChainOffer' }),
    fetchChainOfferTemplatePicker: Retool.useEventCallback({
      name: 'fetchChainOfferTemplatePicker',
    }),
    hydrateChainOfferTemplateCodes: Retool.useEventCallback({
      name: 'hydrateChainOfferTemplateCodes',
    }),
    createQuestline: Retool.useEventCallback({ name: 'createQuestline' }),
    retractQuestline: Retool.useEventCallback({ name: 'retractQuestline' }),
    retractAllQuestlines: Retool.useEventCallback({
      name: 'retractAllQuestlines',
    }),
    fetchQuestlineTemplatePicker: Retool.useEventCallback({
      name: 'fetchQuestlineTemplatePicker',
    }),
    hydrateQuestlineTemplateCodes: Retool.useEventCallback({
      name: 'hydrateQuestlineTemplateCodes',
    }),
    assignLoyalty: Retool.useEventCallback({ name: 'assignLoyalty' }),
    setLoyaltyStatus: Retool.useEventCallback({ name: 'setLoyaltyStatus' }),
    setLoyaltyXp: Retool.useEventCallback({ name: 'setLoyaltyXp' }),
    updateLoyaltyGrace: Retool.useEventCallback({
      name: 'updateLoyaltyGrace',
    }),
    fetchXpLogs: Retool.useEventCallback({ name: 'fetchXpLogs' }),
    fetchLoyaltySystemPicker: Retool.useEventCallback({
      name: 'fetchLoyaltySystemPicker',
    }),
    hydrateLoyaltySystemCodes: Retool.useEventCallback({
      name: 'hydrateLoyaltySystemCodes',
    }),
    fetchXpVariantsSearch: Retool.useEventCallback({
      name: 'fetchXpVariantsSearch',
    }),
    hydrateXpVariantCodes: Retool.useEventCallback({
      name: 'hydrateXpVariantCodes',
    }),
    createMetaGameInstance: Retool.useEventCallback({
      name: 'createMetaGameInstance',
    }),
    deleteMetaGameInstance: Retool.useEventCallback({
      name: 'deleteMetaGameInstance',
    }),
    fetchMetaGameTemplatePicker: Retool.useEventCallback({
      name: 'fetchMetaGameTemplatePicker',
    }),
  }
}

/** Retool numeric states can briefly yield expression objects; keep UI stable. */
function finiteNumber(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0
}
