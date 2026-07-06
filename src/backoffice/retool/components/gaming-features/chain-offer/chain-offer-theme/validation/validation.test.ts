import { describe, expect, it } from 'vitest'

import { EMPTY_THEME } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-theme/model/types'
import { validateTheme } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-theme/validation/validation'

describe('validateTheme', () => {
  it('requires positions JSON to be an object with every root Figma field', () => {
    expect(validateTheme({ ...EMPTY_THEME, positionsJson: '[]' }).positionsJson).toBe(
      'JSON must contain: frameSize, timer, offers, buttons',
    )
    expect(
      validateTheme({ ...EMPTY_THEME, positionsJson: '{"frameSize":{},"timer":{},"offers":[]}' }).positionsJson,
    ).toBe('JSON must contain: frameSize, timer, offers, buttons')
    expect(
      validateTheme({
        ...EMPTY_THEME,
        positionsJson: '{"frameSize":{},"timer":{},"offers":[],"buttons":{}}',
      }).positionsJson,
    ).toBeNull()
  })
})
