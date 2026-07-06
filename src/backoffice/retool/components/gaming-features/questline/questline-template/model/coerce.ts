// Coerce helpers for QuestlineTemplate. Extracted from types.ts so each file
// stays under the 500-line limit. All functions return strict types from
// loose JSON blobs received via the Retool state bridge.

import { defineDto } from '@/backoffice/retool/shared/dto'
import { readBoolean } from '@/backoffice/retool/shared/retool'
import {
  PROGRESS_DISPLAY_MODE_VALUES,
  QUESTLINE_TYPE_VALUES,
  START_TRIGGER_VALUES,
  type ProgressDisplayMode,
  type QuestlineTemplate,
  type QuestlineType,
  type StartTrigger,
} from './types'
import { coerceDetailView, coerceFigmaImages, coerceQuestImages } from './detailViewCoerce'
import { asStringArray, coerceOneOf, numOrNull, strOrEmpty, strOrNull } from './coercePrimitives'
import { coerceMilestone, coercePlacement, coerceQuest } from './questCoerce'

/**
 * Mirrors prod admin DTO `CreateOrUpdateQuestlineTemplateAdminRequest` +
 * `QuestlineTemplateAdminDto`
 * (`backend/engagement-crm-service/quest/admin/server-api/src/main/java/admin/models/quest/create/`).
 * Quests are sorted by ranking after coerce per prod retool's editor-load
 * behaviour. `draftRewards` (UI-only) is hydrated post-load by the two-
 * phase reward splice (ADR-0003).
 */
