import { describe, expect, it } from 'vitest'
import { generateMockUuid } from '@/backoffice/components/pages/instant-offers/instantOfferEditorModel'

describe('instantOfferEditorModel', () => {
  it('uses crypto UUIDs when available', () => {
    expect(generateMockUuid({ randomUUID: () => 'crypto-generated-id' })).toBe('crypto-generated-id')
  })

  it('falls back to deterministic UUID-shaped IDs without ambient randomness', () => {
    expect(generateMockUuid({ randomUUID: null, now: () => 0x12345678, sequence: 0x2a })).toBe(
      '5678002a-1234-4000-a02a-345678002a2a',
    )
  })
})
