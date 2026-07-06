/** Auto-mock for SoundManager — used by vi.mock('@/demo-ui/lib/audio/SoundManager') without a factory. */
import { vi } from 'vitest'

export const soundManager = {
  init: vi.fn(),
  playClick: vi.fn(),
  playHover: vi.fn(),
  playSnap: vi.fn(),
  playSuccess: vi.fn(),
  playSwish: vi.fn(),
  toggle: vi.fn(),
  get isEnabled() {
    return false
  },
}
