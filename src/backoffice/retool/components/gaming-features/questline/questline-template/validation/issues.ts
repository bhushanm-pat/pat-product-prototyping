/**
 * Flattens `TemplateErrors` into the compact `ValidationIssue[]` rendered by
 * `<ValidationSummary>` at the bottom of the editor. Each issue points at the
 * failing field's testid (for click-to-focus) or at the owning tab's error
 * dot so the user can jump even when another tab is active.
 */

import type { ValidationIssue } from '@/backoffice/retool/shared/ui'
import type { TabId } from '@/backoffice/retool/components/gaming-features/questline/questline-template/tabs'
import type {
  ActionTargetErrors,
  DetailViewErrors,
  MilestoneErrors,
  PlacementErrors,
  QuestErrors,
  TemplateErrors,
} from './validation'

/** Mapping of a top-level error key to its testid and human label. */
interface FieldSpec {
  key: keyof TemplateErrors
  testid: string
  label: string
}

const GENERAL_FIELDS: readonly FieldSpec[] = [
  { key: 'name', testid: 'tpl-name', label: 'Internal name' },
  { key: 'displayName', testid: 'tpl-display-name', label: 'Display name' },
  {
    key: 'displayNameShort',
    testid: 'tpl-display-name-short',
    label: 'Display name (short)',
  },
  { key: 'displayTagline', testid: 'tpl-display-tagline', label: 'Tagline' },
  {
    key: 'displayDescription',
    testid: 'tpl-display-description',
    label: 'Description',
  },
  {
    key: 'displayDescriptionShort',
    testid: 'tpl-display-description-short',
    label: 'Description (short)',
  },
  {
    key: 'optInRequired',
    testid: 'tpl-opt-in-required',
    label: 'Opt-in required',
  },
  {
    key: 'initialUnlockedCount',
    testid: 'tpl-initial-unlocked',
    label: 'Initially unlocked count',
  },
  { key: 'termUrl', testid: 'tpl-term-url', label: 'Terms URL' },
]

const TIMERS_FIELDS: readonly FieldSpec[] = [
  {
    key: 'minutesToStart',
    testid: 'timer-minutes-to-start',
    label: 'Minutes to start',
  },
  {
    key: 'minutesToComplete',
    testid: 'timer-minutes-to-complete',
    label: 'Minutes to complete',
  },
  {
    key: 'minutesToClaimRewards',
    testid: 'timer-minutes-to-claim',
    label: 'Minutes to claim rewards',
  },
]

const AVAILABILITY_FIELDS: readonly FieldSpec[] = [
  { key: 'availableFrom', testid: 'avail-from', label: 'Available from' },
  { key: 'availableTo', testid: 'avail-to', label: 'Available to' },
]

/**
 * Build a flat issue list for the editor's `<ValidationSummary>`. Each issue
 * includes a `targetTestId` so the summary row can scroll-focus the offender.
 */
export function buildQuestlineIssues(errors: TemplateErrors): ValidationIssue[] {
  const out: ValidationIssue[] = []
  pushFieldIssues(out, errors, GENERAL_FIELDS, 'general')
  pushFieldIssues(out, errors, TIMERS_FIELDS, 'timers')
  pushFieldIssues(out, errors, AVAILABILITY_FIELDS, 'availability')
  pushDetailViewIssues(out, errors.detailViewErrors)
  pushTabLevelIssue(out, errors.placements, 'placements', 'Placements')
  pushPlacementRowIssues(out, errors.placementsPerIndex)
  pushTabLevelIssue(out, errors.quests, 'quests', 'Quests')
  pushQuestRowIssues(out, errors.questsPerIndex)
  pushTabLevelIssue(out, errors.milestones, 'milestones', 'Milestones')
  pushMilestoneRowIssues(out, errors.milestonesPerIndex)
  return out
}

/** Append one issue per non-empty field error in the given group. */
function pushFieldIssues(
  out: ValidationIssue[],
  errors: TemplateErrors,
  fields: readonly FieldSpec[],
  tabId: TabId,
): void {
  for (const f of fields) {
    const msg = errors[f.key]
    if (typeof msg !== 'string' || msg.length === 0) continue
    out.push({
      id: `${tabId}-${String(f.key)}`,
      message: `${f.label} — ${msg}`,
      targetTestId: f.testid,
    })
  }
}

/** Append a single tab-scoped issue when a tab-level error message exists. */
function pushTabLevelIssue(out: ValidationIssue[], message: string | undefined, tabId: TabId, label: string): void {
  if (typeof message !== 'string' || message.length === 0) return
  out.push({
    id: `${tabId}-tab`,
    message: `${label} — ${message}`,
    targetTestId: `tab-${tabId}`,
  })
}

