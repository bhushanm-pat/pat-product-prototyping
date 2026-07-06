import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { useUIStore } from '@/app/stores/core/useUIStore'
import { PortalProvider } from './PortalProvider'

describe('PortalProvider', () => {
  beforeEach(() => {
    useUIStore.getState().setSidebarOpen(false)
  })

  afterEach(() => {
    useUIStore.getState().setSidebarOpen(false)
  })

  it('locks app content scrolling while the sidebar drawer is open', () => {
    render(
      <PortalProvider>
        <main>Content</main>
      </PortalProvider>,
    )

    const scrollContainer = screen.getByTestId('app-scroll-container')

    expect(scrollContainer).toHaveAttribute('data-sidebar-open', 'false')
    expect(scrollContainer).toHaveClass('overflow-y-auto')

    act(() => {
      useUIStore.getState().setSidebarOpen(true)
    })

    expect(scrollContainer).toHaveAttribute('data-sidebar-open', 'true')
    expect(scrollContainer).toHaveClass('overflow-y-hidden')
    expect(scrollContainer).not.toHaveClass('overflow-y-auto')
  })
})
