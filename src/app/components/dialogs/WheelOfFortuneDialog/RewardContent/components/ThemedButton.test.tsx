import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DEFAULT_REWARDS_THEME } from '../defaultTheme'
import { ThemedButton } from './ThemedButton'

describe('ThemedButton', () => {
  it('clears active style when pointer leaves before mouse up', () => {
    render(
      <ThemedButton theme={DEFAULT_REWARDS_THEME} onClick={() => {}}>
        Claim
      </ThemedButton>,
    )

    const button = screen.getByRole('button', { name: 'Claim' })
    const initialBackground = button.style.background

    fireEvent.mouseDown(button)
    expect(button.style.background).not.toBe(initialBackground)

    fireEvent.mouseLeave(button)
    expect(button.style.background).toBe(initialBackground)
  })
})
