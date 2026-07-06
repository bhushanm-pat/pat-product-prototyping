import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { PrizePreview } from '@/demo-ui/components/sections/randomreward-simulator/PrizePreview'

describe('PrizePreview', () => {
  it('keeps the icon decorative while exposing the prize label as text', () => {
    render(<PrizePreview prize={{ amount: 1000, isWon: true, label: '1,000 GC', type: 'GC' }} theme='default' />)

    expect(screen.getByText('1,000 GC')).toBeInTheDocument()
    expect(screen.getByTestId('prize-preview-icon')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByTestId('prize-preview-icon')).toHaveAttribute('alt', '')
  })
})
