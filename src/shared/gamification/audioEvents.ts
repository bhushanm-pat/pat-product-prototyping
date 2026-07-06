export type AppSoundEvent =
  | 'ui.cta'
  | 'card.pack.ready'
  | 'card.pack.open'
  | 'trail.meter.grant'
  | 'achievement.unlock'
  | 'profile.showcase'
  | 'reward.win'
  | 'slot.spin'
  | 'slot.win'
  | 'slot.lose'

export interface AppSoundDefinition {
  src: string | string[]
  volume?: number
  loop?: boolean
  preload?: boolean
}

export interface AppAudioEventConfig extends AppSoundDefinition {
  event: AppSoundEvent
  label: string
  owner: string
  status: 'active' | 'placeholder' | 'needs_sfx'
  notes: string
}

const GAMIFICATION_AUDIO_PATH = '/audio/gamification'

export const APP_AUDIO_EVENT_CONFIGS: AppAudioEventConfig[] = [
  {
    event: 'ui.cta',
    label: 'Shared CTA tap',
    owner: 'Global UI',
    src: `${GAMIFICATION_AUDIO_PATH}/ui-cta.mp3`,
    volume: 0.16,
    preload: false,
    status: 'active',
    notes: 'ElevenLabs generated short neutral UI tap for shared gamification controls.',
  },
  {
    event: 'card.pack.ready',
    label: 'Card pack ready',
    owner: 'Card collections',
    src: `${GAMIFICATION_AUDIO_PATH}/card-pack-ready.mp3`,
    volume: 0.34,
    preload: false,
    status: 'active',
    notes: 'ElevenLabs generated ready chime for pack availability and profile collection entry.',
  },
  {
    event: 'card.pack.open',
    label: 'Card pack open',
    owner: 'Card collections',
    src: `${GAMIFICATION_AUDIO_PATH}/card-pack-open.mp3`,
    volume: 0.4,
    preload: false,
    status: 'active',
    notes: 'ElevenLabs generated reveal SFX matched to the card pack open action.',
  },
  {
    event: 'trail.meter.grant',
    label: 'Trail Meter pack earned',
    owner: 'Frontier Trail',
    src: `${GAMIFICATION_AUDIO_PATH}/trail-meter-grant.mp3`,
    volume: 0.3,
    preload: false,
    status: 'active',
    notes: 'ElevenLabs generated western banjo-flourish grant chime (2026-06-11), closing the prior asset debt.',
  },
  {
    event: 'achievement.unlock',
    label: 'Achievement unlock',
    owner: 'Achievements',
    src: `${GAMIFICATION_AUDIO_PATH}/achievement-unlock.mp3`,
    volume: 0.5,
    preload: false,
    status: 'active',
    notes: 'ElevenLabs generated achievement ceremony chime for unlock feedback.',
  },
  {
    event: 'profile.showcase',
    label: 'Profile showcase selection',
    owner: 'Profile showcase',
    src: `${GAMIFICATION_AUDIO_PATH}/profile-showcase.mp3`,
    volume: 0.28,
    preload: false,
    status: 'active',
    notes: 'ElevenLabs generated selection sparkle (2026-06-11), closing the prior asset debt.',
  },
  {
    event: 'reward.win',
    label: 'Reward win',
    owner: 'Rewards',
    src: `${GAMIFICATION_AUDIO_PATH}/reward-win.mp3`,
    volume: 0.5,
    preload: false,
    status: 'active',
    notes: 'ElevenLabs generated compact reward flourish for wheels, packs, and event outcomes.',
  },
  {
    event: 'slot.spin',
    label: 'Slot spin',
    owner: 'Slot machine',
    src: '/audio/slots/spin.mp3',
    volume: 0.45,
    preload: false,
    status: 'active',
    notes: 'Existing mock slot audio.',
  },
  {
    event: 'slot.win',
    label: 'Slot win',
    owner: 'Slot machine',
    src: '/audio/slots/win.mp3',
    volume: 0.55,
    preload: false,
    status: 'active',
    notes: 'Existing mock slot audio.',
  },
  {
    event: 'slot.lose',
    label: 'Slot lose',
    owner: 'Slot machine',
    src: '/audio/slots/lose.mp3',
    volume: 0.3,
    preload: false,
    status: 'active',
    notes: 'Existing mock slot audio.',
  },
]

export const DEFAULT_APP_SOUND_REGISTRY: Record<AppSoundEvent, AppSoundDefinition> = Object.fromEntries(
  APP_AUDIO_EVENT_CONFIGS.map(({ event, src, volume, loop, preload }) => [event, { src, volume, loop, preload }]),
) as Record<AppSoundEvent, AppSoundDefinition>
