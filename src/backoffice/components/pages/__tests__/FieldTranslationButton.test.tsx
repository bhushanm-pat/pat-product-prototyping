import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { FieldTranslationButton } from '../FieldTranslationButton'
import type { TranslationWorkflowState } from '@/backoffice/data/loyalty/translationShared'

describe('FieldTranslationButton', () => {
  it('sends changed languages for approval without dropping unrelated translations', () => {
    const translations: Record<string, Record<string, string>> = {
      de: {
        keep: 'halten',
        'template.displayName': 'Altes Rad',
      },
      fr: {
        keep: 'garder',
      },
      fi: {
        keep: 'pida',
        'template.displayName': 'Vanha pyora',
      },
      tlh: {},
    }

    const saveTranslation = vi.fn((languageId: string, entries: Record<string, string>) => {
      translations[languageId] = { ...entries }
    })

    render(
      <FieldTranslationButton
        entityKey='42'
        translationKey='template.displayName'
        label='Display Name'
        sourceValue='Prize Wheel'
        getTranslation={(languageId) => translations[languageId] ?? null}
        saveTranslation={saveTranslation}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Translate Display Name' }))

    expect(screen.getByText('English original')).toBeInTheDocument()
    expect(screen.getByText('Prize Wheel')).toBeInTheDocument()
    expect(screen.getByLabelText('German translation')).toHaveValue('Altes Rad')
    expect(screen.queryByText('German translation')).not.toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('German translation'), { target: { value: 'Gewinnrad' } })
    fireEvent.change(screen.getByLabelText('French translation'), { target: { value: 'Roue des prix' } })
    fireEvent.change(screen.getByLabelText('Finnish translation'), { target: { value: '' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send changes for approval' }))

    expect(saveTranslation).toHaveBeenCalledTimes(3)
    expect(saveTranslation).toHaveBeenCalledWith(
      'de',
      {
        keep: 'halten',
        'template.displayName': 'Gewinnrad',
      },
      'submit',
      'template.displayName',
    )
    expect(saveTranslation).toHaveBeenCalledWith(
      'fr',
      {
        keep: 'garder',
        'template.displayName': 'Roue des prix',
      },
      'submit',
      'template.displayName',
    )
    expect(saveTranslation).toHaveBeenCalledWith(
      'fi',
      {
        keep: 'pida',
      },
      'submit',
      'template.displayName',
    )
    expect(translations.de).toEqual({
      keep: 'halten',
      'template.displayName': 'Gewinnrad',
    })
    expect(translations.fr).toEqual({
      keep: 'garder',
      'template.displayName': 'Roue des prix',
    })
    expect(translations.fi).toEqual({
      keep: 'pida',
    })
    expect(translations.tlh).toEqual({})
  })

  it('shows live and submitted versions, then can approve the submitted version immediately', () => {
    const saveTranslation = vi.fn()

    render(
      <FieldTranslationButton
        entityKey='42'
        translationKey='template.displayName'
        label='Display Name'
        sourceValue='Prize Wheel'
        getTranslation={() => ({
          keep: 'halten',
          'template.displayName': 'Altes Rad',
        })}
        getTranslationState={(languageId): TranslationWorkflowState => ({
          status: languageId === 'de' ? 'submitted' : 'live',
          live:
            languageId === 'de'
              ? {
                  keep: 'halten',
                  'template.displayName': 'Altes Rad',
                }
              : {},
          submitted:
            languageId === 'de'
              ? {
                  keep: 'halten',
                  'template.displayName': 'Gewinnrad in Prüfung',
                }
              : null,
          submittedKeys: languageId === 'de' ? ['template.displayName'] : [],
          approvedAt: null,
          submittedAt: languageId === 'de' ? '2026-05-21T13:00:00.000Z' : null,
        })}
        saveTranslation={saveTranslation}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Translate Display Name' }))

    expect(screen.getByText('Submitted for approval')).toBeInTheDocument()
    expect(screen.getByText('Altes Rad')).toBeInTheDocument()
    expect(screen.getByLabelText('German submitted version')).toHaveValue('Gewinnrad in Prüfung')

    fireEvent.change(screen.getByLabelText('German submitted version'), { target: { value: 'Gewinnrad live' } })
    fireEvent.click(screen.getByRole('button', { name: 'Approve all changes' }))

    expect(saveTranslation).toHaveBeenCalledWith(
      'de',
      {
        keep: 'halten',
        'template.displayName': 'Gewinnrad live',
      },
      'approve',
      'template.displayName',
    )
  })

  it('keeps a submitted field deletion visible instead of falling back to the live value', () => {
    const saveTranslation = vi.fn()

    render(
      <FieldTranslationButton
        entityKey='42'
        translationKey='template.displayName'
        label='Display Name'
        sourceValue='Prize Wheel'
        getTranslation={() => ({
          keep: 'halten',
          'template.displayName': 'Altes Rad',
        })}
        getTranslationState={(languageId): TranslationWorkflowState => ({
          status: languageId === 'de' ? 'submitted' : 'live',
          live:
            languageId === 'de'
              ? {
                  keep: 'halten',
                  'template.displayName': 'Altes Rad',
                }
              : {},
          submitted:
            languageId === 'de'
              ? {
                  keep: 'halten',
                }
              : null,
          submittedKeys: languageId === 'de' ? ['template.displayName'] : [],
          approvedAt: null,
          submittedAt: languageId === 'de' ? '2026-05-21T13:00:00.000Z' : null,
        })}
        saveTranslation={saveTranslation}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Translate Display Name' }))

    expect(screen.getByText('Altes Rad')).toBeInTheDocument()
    expect(screen.getByLabelText('German submitted version')).toHaveValue('')

    fireEvent.click(screen.getByRole('button', { name: 'Approve all changes' }))

    expect(saveTranslation).toHaveBeenCalledWith(
      'de',
      {
        keep: 'halten',
      },
      'approve',
      'template.displayName',
    )
  })

  it('preserves a pending deletion on another field when submitting the current field', () => {
    const saveTranslation = vi.fn()

    render(
      <FieldTranslationButton
        entityKey='42'
        translationKey='template.displayTagline'
        label='Display Tagline'
        sourceValue='Spin to win'
        getTranslation={() => ({
          'template.displayName': 'Altes Rad',
          'template.displayTagline': 'Drehen zum Gewinnen',
        })}
        getTranslationState={(languageId): TranslationWorkflowState => ({
          status: languageId === 'de' ? 'submitted' : 'live',
          live:
            languageId === 'de'
              ? {
                  'template.displayName': 'Altes Rad',
                  'template.displayTagline': 'Drehen zum Gewinnen',
                }
              : {},
          submitted:
            languageId === 'de'
              ? {
                  'template.displayTagline': 'Drehen zum Gewinnen',
                }
              : null,
          submittedKeys: languageId === 'de' ? ['template.displayName'] : [],
          approvedAt: null,
          submittedAt: languageId === 'de' ? '2026-05-21T13:00:00.000Z' : null,
        })}
        saveTranslation={saveTranslation}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Translate Display Tagline' }))
    fireEvent.change(screen.getByLabelText('German translation'), { target: { value: 'Neuer Slogan' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send changes for approval' }))

    expect(saveTranslation).toHaveBeenCalledWith(
      'de',
      {
        'template.displayTagline': 'Neuer Slogan',
      },
      'submit',
      'template.displayTagline',
    )
  })

  it('does not show the current field as submitted when only another field is pending', () => {
    const saveTranslation = vi.fn()

    render(
      <FieldTranslationButton
        entityKey='42'
        translationKey='template.displayName'
        label='Display Name'
        sourceValue='Prize Wheel'
        getTranslation={() => ({
          'template.displayName': 'Altes Rad',
        })}
        getTranslationState={(languageId): TranslationWorkflowState => ({
          status: languageId === 'de' ? 'submitted' : 'live',
          live:
            languageId === 'de'
              ? {
                  'template.displayName': 'Altes Rad',
                }
              : {},
          submitted:
            languageId === 'de'
              ? {
                  'template.displayName': 'Altes Rad',
                  'template.displayTagline': 'Andere Änderung',
                }
              : null,
          submittedKeys: languageId === 'de' ? ['template.displayTagline'] : [],
          approvedAt: null,
          submittedAt: languageId === 'de' ? '2026-05-21T13:00:00.000Z' : null,
        })}
        saveTranslation={saveTranslation}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Translate Display Name' }))

    expect(screen.getByLabelText('German translation')).toHaveValue('Altes Rad')
    expect(screen.queryByText('Live now')).not.toBeInTheDocument()
    expect(screen.queryByText('Submitted for approval')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Send changes for approval' })).toBeDisabled()
  })

  it('marks edited live translations as ready for approval and can revert them to live', () => {
    const saveTranslation = vi.fn()

    render(
      <FieldTranslationButton
        entityKey='42'
        translationKey='template.displayName'
        label='Display Name'
        sourceValue='Prize Wheel'
        getTranslation={(languageId) =>
          languageId === 'de'
            ? {
                'template.displayName': 'Altes Rad',
              }
            : null
        }
        saveTranslation={saveTranslation}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Translate Display Name' }))

    expect(screen.queryByText('Ready for approval')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Send changes for approval' })).toBeDisabled()

    fireEvent.change(screen.getByLabelText('German translation'), { target: { value: 'Gewinnrad' } })

    expect(screen.getByText('Ready for approval')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Send changes for approval' })).toBeEnabled()

    fireEvent.click(screen.getByRole('button', { name: 'Revert German to live version' }))

    expect(screen.getByLabelText('German translation')).toHaveValue('Altes Rad')
    expect(screen.queryByText('Ready for approval')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Send changes for approval' })).toBeDisabled()
    expect(saveTranslation).not.toHaveBeenCalled()
  })

  it('blocks saving invalid URL translations while accepting http and https', () => {
    const saveTranslation = vi.fn()

    render(
      <FieldTranslationButton
        entityKey='42'
        translationKey='template.iconSmall'
        label='Small Icon'
        sourceValue='https://cdn.example.com/en.png'
        isUrl
        getTranslation={() => null}
        saveTranslation={saveTranslation}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Translate Small Icon' }))
    fireEvent.change(screen.getByLabelText('German translation'), {
      target: { value: 'http://cdn.example.com/de.png' },
    })

    expect(screen.getByRole('button', { name: 'Send changes for approval' })).toBeEnabled()

    fireEvent.change(screen.getByLabelText('German translation'), { target: { value: 'not-a-url' } })

    expect(screen.getByText('Must be a valid http or https URL')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Send changes for approval' })).toBeDisabled()

    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(saveTranslation).not.toHaveBeenCalled()
  })

  it('blocks saving overlength translations', () => {
    const saveTranslation = vi.fn()

    render(
      <FieldTranslationButton
        entityKey='42'
        translationKey='template.iconSmall'
        label='Small Icon'
        sourceValue='Small Icon'
        getTranslation={() => null}
        saveTranslation={saveTranslation}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Translate Small Icon' }))
    fireEvent.change(screen.getByLabelText('German translation'), { target: { value: 'x'.repeat(201) } })

    expect(screen.getByText(/Exceeds maximum length/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Send changes for approval' })).toBeDisabled()

    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(saveTranslation).not.toHaveBeenCalled()
  })
})
