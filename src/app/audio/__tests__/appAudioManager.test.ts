import { beforeEach, describe, expect, it, vi } from 'vitest'

import { AppAudioManager } from '../appAudioManager'

const mockState = vi.hoisted(() => ({
  howlInstances: [] as Array<{
    play: ReturnType<typeof vi.fn>
    volume: ReturnType<typeof vi.fn>
    stop: ReturnType<typeof vi.fn>
    unload: ReturnType<typeof vi.fn>
  }>,
  howlerMock: {
    mute: vi.fn(),
    volume: vi.fn(),
  },
}))

vi.mock('howler', () => ({
  Howl: vi.fn().mockImplementation(function HowlMock() {
    const instance = {
      play: vi.fn(() => 101),
      volume: vi.fn(),
      stop: vi.fn(),
      unload: vi.fn(),
    }
    mockState.howlInstances.push(instance)
    return instance
  }),
  Howler: mockState.howlerMock,
}))

describe('AppAudioManager', () => {
  beforeEach(() => {
    mockState.howlInstances.length = 0
    vi.clearAllMocks()
  })

  it('lazily creates and reuses Howl instances by event', () => {
    const manager = new AppAudioManager({
      'ui.cta': { src: '/audio/slots/spin.mp3', volume: 0.2 },
    })

    expect(manager.play('ui.cta')).toBe(101)
    expect(manager.play('ui.cta')).toBe(101)

    expect(mockState.howlInstances).toHaveLength(1)
    expect(mockState.howlInstances[0]?.play).toHaveBeenCalledTimes(2)
  })

  it('routes mute, volume, stop, and unload controls through Howler and Howl', () => {
    const manager = new AppAudioManager({
      'achievement.unlock': { src: '/audio/slots/win.mp3' },
    })

    manager.setVolume(1.4)
    manager.setMuted(true)
    expect(manager.play('achievement.unlock')).toBeNull()
    manager.setMuted(false)
    manager.play('achievement.unlock', { volume: 0.35 })
    manager.stop('achievement.unlock')
    manager.unload()

    expect(mockState.howlerMock.volume).toHaveBeenCalledWith(1)
    expect(mockState.howlerMock.mute).toHaveBeenCalledWith(true)
    expect(mockState.howlerMock.mute).toHaveBeenCalledWith(false)
    expect(mockState.howlInstances[0]?.volume).toHaveBeenCalledWith(0.35, 101)
    expect(mockState.howlInstances[0]?.stop).toHaveBeenCalled()
    expect(mockState.howlInstances[0]?.unload).toHaveBeenCalled()
  })

  it('returns null when a sound event is unregistered', () => {
    const manager = new AppAudioManager({})

    expect(manager.play('reward.win')).toBeNull()
    expect(mockState.howlInstances).toHaveLength(0)
  })
})
