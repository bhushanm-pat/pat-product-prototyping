import type { RetoolEvents, RetoolInputs } from './retoolBridge'

/** Generic account-feature row shape from Retool SQL queries. */
export type FeatureRow = Record<string, unknown>

/** Template row shape with id/code/name fields used by picker controls. */
export interface TemplateOptionRow extends FeatureRow {
  id?: number | string
  code?: string
  name?: string
  displayName?: string
}

/** AccountFeatures Retool event payload. */
export type AccountFeaturePayload = Record<string, unknown>

/** Shared tab props mirroring prod AccountFeatures operation sections. */
export interface AccountFeaturesTabProps {
  inputs: RetoolInputs
  emit: (payload: AccountFeaturePayload, event: () => void) => void
  setXpLogsParams: (payload: AccountFeaturePayload) => void
  disabled: boolean
  events: RetoolEvents
}
