import { describe, expect, it } from 'vitest'
import { buildQuestlineCreatePayload, questlineGuardHint, questlineUnavailableReason } from './QuestlinesTab.model'

const NOW = Date.parse('2026-06-10T12:00:00.000Z')

describe('QuestlinesTab model', () => {
  it('builds create payloads from UUID template codes and positive ids', () => {
    expect(
      buildQuestlineCreatePayload(
        101,
        {
          id: '42',
          code: '9a3f62d2-9d9a-4e8b-9e71-d763ca1a7455',
        },
        {
          availableFrom: '2026-06-10T15:00:00.000Z',
          overwriteExistingInstance: true,
        },
      ),
    ).toEqual({
      accountId: 101,
      availableFrom: '2026-06-10T15:00:00.000Z',
      overwriteExistingInstance: true,
      questlineTemplateCode: '9a3f62d2-9d9a-4e8b-9e71-d763ca1a7455',
      questlineTemplateId: 42,
    })
    expect(
      buildQuestlineCreatePayload(
        101,
        { id: 'bad', code: 'not-a-uuid' },
        {
          availableFrom: null,
          overwriteExistingInstance: false,
        },
      ),
    ).toEqual({
      accountId: 101,
      availableFrom: null,
      overwriteExistingInstance: false,
    })
  })

  it('returns deterministic assignment blockers for time-limited templates', () => {
    expect(
      questlineUnavailableReason(
        {
          time_limited: true,
          start_at: '2026-06-11T00:00:00.000Z',
          end_at: '2026-06-12T00:00:00.000Z',
        },
        NOW,
      ),
    ).toBe('Template not yet active (starts at 2026-06-11T00:00:00.000Z)')
    expect(
      questlineUnavailableReason(
        {
          timeLimited: '1',
          startAt: '2026-06-08T00:00:00.000Z',
          availableTo: '2026-06-09T00:00:00.000Z',
        },
        NOW,
      ),
    ).toBe('Template expired (ended at 2026-06-09T00:00:00.000Z)')
    expect(
      questlineUnavailableReason(
        {
          time_limited: true,
          start_at: '2026-06-08T00:00:00.000Z',
          end_at: '2026-06-12T00:00:00.000Z',
        },
        NOW,
      ),
    ).toBeNull()
  })

  it('builds guard hints from opt-in flags and account restrictions', () => {
    expect(questlineGuardHint({ opt_in_required: '1' }, ['no_purchase', 'other'])).toBe(
      'Opt-in required: prod limits assignment to internal accounts. Restricted: no_purchase',
    )
    expect(questlineGuardHint({ optInRequired: false }, [])).toBeNull()
  })
})
