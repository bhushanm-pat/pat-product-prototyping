import { useMemo, type ReactElement } from 'react'
import { GamificationConfigEditor, GamificationConfigsList } from '@/backoffice/retool'
import { gamificationRowsByView } from '@/backoffice/data'
import type { GamificationConfigListRow } from '@/backoffice/retool/components/gaming-features/gamification/gamification-configs-list'
import type { FeatureView } from '@/backoffice/stores/boNavigationStore'
import {
  renderFeatureHost,
  selectFeatureHostDefinition,
  type FeatureHostDefinition,
} from '@/backoffice/retool/integration/featureHostDefinitions'

type GamificationView = keyof typeof gamificationRowsByView

const GAMIFICATION_VIEW_TITLE: Record<GamificationView, string> = {
  GamificationAchievementsView: 'Achievement Configs',
  GamificationIdentityView: 'Profile Identity Configs',
  GamificationAudioView: 'Audio Event Configs',
  GamificationCollectionsView: 'Collection Link Configs',
}

const EMPTY_GAMIFICATION_CONFIG: GamificationConfigListRow = {
  id: '',
  code: '',
  name: '',
  system: 'Achievements',
  status: 'draft',
  owner: '',
  triggerSource: '',
  rewardOrOutput: '',
  rule: '',
  description: '',
  modified_at: '',
  achievementFamily: 'identity',
  achievementTone: 'primary',
  achievementVisualStyle: 'emblem',
  progressKind: 'count',
  target: 1,
  ruleKey: 'nickname_set',
  tierSummary: 'Target: 1',
  rewardType: 'profile_badge',
  rewardCode: '',
}

const isGamificationView = (view: FeatureView): view is GamificationView => view in gamificationRowsByView

const gamificationRowsForView = (view: FeatureView): readonly GamificationConfigListRow[] => {
  const source = isGamificationView(view)
    ? gamificationRowsByView[view]
    : gamificationRowsByView.GamificationAchievementsView
  return source.map((row, index) => ({
    ...row,
    code: row.id,
    modified_at: `2026-06-${String((index % 20) + 1).padStart(2, '0')}T12:00:00.000Z`,
  }))
}

const loadedGamificationConfig = (
  rows: readonly GamificationConfigListRow[],
  code: string | null,
): Record<string, unknown> => {
  if (code === null) return { ...EMPTY_GAMIFICATION_CONFIG }
  const match = rows.find((row) => row.code === code)
  return match === undefined ? {} : { ...match }
}

interface GamificationHostRows {
  configs: readonly GamificationConfigListRow[]
  listState: Record<string, unknown>
}

const GAMIFICATION_CONFIG_HOST = {
  kind: 'list-editor',
  listComponent: GamificationConfigsList,
  editorComponent: GamificationConfigEditor,
  selectRows: (rows) => rows.configs,
  loadedStateKey: 'loadedConfig',
  getLoaded: (rows, code) => loadedGamificationConfig(rows.configs, code),
  extraListState: (rows) => rows.listState,
} satisfies FeatureHostDefinition<GamificationHostRows>

const GAMIFICATION_HOSTS = {
  GamificationAchievementsView: GAMIFICATION_CONFIG_HOST,
  GamificationIdentityView: GAMIFICATION_CONFIG_HOST,
  GamificationAudioView: GAMIFICATION_CONFIG_HOST,
  GamificationCollectionsView: GAMIFICATION_CONFIG_HOST,
} satisfies Partial<Record<FeatureView, FeatureHostDefinition<GamificationHostRows>>>

/** Retool-backed Gamification Suite page replacement. */
export function RetoolGamificationSuitePage({ view }: { view: FeatureView }): ReactElement {
  const rows = useMemo(() => gamificationRowsForView(view), [view])
  const extraListState = useMemo(
    () => ({
      listTitle: isGamificationView(view) ? GAMIFICATION_VIEW_TITLE[view] : 'Gamification Configs',
    }),
    [view],
  )
  const hostRows: GamificationHostRows = {
    configs: rows,
    listState: extraListState,
  }
  const definition = selectFeatureHostDefinition(GAMIFICATION_HOSTS, view, GAMIFICATION_CONFIG_HOST)
  return renderFeatureHost(definition, hostRows)
}
