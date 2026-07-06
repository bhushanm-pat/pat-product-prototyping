import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { RewardRowData } from '@/app/components/dialogs/FigmaWheelDialog/lib/types'
import { WinFreeView } from './WinFreeView'

const baseProps = {
  wheelData: {
    rewards: {
      backgrounds: { default: undefined, highlight: undefined },
      prizes: { texts: {} },
      button: { stateStyles: undefined },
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

describe('WinFreeView', () => {
  it('preserves compact string amounts in reward rows', () => {
    const rewardRows: RewardRowData[] = [{ type: 'gc', gcValue: '1K' }]

    render(<WinFreeView {...baseProps} rewardRows={rewardRows} showButton={false} />)

    expect(screen.getByText('1K')).toBeInTheDocument()
  })

  it('renders a fallback collect button when themed button styles are missing', () => {
    const onButtonClick = vi.fn()

    render(
      <WinFreeView
        {...baseProps}
        rewardRows={[{ type: 'gc', gcValue: '1000' }]}
        showButton={true}
        onButtonClick={onButtonClick}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'COLLECT' }))
    expect(onButtonClick).toHaveBeenCalledTimes(1)
  })

  it('hides button when showButton is false', () => {
    render(<WinFreeView {...baseProps} rewardRows={[{ type: 'gc', gcValue: '500' }]} showButton={false} />)

    expect(screen.queryByRole('button')).toBeNull()
  })

  it('renders multiple reward rows', () => {
    const rewardRows: RewardRowData[] = [
      { type: 'gc', gcValue: '5000' },
      { type: 'sc', scValue: '25' },
    ]

    render(<WinFreeView {...baseProps} rewardRows={rewardRows} showButton={false} />)

    expect(screen.getByText('5K')).toBeInTheDocument()
    expect(screen.getByText('25')).toBeInTheDocument()
  })

  it('formats numeric strings through compact formatting', () => {
    const rewardRows: RewardRowData[] = [{ type: 'gc', gcValue: '1500000' }]

    render(<WinFreeView {...baseProps} rewardRows={rewardRows} showButton={false} />)

    // 1500000 should be formatted as 1.5M or similar compact form
    expect(screen.getByText('1.5M')).toBeInTheDocument()
  })

  it('renders collectible pack reward rows', () => {
    const rewardRows: RewardRowData[] = [{ type: 'pack', value: '1', label: 'Diamond Pack' }]

    render(<WinFreeView {...baseProps} rewardRows={rewardRows} showButton={false} />)

    expect(screen.getByText('1 Diamond Pack')).toBeInTheDocument()
  })
})