/** Append issues for each non-empty detail-view error key. */
function pushDetailViewIssues(out: ValidationIssue[], errors: DetailViewErrors): void {
  const specs: {
    key: keyof DetailViewErrors
    testid: string
    label: string
  }[] = [
    {
      key: 'listHeaderImageUrl',
      testid: 'list-header-image-url',
      label: 'List header image',
    },
    {
      key: 'listHeaderImageUrlUserLost',
      testid: 'list-header-image-url-lost',
      label: 'List header (user lost)',
    },
    {
      key: 'completedHeaderUrl',
      testid: 'completed-header-url',
      label: 'Completed header',
    },
    {
      key: 'linkBackToSelectedQuestlineTemplateCode',
      testid: 'detail-view-link-back',
      label: 'Link back',
    },
    { key: 'figmaImages', testid: 'figma-bg', label: 'Figma images' },
  ]
  for (const s of specs) {
    const msg = errors[s.key]
    if (typeof msg !== 'string' || msg.length === 0) continue
    out.push({
      id: `detail-view-${String(s.key)}`,
      message: `${s.label} — ${msg}`,
      targetTestId: s.testid,
    })
  }
}

/** Append one parent-row issue plus per-quest field issues for failing quests. */
function pushQuestRowIssues(out: ValidationIssue[], byIndex: Map<number, QuestErrors>): void {
  if (byIndex.size === 0) return
  const plural = byIndex.size === 1 ? 'quest needs' : 'quests need'
  out.push({
    id: 'quest-rows',
    message: `${String(byIndex.size)} ${plural} attention.`,
    targetTestId: 'tab-quests',
  })
  byIndex.forEach((err, i) => pushQuestFieldIssues(out, err, i))
}

/** Append issues for each failing field on a single quest. */
function pushQuestFieldIssues(out: ValidationIssue[], err: QuestErrors, index: number): void {
  const slug = `quest-${String(index)}`
  const specs: { key: keyof QuestErrors; suffix: string; label: string }[] = [
    { key: 'name', suffix: 'name', label: `Quest ${String(index + 1)} name` },
    {
      key: 'displayName',
      suffix: 'display-name',
      label: `Quest ${String(index + 1)} display name`,
    },
    {
      key: 'rewards',
      suffix: 'rewards',
      label: `Quest ${String(index + 1)} rewards`,
    },
    {
      key: 'rewardIconUrl',
      suffix: 'reward-icon-url',
      label: `Quest ${String(index + 1)} reward icon`,
    },
    {
      key: 'actionUrl',
      suffix: 'action-url',
      label: `Quest ${String(index + 1)} action URL`,
    },
  ]
  for (const s of specs) {
    const msg = err[s.key]
    if (typeof msg !== 'string' || msg.length === 0) continue
    out.push({
      id: `${slug}-${String(s.key)}`,
      message: `${s.label} — ${msg}`,
      targetTestId: `${slug}-${s.suffix}`,
    })
  }
  pushActionTargetIssues(out, err.actionTargetsPerIndex, index)
}

/** Append a per-quest summary row when any of its action targets are invalid. */
function pushActionTargetIssues(
  out: ValidationIssue[],
  byIdx: Map<number, ActionTargetErrors>,
  questIndex: number,
): void {
  if (byIdx.size === 0) return
  out.push({
    id: `quest-${String(questIndex)}-targets`,
    message: `Quest ${String(questIndex + 1)} — fix ${String(byIdx.size)} action target(s).`,
    targetTestId: `quest-${String(questIndex)}-action-targets`,
  })
}

/** Append a summary row when one or more milestones have errors. */
function pushMilestoneRowIssues(out: ValidationIssue[], byIndex: Map<number, MilestoneErrors>): void {
  if (byIndex.size === 0) return
  const plural = byIndex.size === 1 ? 'milestone needs' : 'milestones need'
  out.push({
    id: 'milestone-rows',
    message: `${String(byIndex.size)} ${plural} attention.`,
    targetTestId: 'tab-milestones',
  })
}

/** Append a summary row when one or more placements have errors. */
function pushPlacementRowIssues(out: ValidationIssue[], byIndex: Map<number, PlacementErrors>): void {
  if (byIndex.size === 0) return
  const plural = byIndex.size === 1 ? 'placement needs' : 'placements need'
  out.push({
    id: 'placement-rows',
    message: `${String(byIndex.size)} ${plural} attention.`,
    targetTestId: 'tab-placements',
  })
}
