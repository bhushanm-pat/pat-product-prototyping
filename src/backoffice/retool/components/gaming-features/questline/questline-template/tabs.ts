/**
 * Tab-id enum and helpers for the QuestlineTemplateEditor. Split out of the
 * editor module so the issues module and individual tab files can share the
 * same `TabId` union without importing the editor root.
 */

import type { TabDefinition } from '@/backoffice/retool/shared/ui'
import type { QuestlineTemplate } from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/types'
import type { TemplateErrors } from '@/backoffice/retool/components/gaming-features/questline/questline-template/validation/validation'
import { hasPresentMessageInFields } from '@/backoffice/retool/shared/validation'

/** Tab identifier for the Questline editor. */
export type TabId = 'general' | 'placements' | 'quests' | 'milestones' | 'timers' | 'availability' | 'detail-view'

const GENERAL_KEYS: readonly (keyof TemplateErrors)[] = [
  'name',
  'displayName',
  'displayNameShort',
  'displayTagline',
  'displayDescription',
  'displayDescriptionShort',
  'questlineType',
  'startTrigger',
  'progressDisplayMode',
  'optInRequired',
  'initialUnlockedCount',
  'termUrl',
]

const TIMER_KEYS: readonly (keyof TemplateErrors)[] = ['minutesToStart', 'minutesToComplete', 'minutesToClaimRewards']

const AVAILABILITY_KEYS: readonly (keyof TemplateErrors)[] = ['availableFrom', 'availableTo']

const DETAIL_VIEW_ERROR_KEYS: readonly (keyof TemplateErrors['detailViewErrors'])[] = [
  'listHeaderImageUrl',
  'listHeaderImageUrlUserLost',
  'completedHeaderUrl',
  'linkBackToSelectedQuestlineTemplateCode',
  'figmaImages',
  'type',
]

/**
 * Build the tab definitions for the questline editor, including per-tab
 * `hasError` flags and `badgeCount` so the user can see which sections need
 * attention without navigating.
 */
export function buildQuestlineTabs(value: QuestlineTemplate, errors: TemplateErrors): readonly TabDefinition<TabId>[] {
  return [
    {
      id: 'general',
      label: 'General',
      hasError: anyScalarError(errors, GENERAL_KEYS),
    },
    {
      id: 'placements',
      label: 'Placements',
      badgeCount: value.placements.length,
      hasError: errors.placements !== undefined || errors.placementsPerIndex.size > 0,
    },
    {
      id: 'timers',
      label: 'Timers',
      hasError: anyScalarError(errors, TIMER_KEYS),
    },
    {
      id: 'availability',
      label: 'Availability',
      hasError: anyScalarError(errors, AVAILABILITY_KEYS),
    },
    {
      id: 'detail-view',
      label: 'Detail view',
      hasError: detailViewHasError(errors),
    },
    {
      id: 'quests',
      label: 'Quests',
      badgeCount: value.quests.length,
      hasError: errors.quests !== undefined || errors.questsPerIndex.size > 0,
    },
    {
      id: 'milestones',
      label: 'Milestones',
      badgeCount: value.milestones.length,
      hasError: errors.milestones !== undefined || errors.milestonesPerIndex.size > 0,
    },
  ]
}

/** True when any of the given scalar error keys carry a non-empty message. */
function anyScalarError(errors: TemplateErrors, keys: readonly (keyof TemplateErrors)[]): boolean {
  return hasPresentMessageInFields(errors, keys)
}

/** True when any field on the detail-view sub-error map has a message. */
function detailViewHasError(errors: TemplateErrors): boolean {
  return hasPresentMessageInFields(errors.detailViewErrors, DETAIL_VIEW_ERROR_KEYS)
}
