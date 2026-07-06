import { describe, expect, it } from 'vitest'

import { DrawsView } from '@/backoffice/components/pages/lotteries/DrawsView'
import { getLotteryViewComponent } from '@/backoffice/components/pages/lotteries/lotteryViewRegistry'
import { PlayersView } from '@/backoffice/components/pages/lotteries/PlayersView'
import { TemplatesView } from '@/backoffice/components/pages/lotteries/TemplatesView'
import { ThemesView } from '@/backoffice/components/pages/lotteries/themes/ThemesView'

describe('LotteriesPage view routing', () => {
  it('maps lottery feature views to their page components', () => {
    expect(getLotteryViewComponent('LotteryPlayersView')).toBe(PlayersView)
    expect(getLotteryViewComponent('LotteriesView')).toBe(TemplatesView)
    expect(getLotteryViewComponent('LotteryDrawsView')).toBe(DrawsView)
    expect(getLotteryViewComponent('LotteryThemesView')).toBe(ThemesView)
  })

  it('ignores non-lottery gaming views', () => {
    expect(getLotteryViewComponent('RandomRewardInstancesView')).toBeNull()
  })
})
