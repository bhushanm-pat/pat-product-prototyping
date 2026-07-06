/**
 * Lifecycle states an instance can carry — matches the prod
 * ApiOfferChainStatus enum (lowercase wire form). Source:
 * backend/uam-commons/.../offerchain.proto. Coerced loosely at the
 * Row status remains `string` below because the SQL layer enforces neither
 * casing nor enum membership and list columns intentionally render unknown
 * future values with a neutral badge.
 */
export type ChainOfferInstanceStatus = 'scheduled' | 'assigned' | 'completed' | 'expired' | 'retracted' | 'replaced'

/**
 * Row type for the ChainOfferInstances list — column subset of
 * `db/queries/chain_offer_instances_list.sql`. The SELECT preserves
 * camelCase keys prod's `GetChainOffersInstancesQuery` returns
 * (`accountId`, `templateId`, `templateName`, `mapItemId`,
 * `availableFrom`, `expiresAt`, `createdAt`, `modifiedAt`) plus
 * `remoteId` for the prod-parity column.
 */
export interface ChainOfferInstanceRow {
  id: number
  code: string
  status: string
  accountId: number
  remoteId: string | null
  templateId: number
  templateName: string
  mapItemId: number | null
  availableFrom: string | null
  expiresAt: string | null
  createdAt: string
  modifiedAt: string
}

/**
 * Filter shape — mirrors prod's `ChainOffersInstancesSearchToggle.js`
 * (`accountId`, `status`, `templateId`, `templateName`, `offerCode`,
 * created-range start/end). The SQL accepts `startDate`/`endDate`
 * keys; the form stores them as `startDate`/`endDate` strings.
 */
export interface ChainOfferInstancesFilters {
  accountId: string
  status: string
  templateId: string
  templateName: string
  offerCode: string
  startDate: string
  endDate: string
}
