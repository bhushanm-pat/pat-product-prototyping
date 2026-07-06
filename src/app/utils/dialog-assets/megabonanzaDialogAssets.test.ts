import { describe, expect, it } from 'vitest'
import {
  getMegaBonanzaDialogRewardIcon,
  resolveDialogRewardIcon,
  resolveMegaBonanzaDialogIcon,
} from '@/app/utils/dialog-assets/megabonanzaDialogAssets'

describe('megabonanzaDialogAssets', () => {
  it('resolves MegaBonanza popup chrome icons and leaves other brands unset', () => {
    expect(resolveMegaBonanzaDialogIcon('megabonanza', 'close')).toBe('/assets/images/megabonanza/dialogs/close.svg')
    expect(resolveMegaBonanzaDialogIcon('megabonanza', 'info')).toBe('/assets/images/megabonanza/dialogs/info.svg')
    expect(resolveMegaBonanzaDialogIcon('playfame', 'close')).toBeNull()
  })

  it('overrides only MegaBonanza coin and free-spins reward icons', () => {
    expect(resolveDialogRewardIcon('megabonanza', 'GC', '/fallback.webp')).toBe(
      '/assets/images/megabonanza/dialogs/reward-gc.png',
    )
    expect(resolveDialogRewardIcon('megabonanza', 'free_spin', '/fallback.webp')).toBe(
      '/assets/images/megabonanza/dialogs/reward-free-spins.png',
    )
    expect(resolveDialogRewardIcon('playfame', 'GC', '/fallback.webp')).toBe('/fallback.webp')
  })

  it('returns MegaBonanza reward icons for known reward identifiers only', () => {
    expect(getMegaBonanzaDialogRewardIcon('GC')).toBe('/assets/images/megabonanza/dialogs/reward-gc.png')
    expect(getMegaBonanzaDialogRewardIcon('free_spin')).toBe('/assets/images/megabonanza/dialogs/reward-free-spins.png')
    expect(getMegaBonanzaDialogRewardIcon('unknown_reward') ?? '/fallback.webp').toBe('/fallback.webp')
  })
})
