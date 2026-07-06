import { render, screen } from '@testing-library/react'
import { LazyMotion, domAnimation } from 'motion/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useBrandStore } from '@/app/brands'
import { FeaturesTab } from '@/demo-ui/components/sections/FeaturesTab'
import { useScenarioStore } from '@/demo-ui/stores/useScenarioStore'

vi.mock('@/demo-ui/lib/audio/SoundManager', () => ({
  soundManager: {
    playClick: vi.fn(),
    playHover: vi.fn(),
    playSnap: vi.fn(),
    init: vi.fn(),
    setSoundEnabled: vi.fn(),
    isSoundEnabled: vi.fn(() => false),
  },
}))

function renderFeaturesTab() {
  return render(
    <LazyMotion features={domAnimation}>
      <FeaturesTab />
    </LazyMotion>,
  )
}

describe('FeaturesTab', () => {
  beforeEach(() => {
    localStorage.clear()
    useBrandStore.setState({ activeBrandId: 'playfame' })
    useScenarioStore.getState().clearAll()
  })

  it('exposes scenario save/load controls in the main features workflow', () => {
    renderFeaturesTab()

    expect(screen.getByTestId('scenarios-section')).toBeInTheDocument()
    expect(screen.getByTestId('scenario-save-button')).toBeInTheDocument()
  })

  it('exposes the prototype lab without feature flag controls', () => {
    renderFeaturesTab()

    expect(screen.getByTestId('prototype-lab-section')).toBeInTheDocument()
    expect(screen.queryByTestId('feature-flags-section')).not.toBeInTheDocument()
    expect(screen.queryByText(/src\/app\/variants/)).not.toBeInTheDocument()
  })
})