const templateDto = defineDto<QuestlineTemplate>({
  // Identity: prod's GET response always carries `templateCode` (string).
  // Empty `templateCode` is acceptable — the prod retool wires the `code:
  // ''` returned by an in-progress save through the same load path.
  identity: (parsed) => typeof parsed['templateCode'] === 'string',
  fields: {
    templateId: {
      kind: 'custom',
      camel: 'templateId',
      snake: 'template_id',
      empty: null,
      coerce: (raw) => numOrNull(raw),
    },
    templateCode: {
      kind: 'string|null',
      camel: 'templateCode',
      snake: 'template_code',
      empty: null,
    },
    name: {
      kind: 'custom',
      camel: 'name',
      snake: 'name',
      empty: '',
      coerce: (raw) => strOrEmpty(raw),
    },
    displayName: {
      kind: 'custom',
      camel: 'displayName',
      snake: 'display_name',
      empty: '',
      coerce: (raw) => strOrEmpty(raw),
    },
    displayDescription: {
      kind: 'custom',
      camel: 'displayDescription',
      snake: 'display_description',
      empty: null,
      coerce: (raw) => strOrNull(raw),
    },
    displayDescriptionShort: {
      kind: 'custom',
      camel: 'displayDescriptionShort',
      snake: 'display_description_short',
      empty: null,
      coerce: (raw) => strOrNull(raw),
    },
    displayTagline: {
      kind: 'custom',
      camel: 'displayTagline',
      snake: 'display_tagline',
      empty: null,
      coerce: (raw) => strOrNull(raw),
    },
    displayNameShort: {
      kind: 'custom',
      camel: 'displayNameShort',
      snake: 'display_name_short',
      empty: '',
      coerce: (raw) => strOrEmpty(raw),
    },
    active: {
      kind: 'custom',
      camel: 'active',
      snake: 'active',
      empty: false,
      coerce: (raw) => readBoolean(raw),
    },
    test: {
      kind: 'custom',
      camel: 'test',
      snake: 'test',
      empty: false,
      coerce: (raw) => readBoolean(raw),
    },
    timeLimited: {
      kind: 'custom',
      camel: 'timeLimited',
      snake: 'time_limited',
      empty: false,
      coerce: (raw) => readBoolean(raw),
    },
    availableFrom: {
      kind: 'custom',
      camel: 'availableFrom',
      snake: 'available_from',
      empty: null,
      coerce: (raw) => strOrNull(raw),
    },
    availableTo: {
      kind: 'custom',
      camel: 'availableTo',
      snake: 'available_to',
      empty: null,
      coerce: (raw) => strOrNull(raw),
    },
    minutesToStart: {
      kind: 'custom',
      camel: 'minutesToStart',
      snake: 'minutes_to_start',
      empty: 60,
      loadDefault: null,
      coerce: (raw) => numOrNull(raw),
    },
    minutesToComplete: {
      kind: 'custom',
      camel: 'minutesToComplete',
      snake: 'minutes_to_complete',
      empty: 60,
      loadDefault: null,
      coerce: (raw) => numOrNull(raw),
    },
    minutesToClaimRewards: {
      kind: 'custom',
      camel: 'minutesToClaimRewards',
      snake: 'minutes_to_claim_rewards',
      empty: 60,
      loadDefault: null,
      coerce: (raw) => numOrNull(raw),
    },
    questlineType: {
      kind: 'custom',
      camel: 'questlineType',
      snake: 'questline_type',
      empty: 'SIMPLE_QUEST',
      coerce: (raw) => coerceQuestlineType(raw),
    },
    startTrigger: {
      kind: 'custom',
      camel: 'startTrigger',
      snake: 'start_trigger',
      empty: 'ASSIGNED',
      coerce: (raw) => coerceStartTrigger(raw),
    },
    progressDisplayMode: {
      kind: 'custom',
      camel: 'progressDisplayMode',
      snake: 'progress_display_mode',
      empty: 'PERCENTAGE',
      coerce: (raw) => coerceProgressDisplayMode(raw),
    },
    optInRequired: {
      kind: 'custom',
      camel: 'optInRequired',
      snake: 'opt_in_required',
      empty: false,
      coerce: (raw) => readBoolean(raw),
    },
    termUrl: {
      kind: 'custom',
      camel: 'termUrl',
      snake: 'term_url',
      empty: null,
      coerce: (raw) => strOrNull(raw),
    },
    initialUnlockedCount: {
      kind: 'custom',
      camel: 'initialUnlockedCount',
      snake: 'initial_unlocked_count',
      empty: null,
      coerce: (raw) => numOrNull(raw),
    },
    tags: {
      kind: 'custom',
      camel: 'tags',
      snake: 'tags',
      empty: [],
      coerce: (raw) => asStringArray(raw),
    },
    version: {
      kind: 'custom',
      camel: 'version',
      snake: 'version',
      empty: 1,
      // Prod stores INTEGER; only finite numbers round-trip as the
      // optimistic-lock counter. Strings/missing → 1 (matches G-DB-09).
      coerce: (raw) => (typeof raw === 'number' && Number.isFinite(raw) ? raw : 1),
    },
    detailView: {
      kind: 'custom',
      camel: 'detailView',
      snake: 'detail_view',
      empty: {
        type: 'SIMPLE_QUEST_POPUP',
        theme: null,
        listHeaderImageUrl: '',
        listHeaderImageUrlUserLost: null,
        completedHeaderUrl: null,
        linkBackToSelectedQuestlineTemplateCode: null,
        figmaJsonConfig: null,
        figmaImages: null,
      },
      coerce: (raw) => coerceDetailView(raw),
    },
    placements: {
      kind: 'array',
      camel: 'placements',
      snake: 'placements',
      empty: [],
      coerceElement: (raw) => coercePlacement(raw),
    },
    quests: {
      // Prod retool's editor-load sorts quests by `ranking` after coerce —
      // a per-element `kind: 'array'` can't reorder, so coerce the whole
      // array in one go.
      kind: 'custom',
      camel: 'quests',
      snake: 'quests',
      empty: [],
      coerce: (raw) =>
        Array.isArray(raw)
          ? raw
              .map(coerceQuest)
              .slice()
              .sort((a, b) => a.ranking - b.ranking)
          : [],
    },
    milestones: {
      kind: 'array',
      camel: 'milestones',
      snake: 'milestones',
      empty: [],
      coerceElement: (raw) => coerceMilestone(raw),
    },
  },
})

/** Coerce a loose raw loaded object into a strict QuestlineTemplate. */
export function coerceLoadedTemplate(raw: unknown): QuestlineTemplate | null {
  return templateDto.coerce(raw)
}

// ── private utilities ────────────────────────────────────────────────────

/** Coerce an unknown to a valid QuestlineType, defaulting to SIMPLE_QUEST. */
function coerceQuestlineType(v: unknown): QuestlineType {
  return coerceOneOf(v, QUESTLINE_TYPE_VALUES, 'SIMPLE_QUEST')
}

/** Coerce an unknown to a valid StartTrigger, defaulting to ASSIGNED. */
function coerceStartTrigger(v: unknown): StartTrigger {
  return coerceOneOf(v, START_TRIGGER_VALUES, 'ASSIGNED')
}

/** Coerce an unknown to a valid ProgressDisplayMode, defaulting to PERCENTAGE. */
function coerceProgressDisplayMode(v: unknown): ProgressDisplayMode {
  return coerceOneOf(v, PROGRESS_DISPLAY_MODE_VALUES, 'PERCENTAGE')
}

export { coerceDetailView, coerceFigmaImages, coerceQuestImages }
export { coerceActionTarget, coerceMilestone, coercePlacement, coerceQuest } from './questCoerce'
