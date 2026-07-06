import { describe, expect, it } from 'vitest'

import {
  EMPTY_TEMPLATE,
  type ChainOfferItem,
  type ChainOfferTemplate,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/model/types'
import { validateTemplate } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/validation/validation'

const FIGMA_MAP_TYPES = [{ id: 1, code: 'legacy-figma', name: 'Legacy Figma', feature_key: 'figma' }]

const BASE_ITEM: ChainOfferItem = {
  id: null,
  code: null,
  position: 1,
  name: 'Step 1',
  type: 'FREE',
  displayTagline: null,
  displayTitle: null,
  displayDescription: null,
  backgroundImageUrl: null,
  smallOpenIconUrl: null,
  largeOpenIconUrl: null,
  smallDoneIconUrl: null,
  largeDoneIconUrl: null,
  images: null,
  buttonImages: null,
  content: [],
  rewardCodes: [],
  draftRewards: [],
}

function templateWithConfig(configJson: string): ChainOfferTemplate {
  return {
    ...EMPTY_TEMPLATE,
    mapType: { code: 'legacy-figma', params: null },
    items: [BASE_ITEM],
    figmaTheme: {
      configJson,
      backgroundImage: 'https://cdn.example.com/background.png',
      headerImages: {
        active: 'https://cdn.example.com/active.png',
        success: 'https://cdn.example.com/success.png',
        fail: 'https://cdn.example.com/fail.png',
      },
    },
  }
}

describe('chain-offer Figma validation', () => {
  it('keeps malformed root JSON on the required-field path', () => {
    expect(validateTemplate(templateWithConfig('[]'), { mapTypes: FIGMA_MAP_TYPES }).figmaTheme).toBe(
      'Positions JSON is missing required fields: frameSize, timer, offers, buttons',
    )
  })

  it('reports offer-key mismatches after structural validation passes', () => {
    const configJson = JSON.stringify({
      frameSize: { width: 320, height: 640 },
      timer: { position: { x: 10, y: 12 } },
      offers: [{ offerKey: 'Step 1', stateBounds: { Locked: { x: 0, y: 0, width: 10, height: 10 } } }],
      buttons: [{ offerKey: 'Step 2', position: { x: 1, y: 2 } }],
    })

    expect(validateTemplate(templateWithConfig(configJson), { mapTypes: FIGMA_MAP_TYPES }).figmaTheme).toBe(
      'Positions JSON validation failed: "offerKey" values in buttons array must match map item names exactly. Missing in buttons: "Step 1". Unexpected in buttons: "Step 2". Item names: [Step 1]',
    )
  })
})
