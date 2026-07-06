import { describe, expect, it } from 'vitest'
import type { TranslationWorkflowState } from '@/backoffice/data/loyalty/translationShared'
import {
  buildFieldTranslationLanguageModel,
  buildFieldTranslationSaveResult,
  buildInitialFieldTranslationModalState,
  changedLanguageIds,
  fieldValue,
  lengthHint,
  liveOnlyState,
  statusClasses,
  statusCopy,
  validationError,
} from '@/backoffice/components/pages/FieldTranslationButton.model'

const NOW = '2026-05-21T13:00:00.000Z'

function state(overrides: Partial<TranslationWorkflowState> = {}): TranslationWorkflowState {
  return {
    status: 'live',
    live: {},
    submitted: null,
    submittedKeys: [],
    approvedAt: null,
    submittedAt: null,
    ...overrides,
  }
}

describe('FieldTranslationButton model', () => {
  it('builds live-only workflow state for adapters without approval state', () => {
    expect(liveOnlyState({ key: 'value' })).toEqual({
      status: 'live',
      live: { key: 'value' },
      submitted: null,
      submittedKeys: [],
      approvedAt: null,
      submittedAt: null,
    })
    expect(liveOnlyState(null).live).toEqual({})
  })

  it('selects missing translation fields as empty strings', () => {
    expect(fieldValue({ keep: 'halten' }, 'missing')).toBe('')
    expect(fieldValue(null, 'missing')).toBe('')
  })

  it('prefers submitted values, including submitted deletions, when opening the modal', () => {
    const modalState = buildInitialFieldTranslationModalState(
      [
        {
          languageId: 'de',
          live: {
            keep: 'halten',
            'template.displayName': 'Altes Rad',
          },
          state: state({
            status: 'submitted',
            live: {
              keep: 'halten',
              'template.displayName': 'Altes Rad',
            },
            submitted: {
              keep: 'halten',
            },
            submittedKeys: ['template.displayName'],
            submittedAt: NOW,
          }),
        },
      ],
      'template.displayName',
    )

    expect(modalState.translations.de).toBe('')
    expect(modalState.translationStates.de?.submittedKeys).toEqual(['template.displayName'])
  })

  it('uses live values when only another field is submitted', () => {
    const modalState = buildInitialFieldTranslationModalState(
      [
        {
          languageId: 'de',
          live: {
            'template.displayName': 'Altes Rad',
          },
          state: state({
            status: 'submitted',
            live: {
              'template.displayName': 'Altes Rad',
            },
            submitted: {
              'template.displayName': 'Altes Rad',
              'template.displayTagline': 'Andere Änderung',
            },
            submittedKeys: ['template.displayTagline'],
            submittedAt: NOW,
          }),
        },
      ],
      'template.displayName',
    )

    expect(modalState.translations.de).toBe('Altes Rad')
  })

  it('marks submitted current fields and edited live fields as changed', () => {
    const unchangedLive = buildFieldTranslationLanguageModel({
      languageId: 'de',
      state: state({ live: { title: 'Altes Rad' } }),
      translationKey: 'title',
      value: 'Altes Rad',
    })
    const editedLive = buildFieldTranslationLanguageModel({
      languageId: 'fr',
      state: state({ live: { title: 'Ancienne roue' } }),
      translationKey: 'title',
      value: 'Roue des prix',
    })
    const submittedCurrent = buildFieldTranslationLanguageModel({
      languageId: 'fi',
      state: state({
        status: 'submitted',
        live: { title: 'Vanha pyora' },
        submitted: { title: 'Vanha pyora' },
        submittedKeys: ['title'],
      }),
      translationKey: 'title',
      value: 'Vanha pyora',
    })

    expect(changedLanguageIds([unchangedLive, editedLive, submittedCurrent])).toEqual(['fr', 'fi'])
    expect(unchangedLive.fieldStatus).toBe('live')
    expect(editedLive.fieldStatus).toBe('ready')
    expect(submittedCurrent.fieldStatus).toBe('submitted')
  })

  it('validates URL translations as http or https only', () => {
    expect([
      validationError('https://cdn.example.com/en.png', '', true),
      validationError('https://cdn.example.com/en.png', 'http://cdn.example.com/de.png', true),
      validationError('https://cdn.example.com/en.png', 'https://cdn.example.com/de.png', true),
      validationError('https://cdn.example.com/en.png', 'ftp://cdn.example.com/de.png', true),
      validationError('https://cdn.example.com/en.png', 'not-a-url', true),
    ]).toEqual([
      undefined,
      undefined,
      undefined,
      'Must be a valid http or https URL',
      'Must be a valid http or https URL',
    ])
  })

  it('enforces the translation length limit as max source length tripled or 200', () => {
    expect([
      validationError('Small Icon', 'x'.repeat(200), false),
      validationError('Small Icon', 'x'.repeat(201), false),
      validationError('x'.repeat(100), 'y'.repeat(300), false),
      validationError('x'.repeat(100), 'y'.repeat(301), false),
    ]).toEqual([undefined, 'Exceeds maximum length (201/200)', undefined, 'Exceeds maximum length (301/300)'])
  })

  it('returns length hints for non-empty non-URL values', () => {
    expect([
      lengthHint('', 'abc'),
      lengthHint('Prize Wheel', 'Gewinnrad'),
      lengthHint('Spin', 'Drehen zum Gewinnen'),
      lengthHint('Spin', ''),
    ]).toEqual(['3 chars', '9 chars', '19 chars - 475% of source length; may not fit UI', undefined])
  })

  it('builds submit entries from submitted state so pending deletions on other fields survive', () => {
    const result = buildFieldTranslationSaveResult({
      action: 'submit',
      state: state({
        status: 'submitted',
        live: {
          'template.displayName': 'Altes Rad',
          'template.displayTagline': 'Drehen zum Gewinnen',
        },
        submitted: {
          'template.displayTagline': 'Drehen zum Gewinnen',
        },
        submittedKeys: ['template.displayName'],
        submittedAt: NOW,
      }),
      translationKey: 'template.displayTagline',
      value: 'Neuer Slogan',
      now: NOW,
    })

    expect(result.entries).toEqual({
      'template.displayTagline': 'Neuer Slogan',
    })
    expect(result.nextState).toEqual({
      status: 'submitted',
      live: {
        'template.displayName': 'Altes Rad',
        'template.displayTagline': 'Drehen zum Gewinnen',
      },
      submitted: {
        'template.displayTagline': 'Neuer Slogan',
      },
      submittedKeys: ['template.displayName', 'template.displayTagline'],
      approvedAt: null,
      submittedAt: NOW,
    })
  })

  it('builds submit entries as deletions when the current value is blank', () => {
    const result = buildFieldTranslationSaveResult({
      action: 'submit',
      state: state({
        live: {
          keep: 'halten',
          title: 'Altes Rad',
        },
      }),
      translationKey: 'title',
      value: '   ',
      now: NOW,
    })

    expect(result.entries).toEqual({ keep: 'halten' })
    expect(result.nextState.submittedKeys).toEqual(['title'])
  })

  it('builds approve entries and removes only the current submitted key and submitted value', () => {
    const result = buildFieldTranslationSaveResult({
      action: 'approve',
      state: state({
        status: 'submitted',
        live: {
          title: 'Altes Rad',
          tagline: 'Drehen zum Gewinnen',
        },
        submitted: {
          title: 'Gewinnrad',
          tagline: 'Neuer Slogan',
        },
        submittedKeys: ['title', 'tagline'],
        submittedAt: NOW,
      }),
      translationKey: 'title',
      value: 'Gewinnrad live',
      now: NOW,
    })

    expect(result.entries).toEqual({
      title: 'Gewinnrad live',
      tagline: 'Drehen zum Gewinnen',
    })
    expect(result.nextState).toEqual({
      status: 'submitted',
      live: {
        title: 'Gewinnrad live',
        tagline: 'Drehen zum Gewinnen',
      },
      submitted: {
        tagline: 'Neuer Slogan',
      },
      submittedKeys: ['tagline'],
      approvedAt: NOW,
      submittedAt: NOW,
    })
  })

  it('builds approve entries for submitted deletions', () => {
    const result = buildFieldTranslationSaveResult({
      action: 'approve',
      state: state({
        status: 'submitted',
        live: {
          keep: 'halten',
          title: 'Altes Rad',
        },
        submitted: {
          keep: 'halten',
        },
        submittedKeys: ['title'],
        submittedAt: NOW,
      }),
      translationKey: 'title',
      value: '',
      now: NOW,
    })

    expect(result.entries).toEqual({ keep: 'halten' })
    expect(result.nextState).toEqual({
      status: 'live',
      live: { keep: 'halten' },
      submitted: null,
      submittedKeys: [],
      approvedAt: NOW,
      submittedAt: null,
    })
  })

  it('returns status copy and classes', () => {
    expect(statusCopy('live')).toBe('Live')
    expect(statusCopy('ready')).toBe('Ready for approval')
    expect(statusCopy('submitted')).toBe('Submitted for approval')
    expect(statusClasses('live')).toContain('text-bo-success')
    expect(statusClasses('ready')).toContain('text-bo-info-600')
    expect(statusClasses('submitted')).toContain('text-bo-amber-500')
  })
})
