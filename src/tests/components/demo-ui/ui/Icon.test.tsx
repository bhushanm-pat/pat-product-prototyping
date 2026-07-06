import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Icon } from '@/demo-ui/components/ui/Icon'
import { ICON_NAMES } from '@/demo-ui/components/ui/iconNames'

describe('Icon', () => {
  it('renders lucide SVG icons instead of text placeholders', () => {
    const { container } = render(<Icon name='plus' size={14} data-testid='icon' />)

    expect(screen.getByTestId('icon').tagName.toLowerCase()).toBe('svg')
    expect(container).not.toHaveTextContent('PL')
  })

  it('maps every supported demo-ui icon name to an SVG component', () => {
    render(
      <div>
        {ICON_NAMES.map((name) => (
          <Icon key={name} name={name} data-testid={`icon-${name}`} />
        ))}
      </div>,
    )

    for (const name of ICON_NAMES) {
      expect(screen.getByTestId(`icon-${name}`)).toHaveAttribute('viewBox')
    }
  })
})
