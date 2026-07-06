import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { ErrorDisplay } from '@/demo-ui/components/ui/feedback/ErrorDisplay'

describe('ErrorDisplay', () => {
  it('renders a non-submit action button and calls the provided action', () => {
    const onAction = vi.fn()

    render(<ErrorDisplay actionLabel='Try again' onAction={onAction} title='Preview failed' message='Bad state' />)

    expect(screen.getByRole('alert')).toHaveTextContent('Preview failed')
    expect(screen.getByRole('alert')).toHaveAttribute('aria-live', 'assertive')

    const action = screen.getByRole('button', { name: 'Try again' })
    expect(action).toHaveAttribute('type', 'button')

    fireEvent.click(action)

    expect(onAction).toHaveBeenCalledOnce()
  })
})
