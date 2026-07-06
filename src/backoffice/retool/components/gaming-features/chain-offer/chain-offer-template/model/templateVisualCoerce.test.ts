import { describe, expect, it } from 'vitest'

import { coerceDynamicFigmaTheme, coerceFigmaTheme, coerceMapType, coercePlacement } from './templateVisualCoerce'

describe('chain-offer template visual coercion', () => {
  it('coerces dynamic Figma embeds and Figma config JSON without dropping header states', () => {
    expect({
      dynamic: coerceDynamicFigmaTheme({
        configJson: 42,
        backgroundImage: '/background.webp',
        headerImages: { active: '/active.webp', success: null, fail: '/fail.webp' },
      }),
      figma: coerceFigmaTheme({
        configJson: { positions: [{ id: 'item-1', x: 10 }] },
        backgroundImage: 12,
        headerImages: { active: '/active.webp', success: '/success.webp', fail: 7 },
      }),
    }).toEqual({
      dynamic: {
        configJson: '',
        backgroundImage: '/background.webp',
        headerImages: { active: '/active.webp', success: null, fail: '/fail.webp' },
      },
      figma: {
        configJson: '{\n  "positions": [\n    {\n      "id": "item-1",\n      "x": 10\n    }\n  ]\n}',
        backgroundImage: null,
        headerImages: { active: '/active.webp', success: '/success.webp', fail: null },
      },
    })
  })

  it('coerces map type params and placements to editor-safe defaults', () => {
    expect({
      mapType: coerceMapType({
        code: 'list',
        params: {
          mapListHeader: { stringValue: 'Daily chain' },
          mapListItemBackgrounds: { listValue: ['/a.webp', 4, '/b.webp'] },
        },
      }),
      placement: coercePlacement({
        placementTypeId: '42.7',
        placementTypeThemeId: 'bad',
      }),
    }).toEqual({
      mapType: {
        code: 'list',
        params: {
          mapListHeader: { stringValue: 'Daily chain' },
          mapListItemBackgrounds: { listValue: ['/a.webp', '/b.webp'] },
        },
      },
      placement: {
        placementTypeId: 42,
        placementTypeThemeId: null,
      },
    })
  })
})
