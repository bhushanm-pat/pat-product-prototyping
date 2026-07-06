import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ProfileSection } from './ProfileSection'

describe('ProfileSection', () => {
  it('exposes collapsed and expanded state to assistive technology', () => {
    render(
      <ProfileSection title='Personal Information'>
        <p>Maya Reyes</p>
      </ProfileSection>,
    )

    const toggle = screen.getByRole('button', { name: 'Personal Information' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')

    fireEvent.keyDown(toggle, { key: 'Enter' })

    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('region', { name: 'Personal Information' })).toHaveTextContent('Maya Reyes')

    fireEvent.keyDown(toggle, { key: ' ' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')

    fireEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
  })
})
