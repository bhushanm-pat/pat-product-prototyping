/**
 * Shared Test Utilities
 *
 * Reusable render wrappers for component tests.
 * Common mocks live in __mocks__ directories adjacent to their modules:
 * - src/app/providers/__mocks__/index.ts (portal mock)
 * - src/app/brands/__mocks__/index.ts (brand mock)
 * - src/demo-ui/lib/audio/__mocks__/SoundManager.ts (sound manager mock)
 */

import type { ReactNode } from 'react'
import { render, type RenderOptions } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { LazyMotion, domAnimation } from 'motion/react'
import { BrandProvider } from '@/app/brands'

/**
 * All-in-one wrapper for component tests.
 * Includes BrandProvider, MemoryRouter, and LazyMotion.
 */
function AllProviders({ children }: { children: ReactNode }) {
  return (
    <BrandProvider>
      <MemoryRouter>
        <LazyMotion features={domAnimation}>{children}</LazyMotion>
      </MemoryRouter>
    </BrandProvider>
  )
}

/**
 * Wrapper with MemoryRouter and LazyMotion only (no BrandProvider).
 * Use when the component under test manages its own brand context.
 */
function RouterMotionProviders({ children }: { children: ReactNode }) {
  return (
    <MemoryRouter>
      <LazyMotion features={domAnimation}>{children}</LazyMotion>
    </MemoryRouter>
  )
}

/**
 * Wrapper with LazyMotion only.
 * Use for components that need motion context but no routing.
 */
function MotionProvider({ children }: { children: ReactNode }) {
  return <LazyMotion features={domAnimation}>{children}</LazyMotion>
}

/**
 * Custom render with AllProviders wrapper.
 * Use for most component and dialog tests.
 */
function renderWithProviders(ui: React.ReactElement, options?: Omit<RenderOptions, 'wrapper'>) {
  return render(ui, { wrapper: AllProviders, ...options })
}

/**
 * Custom render with MemoryRouter + LazyMotion only.
 */
function renderWithRouter(ui: React.ReactElement, options?: Omit<RenderOptions, 'wrapper'>) {
  return render(ui, { wrapper: RouterMotionProviders, ...options })
}

/**
 * Custom render with LazyMotion only.
 */
function renderWithMotion(ui: React.ReactElement, options?: Omit<RenderOptions, 'wrapper'>) {
  return render(ui, { wrapper: MotionProvider, ...options })
}

export { AllProviders, RouterMotionProviders, MotionProvider, renderWithProviders, renderWithRouter, renderWithMotion }
