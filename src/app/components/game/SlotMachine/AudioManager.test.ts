import { beforeEach, describe, expect, it, vi } from 'vitest'

import { AudioManager, initializeSlotAudio } from './AudioManager'

const mockAudioManager = vi.hoisted(() => ({
  register: vi.fn(),
  play: vi.fn(() => 101),
  stop: vi.fn(),
}))

vi.mock('@/app/audio/appAudioManager', () => ({
  appAudioManager: mockAudioManager,
}))

describe('SlotMachine AudioManager adapter', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('registers slot sounds in the shared app audio registry', () => {
    const manager = new AudioManager()

    manager.load('spin', '/audio/slots/spin.mp3')
    manager.load('spin', '/audio/slots/spin.mp3')
    manager.load('win', '/audio/slots/win.mp3')
    manager.load('unknown', '/audio/slots/lose.mp3')

    expect(mockAudioManager.register).toHaveBeenCalledTimes(2)
    expect(mockAudioManager.register).toHaveBeenCalledWith('slot.spin', {
      src: '/audio/slots/spin.mp3',
      preload: false,
    })
    expect(mockAudioManager.register).toHaveBeenCalledWith('slot.win', {
      src: '/audio/slots/win.mp3',
      preload: false,
    })
  })

  it('routes play and stop controls through the shared app audio manager', () => {
    const manager = new AudioManager()

    manager.play('spin')
    manager.stop('win')

    expect(mockAudioManager.play).toHaveBeenCalledWith('slot.spin')
    expect(mockAudioManager.stop).toHaveBeenCalledWith('slot.win')
  })

  it('keeps mute scoped to slot playback', () => {
    const manager = new AudioManager()

    manager.mute()
    expect(manager.muted).toBe(true)
    manager.play('spin')
    expect(mockAudioManager.play).not.toHaveBeenCalled()

    manager.toggleMute()
    expect(manager.muted).toBe(false)
    manager.play('spin')
    expect(mockAudioManager.play).toHaveBeenCalledWith('slot.spin')
  })

  it('initializes all slot sounds through the compatibility singleton', () => {
    initializeSlotAudio()

    expect(mockAudioManager.register).toHaveBeenCalledTimes(3)
    expect(mockAudioManager.register).toHaveBeenCalledWith('slot.spin', {
      src: '/audio/slots/spin.mp3',
      preload: false,
    })
    expect(mockAudioManager.register).toHaveBeenCalledWith('slot.win', {
      src: '/audio/slots/win.mp3',
      preload: false,
    })
    expect(mockAudioManager.register).toHaveBeenCalledWith('slot.lose', {
      src: '/audio/slots/lose.mp3',
      preload: false,
    })
  })
})
