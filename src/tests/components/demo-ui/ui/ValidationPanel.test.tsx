import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import {
  ErrorListBanner,
  ValidationPanel,
  type ValidationIssue,
} from '@/demo-ui/components/ui/feedback/diagnostics/ValidationPanel'

vi.mock('@/demo-ui/lib/audio/SoundManager', () => ({
  soundManager: {
    playClick: vi.fn(),
    playHover: vi.fn(),
    playSnap: vi.fn(),
    init: vi.fn(),
    setSoundEnabled: vi.fn(),
    isSoundEnabled: vi.fn(() => false),
  },
}))

const missingRewardIssue: ValidationIssue = {
  category: 'Rewards',
  id: 'missing-reward',
  message: 'Add at least one reward.',
  severity: 'error',
}

const shortDurationIssue: ValidationIssue = {
  category: 'Timing',
  id: 'short-duration',
  message: 'Duration is short for a presentation demo.',
  severity: 'warning',
}

const issues: ValidationIssue[] = [missingRewardIssue, shortDurationIssue]

describe('ValidationPanel', () => {
  it('renders no panel for empty issues unless empty copy is supplied', () => {
    const view = render(<ValidationPanel issues={[]} testId='validation' title='Validation' />)

    expect(screen.queryByTestId('validation')).toBeNull()

    view.rerender(<ValidationPanel emptyMessage='No issues.' issues={[]} testId='validation' title='Validation' />)

    expect(screen.getByTestId('validation')).toHaveAttribute('role', 'status')
    expect(screen.getAllByRole('status')).toHaveLength(1)
    expect(screen.getByText('No issues.')).toBeInTheDocument()
  })

  it('summarizes issues and preserves list semantics with actions', () => {
    const handleSelect = vi.fn()

    render(
      <ValidationPanel
        issues={[
          {
            ...missingRewardIssue,
            action: {
              label: 'Fix',
              onSelect: handleSelect,
              tooltip: 'Open reward settings.',
            },
          },
          shortDurationIssue,
        ]}
        testId='validation'
        title='Simulator validation'
      />,
    )

    expect(screen.getByTestId('validation-summary-error')).toHaveTextContent('1 error')
    expect(screen.getByTestId('validation-summary-warning')).toHaveTextContent('1 warning')
    expect(screen.getByTestId('validation-summary-categories')).toHaveTextContent('2 categories')
    expect(screen.getByTestId('validation-summary-category-rewards')).toHaveTextContent('Rewards: 1')

    const row = screen.getByTestId('validation-issue-missing-reward')
    expect(row).toHaveAttribute('aria-posinset', '1')
    expect(row).toHaveAttribute('aria-setsize', '2')
    expect(row).toHaveAttribute('data-severity', 'error')
    expect(screen.getByTestId('validation-list')).toHaveAttribute('aria-label', 'Simulator validation issues')

    fireEvent.click(screen.getByTestId('validation-issue-missing-reward-action'))

    expect(handleSelect).toHaveBeenCalledTimes(1)
  })

  it('filters issues by severity and reports hidden issue pressure', () => {
    render(<ValidationPanel filtersEnabled issues={issues} testId='validation' title='Simulator validation' />)

    fireEvent.change(screen.getByTestId('validation-severity-filter'), { target: { value: 'warning' } })

    expect(screen.queryByTestId('validation-issue-missing-reward')).toBeNull()
    expect(screen.getByTestId('validation-issue-short-duration')).toBeInTheDocument()
    expect(screen.getByTestId('validation-hidden-summary')).toHaveTextContent('1 error hidden by filters.')
  })

  it('keeps duplicate issue ids independent when filters hide one of them', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})

    render(
      <ValidationPanel
        filtersEnabled
        issues={[
          { ...missingRewardIssue, id: 'shared-id' },
          { ...shortDurationIssue, id: 'shared-id' },
        ]}
        testId='validation'
        title='Simulator validation'
      />,
    )

    fireEvent.change(screen.getByTestId('validation-severity-filter'), { target: { value: 'warning' } })

    expect(screen.queryByText('Add at least one reward.')).not.toBeInTheDocument()
    expect(screen.getByText('Duration is short for a presentation demo.')).toBeInTheDocument()
    expect(screen.getByTestId('validation-hidden-summary')).toHaveTextContent('1 error hidden by filters.')
    expect(consoleError.mock.calls.flat().map(String).join('\n')).not.toContain(
      'Encountered two children with the same key',
    )
  })

  it('resets stale category filters before applying them to changed issue sets', () => {
    const view = render(
      <ValidationPanel filtersEnabled issues={issues} testId='validation' title='Simulator validation' />,
    )

    fireEvent.change(screen.getByTestId('validation-category-filter'), { target: { value: 'Rewards' } })
    expect(screen.getByTestId('validation-issue-missing-reward')).toBeInTheDocument()
    expect(screen.queryByTestId('validation-issue-short-duration')).toBeNull()

    view.rerender(
      <ValidationPanel filtersEnabled issues={[shortDurationIssue]} testId='validation' title='Simulator validation' />,
    )

    expect(screen.getByTestId('validation-category-filter')).toHaveValue('all')
    expect(screen.getByTestId('validation-issue-short-duration')).toBeInTheDocument()
    expect(screen.queryByTestId('validation-empty-filtered')).toBeNull()
  })

  it('keeps existing string-error banners on the validation panel path', () => {
    render(
      <ErrorListBanner
        data-testid='chainoffer-errors'
        errors={['Select at least one reward.']}
        title='Offer setup issues'
      />,
    )

    expect(screen.getByTestId('chainoffer-errors-summary-error')).toHaveTextContent('1 error')
    expect(screen.getByTestId('chainoffer-errors-issue-select-at-least-one-reward-0')).toHaveAttribute(
      'data-severity',
      'error',
    )
  })
})
