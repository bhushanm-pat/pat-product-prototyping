import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { WinPurchaseView } from './WinPurchaseView'

const baseProps = {
  wheelData: {
    rewards: {
      backgrounds: { default: undefined },
      prizes: { texts: {} },
    },
  } as never,
  assets: { rewardsPrizeImages: {} } as never,
  scale: 1,
  buildTextStyle: () => ({}),
  buildBoxStyle: () => ({}),
  buttonText: 'COLLECT',
  buttonState: 'default' as const,
  onButtonMouseEnter: () => {},
  onButtonMouseLeave: () => {},
}

describe('WinPurchaseView', () => {
  it('renders a fallback collect button when themed button styles are missing', () => {
    const onButtonClick = vi.fn()

    render(<WinPurchaseView {...baseProps} showButton={true} onButtonClick={onButtonClick} />)

    fireEvent.click(screen.getByRole('button', { name: 'COLLECT' }))
    expect(onButtonClick).toHaveBeenCalledTimes(1)
  })

  it('hides button when showButton is false', () => {
    render(<WinPurchaseView {...baseProps} showButton={false} />)

    expect(screen.queryByRole('button')).toBeNull()
  })

  it('displays discount percentage when provided', () => {
    render(<WinPurchaseView {...baseProps} showButton={false} discountPercent={30} />)

    expect(screen.getByText(/30%/)).toBeInTheDocument()
  })
})
