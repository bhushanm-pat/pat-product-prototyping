import { describe, expect, it } from 'vitest'
import { getTemplateAssignDisabledReason } from './ChainOffersTab.model'

const NOW = Date.parse('2026-06-10T12:00:00.000Z')

describe('ChainOffersTab model', () => {
  it('returns assignment blockers for missing and inactive templates', () => {
    expect(getTemplateAssignDisabledReason('', undefined, NOW)).toBeNull()
    expect(getTemplateAssignDisabledReason('starter', undefined, NOW)).toBe(
      'Selected chain offer template is no longer available.',
    )
    expect(getTemplateAssignDisabledReason('starter', { is_active: 'false' }, NOW)).toBe('Template is inactive.')
  })

  it('blocks test templates for non-internal accounts', () => {
    expect(getTemplateAssignDisabledReason('test-offer', { is_test: true, is_account_internal: false }, NOW)).toBe(
      'Test template requires an internal account.',
    )
    expect(getTemplateAssignDisabledReason('test-offer', { isTest: 'true', isAccountInternal: 'true' }, NOW)).toBeNull()
    expect(getTemplateAssignDisabledReason('test-offer', { is_test: 'on', is_account_internal: 1 }, NOW)).toBeNull()
  })

  it('evaluates time-limited windows from an injected clock', () => {
    expect(
      getTemplateAssignDisabledReason(
        'future',
        {
          is_time_limited: true,
          available_from: '2026-06-11T00:00:00.000Z',
          available_to: '2026-06-12T00:00:00.000Z',
        },
        NOW,
      ),
    ).toBe('Template is not active yet.')
    expect(
      getTemplateAssignDisabledReason(
        'expired',
        {
          isTimeLimited: 'true',
          availableFrom: '2026-06-08T00:00:00.000Z',
          availableTo: '2026-06-09T00:00:00.000Z',
        },
        NOW,
      ),
    ).toBe('Template has expired.')
    expect(
      getTemplateAssignDisabledReason(
        'live',
        {
          is_time_limited: true,
          available_from: '2026-06-08T00:00:00.000Z',
          available_to: '2026-06-12T00:00:00.000Z',
        },
        NOW,
      ),
    ).toBeNull()
  })
})
