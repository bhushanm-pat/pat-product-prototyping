import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { RevealAnimationsSection } from '@/demo-ui/components/sections/RevealAnimationsSection'
import { useAnimationParametersStore } from '@/app/stores/core/useAnimationParametersStore'
import { useUIStore } from '@/app/stores/core/useUIStore'
import { defaultAnimationParameters } from '@/app/types/animationParameters'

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

class InvalidJsonFileReader {
  onerror: (() => void) | null = null
  onload: ((event: ProgressEvent<FileReader>) => void) | null = null

  readAsText() {
    this.onload?.({ target: { result: '{bad json' } } as ProgressEvent<FileReader>)
  }
}

class ControlledFileReader {
  static instances: ControlledFileReader[] = []

  onerror: (() => void) | null = null
  onload: ((event: ProgressEvent<FileReader>) => void) | null = null

  readAsText() {
    ControlledFileReader.instances.push(this)
  }

  resolveWith(value: string) {
    this.onload?.({ target: { result: value } } as ProgressEvent<FileReader>)
  }
}

describe('RevealAnimationsSection', () => {
  beforeEach(() => {
    vi.stubGlobal('FileReader', InvalidJsonFileReader)
    useUIStore.setState((state) => ({
      animation: { ...state.animation, replayTrigger: 0, selectedType: 'stagger-inview' },
    }))
    useAnimationParametersStore.setState({
      parametersMap: structuredClone(defaultAnimationParameters),
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('uses named icon controls and tokenized danger feedback for bad imports', () => {
    render(<RevealAnimationsSection />)

    expect(screen.getByRole('group', { name: 'Reveal animation actions' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reset reveal animation to defaults' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Export reveal animation parameters' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Import reveal animation parameters' })).toBeInTheDocument()

    fireEvent.change(screen.getByTestId('reveal-animations-section-file-input'), {
      target: {
        files: [new File(['{bad json'], 'bad.json', { type: 'application/json' })],
      },
    })

    expect(screen.getByRole('alert')).toHaveTextContent('Invalid JSON format')
    expect(screen.getByTestId('reveal-animations-section-import-error')).toHaveClass('banner-danger')
  })

  it('applies reveal animation review presets directly', () => {
    render(<RevealAnimationsSection />)

    expect(screen.getByRole('group', { name: 'Reveal animation review presets' })).toBeInTheDocument()

    fireEvent.click(screen.getByTestId('reveal-animation-preset-glitch'))

    expect(useUIStore.getState().animation.selectedType).toBe('glitch-snap')
    expect(useUIStore.getState().animation.replayTrigger).toBe(1)
    expect(useAnimationParametersStore.getState().parametersMap['glitch-snap']).toMatchObject({
      delayChildren: 0,
      durationScale: 0.7,
      staggerChildren: 0.03,
    })
    expect(screen.getByTestId('reveal-animation-preset-glitch')).toHaveAttribute('aria-pressed', 'true')
  })

  it('replays the active reveal animation after resetting defaults', () => {
    render(<RevealAnimationsSection />)

    fireEvent.click(screen.getByTestId('reveal-animation-preset-glitch'))
    expect(useUIStore.getState().animation.replayTrigger).toBe(1)
    expect(useAnimationParametersStore.getState().parametersMap['glitch-snap'].durationScale).toBe(0.7)

    fireEvent.click(screen.getByTestId('reveal-animations-section-reset-to-defaults'))

    expect(useUIStore.getState().animation.replayTrigger).toBe(2)
    expect(useAnimationParametersStore.getState().parametersMap['glitch-snap']).toEqual(
      defaultAnimationParameters['glitch-snap'],
    )
  })

  it('revokes exported animation object urls even when download click throws', () => {
    const anchor = {
      click: vi.fn(() => {
        throw new Error('Download blocked')
      }),
      href: '',
      download: '',
    }
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- document.createElement is not actually deprecated; DOM lib overload has stale @deprecated tag
    const originalCreateElement = document.createElement.bind(document)
    vi.spyOn(document, 'createElement').mockImplementation((tagName: string) => {
      if (tagName === 'a') return anchor as unknown as HTMLAnchorElement

      return originalCreateElement(tagName)
    })
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:animation')
    const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})

    render(<RevealAnimationsSection />)

    fireEvent.click(screen.getByTestId('reveal-animations-section-export'))

    expect(anchor.click).toHaveBeenCalledOnce()
    expect(revoke).toHaveBeenCalledWith('blob:animation')
  })

  it('ignores stale animation import reads after a newer file is selected', () => {
    vi.stubGlobal('FileReader', ControlledFileReader)
    ControlledFileReader.instances = []

    render(<RevealAnimationsSection />)

    const input = screen.getByTestId('reveal-animations-section-file-input')
    fireEvent.change(input, {
      target: {
        files: [new File(['first'], 'first.json', { type: 'application/json' })],
      },
    })
    fireEvent.change(input, {
      target: {
        files: [new File(['second'], 'second.json', { type: 'application/json' })],
      },
    })

    act(() => {
      ControlledFileReader.instances[1]?.resolveWith(
        JSON.stringify({ animationType: 'fade-slide', parameters: { durationScale: 1.7 } }),
      )
    })
    expect(useUIStore.getState().animation.selectedType).toBe('fade-slide')
    expect(useUIStore.getState().animation.replayTrigger).toBe(1)

    act(() => {
      ControlledFileReader.instances[0]?.resolveWith(
        JSON.stringify({ animationType: 'glitch-snap', parameters: { durationScale: 0.2 } }),
      )
    })

    expect(useUIStore.getState().animation.selectedType).toBe('fade-slide')
    expect(useUIStore.getState().animation.replayTrigger).toBe(1)
    expect(useAnimationParametersStore.getState().parametersMap['fade-slide'].durationScale).toBe(1.7)
  })

  it('clamps imported animation parameters to review control ranges', () => {
    vi.stubGlobal('FileReader', ControlledFileReader)
    ControlledFileReader.instances = []

    render(<RevealAnimationsSection />)

    fireEvent.change(screen.getByTestId('reveal-animations-section-file-input'), {
      target: {
        files: [new File(['{}'], 'extreme.json', { type: 'application/json' })],
      },
    })

    act(() => {
      ControlledFileReader.instances[0]?.resolveWith(
        JSON.stringify({
          animationType: 'spring-physics',
          parameters: {
            delayChildren: 10,
            durationScale: 99,
            spring: { damping: -10, mass: 99, stiffness: 999 },
            staggerChildren: -1,
          },
        }),
      )
    })

    expect(useAnimationParametersStore.getState().parametersMap['spring-physics']).toMatchObject({
      delayChildren: 2,
      durationScale: 3,
      spring: { damping: 5, mass: 3, stiffness: 500 },
      staggerChildren: 0,
    })
  })

  it('clears reveal preset pressed state after parameters drift from the preset', () => {
    render(<RevealAnimationsSection />)

    fireEvent.click(screen.getByTestId('reveal-animation-preset-glitch'))
    expect(screen.getByTestId('reveal-animation-preset-glitch')).toHaveAttribute('aria-pressed', 'true')

    act(() => {
      useAnimationParametersStore.getState().updateParameter('glitch-snap', 'durationScale', 1)
    })

    expect(screen.getByTestId('reveal-animation-preset-glitch')).toHaveAttribute('aria-pressed', 'false')
  })

  it('falls back when persisted animation type is no longer available', async () => {
    useUIStore.setState((state) => ({
      animation: { ...state.animation, selectedType: 'removed-animation' as never },
    }))

    render(<RevealAnimationsSection />)

    expect(screen.getByRole('combobox', { name: 'TYPE' })).toHaveValue('stagger-inview')

    await waitFor(() => {
      expect(useUIStore.getState().animation.selectedType).toBe('stagger-inview')
    })
  })
})
