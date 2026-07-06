import {
  ListChrome,
  ListFilterRow,
  useEditRowActions,
  useListQuery,
  type UseListQueryResult,
} from '@/backoffice/retool/shared/list'
import { InlineInputField } from '@/backoffice/retool/shared/ui'
import { Retool } from '@tryretool/custom-component-support'
import { type ChangeEvent, type FC } from 'react'
import { RANDOM_REWARD_THEMES_COLUMNS } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-themes-list/table/columns'
import { useRandomRewardThemesBridge } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-themes-list/bridge/retoolBridge'
import type {
  RandomRewardThemeRow,
  RandomRewardThemesFilters,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-themes-list/model/types'

const INITIAL_FILTERS: RandomRewardThemesFilters = {
  q: '',
}

const TESTID = 'random-reward-themes-list'

/** Props for the themes list filter row. */
interface FiltersFormProps {
  list: UseListQueryResult<RandomRewardThemesFilters>
}

/** Renders the single free-text search input for themes. */
const FiltersForm: FC<FiltersFormProps> = ({ list }) => {
  const onQChange = (e: ChangeEvent<HTMLInputElement>): void => list.setFilter('q', e.target.value)
  return (
    <ListFilterRow>
      <InlineInputField
        data-testid={`${TESTID}-q`}
        label='Search'
        value={list.filters.q}
        onChange={onQChange}
        placeholder='Name, ID, or code'
        type='search'
      />
    </ListFilterRow>
  )
}

/**
 * Random Reward Themes list page (the React replacement for the
 * `RandomRewardThemesView`-screen native widget chain). Demo-only — prod
 * has no themes-list view; its
 * `RandomRewardsThemesConfiguratorContainer.rsx` is a single
 * dropdown-driven configurator. This list mirrors the surface
 * ChainOfferThemesList exposes for the sibling figma_theme prototype:
 * id / code / name / featureKey / miniGameTypeFeatureKey /
 * hasFigmaWheel / hasDetailsJson / created / modified, with a single
 * server-side free-text `q` filter so a populated catalog stays
 * browsable. The underlying table
 * `random_reward.random_reward_mini_game_theme` is a global catalog
 * with no `is_active` / tags columns, so no further filters apply.
 * Row-level edit handoff is fired only by the rightmost-cell pencil
 * icon — the bare row click does nothing.
 */
export const RandomRewardThemesList: FC = () => {
  Retool.useComponentSettings({ defaultWidth: 16, defaultHeight: 80 })
  const list = useListQuery<RandomRewardThemesFilters>({
    initialFilters: INITIAL_FILTERS,
    initialPageSize: 50,
  })
  const bridge = useRandomRewardThemesBridge(list)
  const rowActions = useEditRowActions(bridge.openEditTarget)
  return (
    <ListChrome<RandomRewardThemesFilters, RandomRewardThemeRow>
      testId={TESTID}
      title='Random Reward Themes'
      list={list}
      bridge={bridge}
      filtersForm={<FiltersForm list={list} />}
      columns={RANDOM_REWARD_THEMES_COLUMNS}
      rowKey={(r) => r.code}
      addLabel='+ New'
      rowActions={rowActions}
      emptyMessage='No random reward themes match the current filters.'
    />
  )
}
