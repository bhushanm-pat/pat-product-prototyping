import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { CardShell } from './CardShell'
import { m as MotionEl } from 'motion/react'

describe('CardShell', () => {
  it('renders button semantics when onPress is provided', () => {
    render(<CardShell onPress={vi.fn()}>Content</CardShell>)

    const card = screen.getByRole('button')
    expect(card).toHaveAttribute('tabindex', '0')
  })

  it('does not render button semantics when onPress is missing', () => {
    render(<CardShell>Content</CardShell>)

    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.getByText('Content')).not.toHaveAttribute('tabindex')
  })

  it('calls onPress on root click', () => {
    const onPress = vi.fn()
    render(<CardShell onPress={onPress}>Content</CardShell>)

    fireEvent.click(screen.getByRole('button'))
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('calls onPress on Enter and Space when root has focus', () => {
    const onPress = vi.fn()
    render(<CardShell onPress={onPress}>Content</CardShell>)
    const card = screen.getByRole('button')

    card.focus()
    fireEvent.keyDown(card, { key: 'Enter' })
    fireEvent.keyDown(card, { key: ' ' })

    expect(onPress).toHaveBeenCalledTimes(2)
  })

  it('does not trigger onPress when nested interactive elements are clicked', () => {
    const onPress = vi.fn()
    const childClick = vi.fn()

    render(
      <CardShell onPress={onPress}>
        <MotionEl.button type='button' onClick={childClick}>
          Nested
        </MotionEl.button>
      </CardShell>,
    )

    fireEvent.click(screen.getByText('Nested', { selector: 'button' }))

    expect(childClick).toHaveBeenCalledTimes(1)
    expect(onPress).not.toHaveBeenCalled()
  })

  it('does not trigger onPress when keyboard events originate from nested interactive elements', () => {
    const onPress = vi.fn()

    render(
      <CardShell onPress={onPress}>
        <MotionEl.button type='button'>Nested</MotionEl.button>
      </CardShell>,
    )

    const nested = screen.getByText('Nested', { selector: 'button' })
    nested.focus()
    fireEvent.keyDown(nested, { key: 'Enter' })

    expect(onPress).not.toHaveBeenCalled()
  })

  it('swaps to fallback media source on image load failure', () => {
    render(
      <CardShell
        media={{
          src: '/broken-image.png',
          alt: 'Tournament',
          fallbackSrc: '/fallback-image.png',
        }}
      >
        Content
      </CardShell>,
    )

    const image = screen.getByRole('img', { name: 'Tournament' })
    fireEvent.error(image)

    expect(image.getAttribute('src')).toContain('/fallback-image.png')
  })
})
