import { describe, expect, it } from 'vitest'

import { coerceChainOfferInstanceRow } from './rows'

describe('coerceChainOfferInstanceRow', () => {
  it('coerces prod snake_case rows', () => {
    expect(
      coerceChainOfferInstanceRow({
        id: '101',
        code: 'co-inst-101',
        status: 'assigned',
        account_id: '42',
        remote_id: 9001,
        offer_chain_template_id: '7',
        template_name: 'Starter Chain',
        map_item_id: '3',
        available_from: '2026-06-01T00:00:00.000Z',
        expires_at: '2026-06-07T00:00:00.000Z',
        created_at: '2026-05-31T00:00:00.000Z',
        modified_at: '2026-06-01T01:00:00.000Z',
      }),
    ).toEqual({
      id: 101,
      code: 'co-inst-101',
      status: 'assigned',
      accountId: 42,
      remoteId: '9001',
      templateId: 7,
      templateName: 'Starter Chain',
      mapItemId: 3,
      availableFrom: '2026-06-01T00:00:00.000Z',
      expiresAt: '2026-06-07T00:00:00.000Z',
      createdAt: '2026-05-31T00:00:00.000Z',
      modifiedAt: '2026-06-01T01:00:00.000Z',
    })
  })

  it('prefers camelCase fields when present', () => {
    expect(
      coerceChainOfferInstanceRow({
        id: 102,
        code: 'co-inst-102',
        status: 'completed',
        accountId: 42,
        account_id: 99,
        remoteId: 'remote-102',
        remote_id: 'remote-old',
        templateId: 8,
        offer_chain_template_id: 9,
        templateName: 'Camel Chain',
        template_name: 'Snake Chain',
        mapItemId: null,
        map_item_id: 3,
        availableFrom: '',
        available_from: '2026-06-01T00:00:00.000Z',
        expiresAt: null,
        expires_at: '2026-06-07T00:00:00.000Z',
        createdAt: '2026-05-31T00:00:00.000Z',
        created_at: 'old',
        modifiedAt: '2026-06-01T01:00:00.000Z',
        modified_at: 'old',
      }),
    ).toMatchObject({
      accountId: 42,
      remoteId: 'remote-102',
      templateId: 8,
      templateName: 'Camel Chain',
      mapItemId: 3,
      availableFrom: '',
      expiresAt: '2026-06-07T00:00:00.000Z',
      createdAt: '2026-05-31T00:00:00.000Z',
      modifiedAt: '2026-06-01T01:00:00.000Z',
    })
  })

  it('drops malformed rows without required string identity fields', () => {
    expect(coerceChainOfferInstanceRow({ id: 1, code: 'co-inst-1' })).toBeNull()
    expect(coerceChainOfferInstanceRow([{ id: 1, code: 'co-inst-1', status: 'assigned' }])).toBeNull()
  })
})
