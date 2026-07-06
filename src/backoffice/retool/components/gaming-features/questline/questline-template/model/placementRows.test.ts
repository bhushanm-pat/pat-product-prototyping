import { describe, expect, it } from 'vitest'

import type { PlacementCatalogRow } from '@/backoffice/retool/components/gaming-features/questline/questline-template/bridge/retoolBridge'
import { buildPlacementRows } from './placementRows'

describe('placementRows', () => {
  it('falls back unknown catalog placement types to home icon rows', () => {
    const rows = buildPlacementRows(
      [
        {
          featureId: '',
          name: '',
          placementTemplateId: 42,
          themes: [],
          type: 'REMOVED_PLACEMENT',
        } satisfies PlacementCatalogRow,
      ],
      [],
    )

    expect(rows).toEqual([
      {
        activeIndex: -1,
        activePlacement: undefined,
        catalogThemes: ['default'],
        featureId: null,
        name: 'Home icon',
        placementTemplateId: 42,
        type: 'HOME_ICON',
        unknown: false,
      },
    ])
  })

  it('unwraps aggregate placement template payloads with SQL string ids', () => {
    const rows = buildPlacementRows(
      [
        {
          placement_templates: [
            {
              featureId: 'quest-dock',
              id: '7',
              name: 'Quest dock',
              themes: ['default', '', 'event'],
              type: 'HOME_CENTER_STAGE',
            },
          ],
        },
      ],
      [],
    )

    expect(rows).toEqual([
      {
        activeIndex: -1,
        activePlacement: undefined,
        catalogThemes: ['default', 'event'],
        featureId: 'quest-dock',
        name: 'Quest dock',
        placementTemplateId: 7,
        type: 'HOME_CENTER_STAGE',
        unknown: false,
      },
    ])
  })
})
