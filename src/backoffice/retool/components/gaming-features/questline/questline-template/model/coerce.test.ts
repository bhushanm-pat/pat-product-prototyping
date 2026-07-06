import { describe, expect, it } from 'vitest'

import { coerceLoadedTemplate } from './types'

describe('coerceLoadedTemplate', () => {
  it('coerces Retool boolean-like template flags', () => {
    const template = coerceLoadedTemplate({
      templateCode: 'questline-a',
      active: 'true',
      test: 'off',
      time_limited: 1,
      opt_in_required: 'false',
    })

    expect(template).toMatchObject({
      active: true,
      test: false,
      timeLimited: true,
      optInRequired: false,
    })
  })
})
