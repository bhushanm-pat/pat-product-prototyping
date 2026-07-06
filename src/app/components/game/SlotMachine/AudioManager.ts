/**
 * Slot audio compatibility adapter.
 *
 * Keeps the migrated slot-machine API while routing playback through the shared
 * Howler-backed app audio manager.
 */

import { appAudioManager, type AppSoundEvent } from '@/app/audio/appAudioManager'

const SLOT_AUDIO_EVENTS = {
  spin: 'slot.spin',
  win: 'slot.win',
  lose: 'slot.lose',
} as const satisfies Record<string, AppSoundEvent>

type SlotAudioName = keyof typeof SLOT_AUDIO_EVENTS

function isSlotAudioName(name: string): name is SlotAudioName {
  return Object.hasOwn(SLOT_AUDIO_EVENTS, name)
}

/**
 * Compatibility class for the legacy slot-machine audio calls.
 */
export class AudioManager {
  private registeredSources = new Map<SlotAudioName, string>()
  private isMuted = false

  /**
   * Registers a slot sound with the shared app audio registry.
   *
   * @param name - Legacy slot sound name
   * @param file - Public audio file URL
   */
  load(name: string, file: string): void {
    if (!isSlotAudioName(name)) return
    if (this.registeredSources.get(name) === file) return

    appAudioManager.register(SLOT_AUDIO_EVENTS[name], { src: file, preload: false })
    this.registeredSources.set(name, file)
  }

  /**
   * Plays a registered slot sound.
   *
   * @param name - Legacy slot sound name
   */
  play(name: string): void {
    if (!isSlotAudioName(name)) return
    if (this.isMuted) return

    appAudioManager.play(SLOT_AUDIO_EVENTS[name])
  }

  /**
   * Stops a registered slot sound.
   *
   * @param name - Legacy slot sound name
   */
  stop(name: string): void {
    if (!isSlotAudioName(name)) return
    appAudioManager.stop(SLOT_AUDIO_EVENTS[name])
  }

  /** Mutes slot-machine sounds without affecting other app audio. */
  mute(): void {
    this.isMuted = true
  }

  /** Unmutes slot-machine sounds without affecting other app audio. */
  unmute(): void {
    this.isMuted = false
  }

  /** Toggles slot-machine audio mute state. */
  toggleMute(): void {
    this.isMuted = !this.isMuted
  }

  /** Whether slot-machine audio is muted. */
  get muted(): boolean {
    return this.isMuted
  }
}

export const audioManager = new AudioManager()

/**
 * Registers slot-machine sounds with the shared Howler-backed audio manager.
 */
export function initializeSlotAudio(): void {
  audioManager.load('spin', '/audio/slots/spin.mp3')
  audioManager.load('win', '/audio/slots/win.mp3')
  audioManager.load('lose', '/audio/slots/lose.mp3')
}
