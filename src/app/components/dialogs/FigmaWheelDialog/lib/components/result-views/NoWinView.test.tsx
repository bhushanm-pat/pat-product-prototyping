import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { NoWinView } from './NoWinView'

const baseProps = {
  wheelData: {
    rewards: {
      backgrounds: { default: undefined },
      prizes: { texts: {} },
    },
  } as never,
  scale: 1,
  buildTextStyle: () => ({}),
  buildBoxStyle: () => ({}),
  buttonText: 'CLOSE',
  buttonState: 'default' as const,
  onButtonMouseEnter: () => {},
  onButtonMouseLeave: () => {},
}

describe('NoWinView', () => {
  it('renders a fallback close button when themed button styles are missing', () => {
    const onButtonClick = vi.fn()

    render(<NoWinView {...baseProps} showButton={true} onButtonClick={onButtonClick} />)

    fireEvent.click(screen.getByRole('button', { name: 'CLOSE' }))
    expect(onButtonClick).toHaveBeenCalledTimes(1)
  })

  it('hides button when showButton is false', () => {
    render(<NoWinView {...baseProps} showButton={false} />)

    expect(screen.queryByRole('button')).toBeNull()
  })

  it('renders header image when headerImage and headerBounds are provided', () => {
    render(
      <NoWinView
        {...baseProps}
        showButton={false}
        headerImage='/header.png'
        headerBounds={{ x: 0, y: 0, w: 200, h: 60 }}
      />,
    )

    const img = screen.getByRole('img', { name: /better luck/i })
    expect(img).toHaveAttribute('src', '/header.png')
  })
})
