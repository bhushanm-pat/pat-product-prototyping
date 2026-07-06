import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'

import { BOLayout } from '@/backoffice/components/layout/BOLayout'
import { useLayoutStore } from '@/stores/layoutStore'

describe('BOLayout', () => {
  beforeEach(() => {
    useLayoutStore.setState({
      activeMode: 'bo',
      boCategory: 'gaming-features',
    })
  })

  it('stacks sidebar and main content on compact presenter widths', () => {
    render(
      <BOLayout>
        <div>Backoffice content</div>
      </BOLayout>,
    )

    expect(screen.getByTestId('bo-layout')).toHaveClass('h-full')
    expect(screen.getByTestId('bo-sidebar')).toHaveClass('max-[720px]:h-48')
    expect(screen.getByTestId('bo-sidebar')).toHaveClass('max-[720px]:w-full')
    expect(screen.getByTestId('bo-main')).toHaveClass('min-w-0')
    expect(screen.getByTestId('bo-main')).toHaveClass('max-[720px]:p-3')
  })

  it('applies the same compact layout contract to account pages', () => {
    useLayoutStore.setState({ boCategory: 'account' })

    render(
      <BOLayout>
        <div>Account content</div>
      </BOLayout>,
    )

    expect(screen.getByTestId('bo-layout')).toHaveClass('h-full')
    expect(screen.getByTestId('bo-sidebar')).toHaveClass('max-[720px]:h-48')
    expect(screen.getByTestId('bo-main')).toHaveClass('max-[720px]:p-3')
  })
})
