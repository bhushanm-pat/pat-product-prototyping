import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { EmptyState } from '@/demo-ui/components/ui/feedback/EmptyState'

describe('EmptyState', () => {
  it('announces the empty state text while hiding decorative icon content', () => {
    render(
      <EmptyState
        data-testid='empty-demo'
        description='Save current state to reuse it later.'
        icon={<span>Decorative icon</span>}
        title='No saved scenarios'
      />,
    )

    expect(screen.getByRole('status')).toHaveTextContent('No saved scenarios')
    expect(screen.getByRole('status')).toHaveTextContent('Save current state to reuse it later.')
    expect(screen.getByTestId('empty-demo-icon')).toHaveAttribute('aria-hidden', 'true')
  })
})
