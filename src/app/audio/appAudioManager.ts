import { Howl, Howler } from 'howler'

import {
  DEFAULT_APP_SOUND_REGISTRY,
  type AppSoundDefinition,
  type AppSoundEvent,
} from '@/shared/gamification/audioEvents'

export type { AppSoundDefinition, AppSoundEvent } from '@/shared/gamification/audioEvents'

export interface PlaySoundOptions {
  volume?: number
}

/**
 * Lazy Howler-backed audio registry for reusable app sound events.
 */
export class AppAudioManager {
  private registry: Partial<Record<AppSoundEvent, AppSoundDefinition>>
  private sounds = new Map<AppSoundEvent, Howl>()
  private muted = false
  private volume = 1

  constructor(registry: Partial<Record<AppSoundEvent, AppSoundDefinition>> = DEFAULT_APP_SOUND_REGISTRY) {
    this.registry = registry
  }

  register(event: AppSoundEvent, definition: AppSoundDefinition): void {
    this.registry = { ...this.registry, [event]: definition }
    this.sounds.get(event)?.unload()
    this.sounds.delete(event)
  }

  play(event: AppSoundEvent, options: PlaySoundOptions = {}): number | null {
    if (this.muted) return null

    const sound = this.getSound(event)
    if (!sound) return null

    const soundId = sound.play()

    if (options.volume !== undefined) {
      sound.volume(clampVolume(options.volume), soundId)
    }

    return soundId
  }

  stop(event?: AppSoundEvent): void {
    if (event) {
      this.sounds.get(event)?.stop()
      return
    }

    for (const sound of this.sounds.values()) {
      sound.stop()
    }
  }

  setMuted(muted: boolean): void {
    this.muted = muted
    Howler.mute(muted)
  }

  setVolume(volume: number): void {
    this.volume = clampVolume(volume)
    Howler.volume(this.volume)
  }

  getMuted(): boolean {
    return this.muted
  }

  getVolume(): number {
    return this.volume
  }

  unload(): void {
    for (const sound of this.sounds.values()) {
      sound.unload()
    }
    this.sounds.clear()
  }

  private getSound(event: AppSoundEvent): Howl | null {
    const cached = this.sounds.get(event)
    if (cached) return cached

    const definition = this.registry[event]
    if (!definition) return null

    const src = Array.isArray(definition.src) ? definition.src : [definition.src]
    if (src.length === 0) return null

    const sound = new Howl({
      src,
      loop: definition.loop ?? false,
      preload: definition.preload ?? false,
      volume: definition.volume ?? this.volume,
    })
    this.sounds.set(event, sound)
    return sound
  }
}

function clampVolume(volume: number): number {
  if (!Number.isFinite(volume)) return 1
  return Math.max(0, Math.min(1, volume))
}

export const appAudioManager = new AppAudioManager()

/**
 * Plays a registered app sound event through the shared audio manager.
 */
export function playAppSound(event: AppSoundEvent, options?: PlaySoundOptions): number | null {
  return appAudioManager.play(event, options)
}
