import { GAMIFICATION_TARGET_BRANDS } from './achievements'
import type { SharedBrandId } from './achievements'

export { GAMIFICATION_TARGET_BRANDS }

export const DEFAULT_NICKNAMES_BY_BRAND: Record<SharedBrandId, string> = {
  playfame: 'LuckySpins',
  megabonanza: 'Mega Player',
  jackpota: 'Slotty McSlotFace',
  spindoo: 'Spindoo Star',
  ace: 'Ace Player',
}

export interface ProfileIdentityConfig {
  brandId: SharedBrandId
  defaultNickname: string
  avatarPool: string
  nicknamePolicy: string
  unlockSources: string[]
  status: 'active' | 'draft' | 'unsupported'
}

export const PROFILE_IDENTITY_CONFIGS: ProfileIdentityConfig[] = [
  {
    brandId: 'megabonanza',
    defaultNickname: DEFAULT_NICKNAMES_BY_BRAND.megabonanza,
    avatarPool: 'Preset avatars and earned frames',
    nicknamePolicy: '3-20 chars, reserved/prohibited words blocked, brand-group uniqueness',
    unlockSources: ['Style Series frames', 'Achievement recognitions', 'Card pack profile badges'],
    status: 'active',
  },
  {
    brandId: 'jackpota',
    defaultNickname: DEFAULT_NICKNAMES_BY_BRAND.jackpota,
    avatarPool: 'Preset avatars and earned frames',
    nicknamePolicy: '3-20 chars, reserved/prohibited words blocked, brand-group uniqueness',
    unlockSources: ['Style Series frames', 'Achievement recognitions', 'Card pack profile badges'],
    status: 'active',
  },
  {
    brandId: 'spindoo',
    defaultNickname: DEFAULT_NICKNAMES_BY_BRAND.spindoo,
    avatarPool: 'Preset avatars and earned frames',
    nicknamePolicy: '3-20 chars, reserved/prohibited words blocked, brand-group uniqueness',
    unlockSources: ['Style Series frames', 'Achievement recognitions', 'Card pack profile badges'],
    status: 'active',
  },
  {
    brandId: 'ace',
    defaultNickname: DEFAULT_NICKNAMES_BY_BRAND.ace,
    avatarPool: 'Preset avatars and earned frames',
    nicknamePolicy: '3-20 chars, reserved/prohibited words blocked, brand-group uniqueness',
    unlockSources: ['Style Series frames', 'Achievement recognitions', 'Card pack profile badges'],
    status: 'active',
  },
]
