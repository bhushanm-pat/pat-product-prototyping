import { describe, expect, it } from 'vitest'
import { MOCK_OFFER_TEMPLATES, MOCK_OFFER_TRIGGERS } from '@/backoffice/data'
import type { OfferRewardTrigger, OfferTemplate } from '@/backoffice/data/account/paymentTypes'
import {
  DEFAULT_OFFER_TEMPLATE_FILTERS,
  DEFAULT_OFFER_TRIGGER_FILTERS,
  filterOfferTemplates,
  filterOfferTriggers,
  getOfferRewardTriggerRows,
  getOfferTemplateRows,
  getPendingOfferTemplates,
} from '@/backoffice/components/pages/payment/view-models/offerTemplatesViewModel'

const first = <T>(values: T[], name: string): T => {
  const value = values[0]
  if (value === undefined) throw new Error(`Missing fixture: ${name}`)
  return value
}

const baseTemplate = first(MOCK_OFFER_TEMPLATES, 'offerTemplate')
const baseTrigger = first(MOCK_OFFER_TRIGGERS, 'offerTrigger')

const makeTemplate = (overrides: Partial<OfferTemplate>): OfferTemplate => ({
  ...baseTemplate,
  ...overrides,
})

const makeTrigger = (overrides: Partial<OfferRewardTrigger>): OfferRewardTrigger => ({
  ...baseTrigger,
  ...overrides,
})

describe('offerTemplatesViewModel', () => {
  it('filters offer templates by type, status, active state, and trimmed search', () => {
    const templates = [
      makeTemplate({
        id: 1,
        code: 'welcome_10',
        title: 'Welcome Ten',
        type: 'welcome',
        active: true,
        approvalStatus: 'approved',
      }),
      makeTemplate({
        id: 2,
        code: 'vip_20',
        title: 'VIP Twenty',
        type: 'vip',
        active: false,
        approvalStatus: 'draft',
      }),
    ]

    expect(
      filterOfferTemplates(templates, {
        ...DEFAULT_OFFER_TEMPLATE_FILTERS,
        type: 'welcome',
        status: 'approved',
        active: 'true',
        search: ' ten ',
      }).map((template) => template.id),
    ).toEqual([1])
  })

  it('returns only templates pending approval', () => {
    const templates = [
      makeTemplate({ id: 1, approvalStatus: 'approved' }),
      makeTemplate({ id: 2, approvalStatus: 'sent_for_approval' }),
      makeTemplate({ id: 3, approvalStatus: 'sent_for_approval' }),
    ]

    expect(getPendingOfferTemplates(templates).map((template) => template.id)).toEqual([2, 3])
  })

  it('builds display rows for offer template tables', () => {
    const rows = getOfferTemplateRows(
      [
        makeTemplate({
          id: 77,
          code: 'vip_long',
          title: 'VIP offer title long enough to require approval table truncation',
          type: 'vip',
          price: 19.5,
          goldAmount: 125000,
          sweepstakeAmount: 12.5,
          active: false,
          approvalStatus: 'sent_for_approval',
          priority: 9,
          creator: null,
        }),
      ],
      35,
    )

    expect(rows).toEqual([
      {
        id: '77',
        code: 'vip_long',
        title: 'VIP offer title long enough to requ...',
        type: { variant: 'warning', label: 'VIP' },
        price: '$19.50',
        goldAmount: '125,000',
        scAmount: '12.5',
        active: { variant: 'secondary', label: 'Inactive' },
        status: { variant: 'warning', label: 'Pending' },
        priority: '9',
        creator: 'Unknown',
      },
    ])
  })

  it('filters offer triggers by type and active state', () => {
    const triggers = [
      makeTrigger({ id: 1, triggerType: 'first_purchase', active: true }),
      makeTrigger({ id: 2, triggerType: 'birthday', active: false }),
    ]

    expect(
      filterOfferTriggers(triggers, {
        ...DEFAULT_OFFER_TRIGGER_FILTERS,
        triggerType: 'birthday',
        active: 'false',
      }).map((trigger) => trigger.id),
    ).toEqual([2])
  })

  it('builds display rows for offer reward triggers', () => {
    const rows = getOfferRewardTriggerRows([
      makeTrigger({
        id: 14,
        offerId: 99,
        code: 'reward_birthday',
        triggerType: 'vip_level_up',
        durationMinutes: null,
        purchaseCount: 3,
        active: true,
      }),
    ])

    expect(rows).toEqual([
      {
        id: '14',
        offerId: '99',
        code: 'reward_birthday',
        triggerType: 'Vip Level Up',
        duration: '-',
        purchaseCount: '3',
        active: { variant: 'success', label: 'Active' },
      },
    ])
  })
})
