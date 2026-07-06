/**
 * Questline Translation Mock Data
 *
 * Demonstrates a flat translation workflow:
 * 1. Flatten all translatable strings + image URLs from a questline into a flat array
 * 2. Show source (English) on the left, target translation on the right
 * 3. Save stores the flat key→value map per (templateId, languageId)
 *
 * Backend principle: questline_templates_translations + quest_templates_translations
 * tables hold per-language overrides for display text and image URLs.
 *
 * Field source: docs/prd/monetisation/localization/tables/questline_questline_template.md
 *               docs/prd/monetisation/localization/tables/questline_quest_template.md
 */

import type { QuestlineTemplateDetail } from '@/backoffice/data/questlines/questlineTypes'
import { createTranslationAccessors, type TranslationEntry } from '@/backoffice/data/loyalty/translationShared'

export type { TranslationEntry }

// ============================================================================
// Translatable Field Definitions — questline_questline_template
// ============================================================================

const QUESTLINE_TEXT_FIELDS: Array<{ field: keyof QuestlineTemplateDetail; label: string }> = [
  { field: 'displayName', label: 'Display Name' },
  { field: 'displayNameShort', label: 'Display Name (Short)' },
  { field: 'displayDescription', label: 'Description' },
  { field: 'displayDescriptionShort', label: 'Description (Short)' },
  { field: 'displayTagline', label: 'Tagline' },
]

const QUESTLINE_URL_FIELDS: Array<{ field: keyof QuestlineTemplateDetail; label: string }> = [
  { field: 'termUrl', label: 'Terms URL' },
  { field: 'iconSmall', label: 'Icon (Small)' },
  { field: 'iconLarge', label: 'Icon (Large)' },
  { field: 'iconInbox', label: 'Icon (Inbox)' },
  { field: 'iconHome', label: 'Icon (Home)' },
]

const DETAIL_VIEW_URL_FIELDS: Array<{ field: string; label: string }> = [
  { field: 'listHeaderImageUrl', label: 'Detail View — Header Image' },
  { field: 'listHeaderImageUrlUserLost', label: 'Detail View — Header Image (User Lost)' },
  { field: 'completedHeaderUrl', label: 'Detail View — Completed Header' },
  { field: 'figmaBackgroundImage', label: 'Detail View — Figma Background' },
  { field: 'figmaHeaderImageActive', label: 'Detail View — Figma Header (Active)' },
  { field: 'figmaHeaderImageSuccess', label: 'Detail View — Figma Header (Success)' },
  { field: 'figmaHeaderImageFail', label: 'Detail View — Figma Header (Fail)' },
  { field: 'figmaRewardsImageActive', label: 'Detail View — Figma Rewards (Active)' },
  { field: 'figmaRewardsImageClaimed', label: 'Detail View — Figma Rewards (Claimed)' },
  { field: 'figmaRewardsImageFail', label: 'Detail View — Figma Rewards (Fail)' },
  { field: 'figmaRewardsImageUnclaimed', label: 'Detail View — Figma Rewards (Unclaimed)' },
]

// ============================================================================
// Translatable Field Definitions — questline_quest_template
// ============================================================================

const QUEST_TEXT_FIELDS: Array<{ field: string; label: string }> = [
  { field: 'displayName', label: 'Display Name' },
  { field: 'displayDescription', label: 'Description' },
]

const QUEST_URL_FIELDS: Array<{ field: string; label: string }> = [
  { field: 'termUrl', label: 'Terms URL' },
  { field: 'actionUrl', label: 'Action URL' },
  { field: 'iconSmall', label: 'Icon (Small)' },
  { field: 'iconLarge', label: 'Icon (Large)' },
  { field: 'iconInbox', label: 'Icon (Inbox)' },
  { field: 'iconHome', label: 'Icon (Home)' },
  { field: 'iconActiveUrl', label: 'Icon (Active)' },
  { field: 'iconLockedUrl', label: 'Icon (Locked)' },
  { field: 'iconCompletedUrl', label: 'Icon (Completed)' },
  { field: 'iconUnclaimedUrl', label: 'Icon (Unclaimed)' },
  { field: 'rewardIconUrl', label: 'Reward Icon' },
]

// ============================================================================
// Flatten: QuestlineTemplateDetail → TranslationEntry[]
// ============================================================================

function createTranslationEntry(key: string, label: string, sourceValue: string, isUrl: boolean): TranslationEntry {
  return { key, label, sourceValue, isUrl }
}

function getQuestlineFieldEntries(
  detail: QuestlineTemplateDetail,
  fields: Array<{ field: keyof QuestlineTemplateDetail; label: string }>,
  isUrl: boolean,
): TranslationEntry[] {
  return fields.map(({ field, label }) => {
    const value = detail[field]
    return createTranslationEntry(
      `questline.${field}`,
      `Questline — ${label}`,
      typeof value === 'string' ? value : '',
      isUrl,
    )
  })
}

function getDetailViewEntries(detail: QuestlineTemplateDetail): TranslationEntry[] {
  return DETAIL_VIEW_URL_FIELDS.map(({ field, label }) => {
    const value = detail.detailView[field as keyof typeof detail.detailView]
    return createTranslationEntry(
      `questline.detailView.${field}`,
      `Questline — ${label}`,
      typeof value === 'string' ? value : '',
      true,
    )
  })
}

function getQuestFieldEntries(
  quest: QuestlineTemplateDetail['quests'][number],
  prefix: string,
  questLabel: string,
  fields: Array<{ field: string; label: string }>,
  isUrl: boolean,
): TranslationEntry[] {
  return fields.map(({ field, label }) => {
    const value = quest[field as keyof typeof quest]
    return createTranslationEntry(
      `${prefix}.${field}`,
      `${questLabel} — ${label}`,
      typeof value === 'string' ? value : '',
      isUrl,
    )
  })
}

function getQuestActionTargetEntries(
  quest: QuestlineTemplateDetail['quests'][number],
  prefix: string,
  questLabel: string,
): TranslationEntry[] {
  return quest.actionTargets
    .filter((target) => target.type === 'URL')
    .map((target) =>
      createTranslationEntry(
        `${prefix}.actionTargets[${target.id}].url`,
        `${questLabel} — Action Target URL (${target.id})`,
        target.url,
        true,
      ),
    )
}

function getQuestEntries(quest: QuestlineTemplateDetail['quests'][number]): TranslationEntry[] {
  const prefix = `quest[${quest.id}]`
  const questLabel = `Quest ${String(quest.ranking + 1)} (${quest.name})`

  return [
    ...getQuestFieldEntries(quest, prefix, questLabel, QUEST_TEXT_FIELDS, false),
    ...getQuestFieldEntries(quest, prefix, questLabel, QUEST_URL_FIELDS, true),
    ...getQuestActionTargetEntries(quest, prefix, questLabel),
  ]
}

/**
 * Flatten a questline template detail into a flat array of translatable entries.
 * Extracts all display text and image URLs from the questline and its quests,
 * including detail view images and action target URLs.
 *
 * @param detail - The questline template detail to flatten
 * @returns Flat array of translation entries with English source values
 */
export function flattenQuestlineForTranslation(detail: QuestlineTemplateDetail): TranslationEntry[] {
  const sortedQuests = [...detail.quests].sort((a, b) => a.ranking - b.ranking)

  return [
    ...getQuestlineFieldEntries(detail, QUESTLINE_TEXT_FIELDS, false),
    ...getQuestlineFieldEntries(detail, QUESTLINE_URL_FIELDS, true),
    ...getDetailViewEntries(detail),
    ...sortedQuests.flatMap(getQuestEntries),
  ]
}

// ============================================================================
// Translation Storage (in-memory mock)
// ============================================================================

const translations = createTranslationAccessors<number>()

export const getTranslation = translations.getTranslation
export const getTranslationState = translations.getTranslationState
export const saveTranslation = translations.saveTranslation

// ============================================================================
// Pre-populated Demo Translations (Daily Challenges — template ID 1)
// ============================================================================

// German translations
saveTranslation(1, 'de', {
  'questline.displayName': 'Tägliche Herausforderungen',
  'questline.displayNameShort': 'Täglich',
  'questline.displayDescription': 'Erfülle tägliche Aufgaben und verdiene Belohnungen',
  'questline.displayDescriptionShort': 'Tägliche Quests für Belohnungen abschließen',
  'questline.displayTagline': 'Jeden Tag neue Herausforderungen!',
  'quest[q1-daily-1].displayName': 'Morgendlicher Dreh',
  'quest[q1-daily-1].displayDescription': 'Spiele ein beliebiges Slot-Spiel',
  'quest[q1-daily-2].displayName': 'Dreh-Krieger',
  'quest[q1-daily-2].displayDescription': 'Drehe mindestens SC 5 auf ein beliebiges Spiel',
  'quest[q1-daily-3].displayName': 'Glücklicher Gewinner',
  'quest[q1-daily-3].displayDescription': 'Gewinne 3 Mal an einem beliebigen Slot',
})

saveTranslation(
  1,
  'de',
  {
    'questline.displayName': 'Tägliche Herausforderungen',
    'questline.displayNameShort': 'Täglich',
    'questline.displayDescription': 'Erfülle tägliche Aufgaben und verdiene Belohnungen',
    'questline.displayDescriptionShort': 'Tägliche Quests für Belohnungen abschließen',
    'questline.displayTagline': 'Jeden Tag neue Gewinne!',
    'quest[q1-daily-1].displayName': 'Morgendlicher Dreh',
    'quest[q1-daily-1].displayDescription': 'Spiele ein beliebiges Slot-Spiel',
    'quest[q1-daily-2].displayName': 'Dreh-Krieger',
    'quest[q1-daily-2].displayDescription': 'Drehe mindestens SC 5 auf ein beliebiges Spiel',
    'quest[q1-daily-3].displayName': 'Glücklicher Gewinner',
    'quest[q1-daily-3].displayDescription': 'Gewinne 3 Mal an einem beliebigen Slot',
  },
  'submit',
  'questline.displayTagline',
)

// French translations
saveTranslation(1, 'fr', {
  'questline.displayName': 'Défis Quotidiens',
  'questline.displayNameShort': 'Quotidien',
  'questline.displayDescription': 'Complétez les tâches quotidiennes pour gagner des récompenses',
  'questline.displayDescriptionShort': 'Complétez les quêtes quotidiennes pour des récompenses',
  'questline.displayTagline': 'De nouveaux défis chaque jour !',
  'quest[q1-daily-1].displayName': 'Tour Matinal',
  'quest[q1-daily-1].displayDescription': "Jouez à n'importe quel jeu de machines à sous",
  'quest[q1-daily-2].displayName': 'Guerrier du Spin',
  'quest[q1-daily-2].displayDescription': "Tournez au moins SC 5 sur n'importe quel jeu",
  'quest[q1-daily-3].displayName': 'Chanceux Gagnant',
  'quest[q1-daily-3].displayDescription': "Gagnez 3 fois sur n'importe quelle machine à sous",
})

// Finnish translations
saveTranslation(1, 'fi', {
  'questline.displayName': 'Päivittäiset Haasteet',
  'questline.displayNameShort': 'Päivittäin',
  'questline.displayDescription': 'Suorita päivittäisiä tehtäviä ja ansaitse palkintoja',
  'questline.displayDescriptionShort': 'Suorita päivittäiset tehtävät palkintojen saamiseksi',
  'questline.displayTagline': 'Uusia haasteita joka päivä!',
  'quest[q1-daily-1].displayName': 'Aamupyöräytys',
  'quest[q1-daily-1].displayDescription': 'Pelaa mitä tahansa kolikkopeli',
  'quest[q1-daily-2].displayName': 'Pyörityssoturi',
  'quest[q1-daily-2].displayDescription': 'Pyöritä vähintään SC 5 missä tahansa pelissä',
  'quest[q1-daily-3].displayName': 'Onnekas Voittaja',
  'quest[q1-daily-3].displayDescription': 'Voita 3 kertaa missä tahansa kolikkopelissä',
})

// Klingon translations
saveTranslation(1, 'tlh', {
  'questline.displayName': "Hoch jaj qu'",
  'questline.displayNameShort': 'Hoch jaj',
  'questline.displayDescription': "Hoch jaj qu' Data' 'ej pagh Suq",
  'questline.displayDescriptionShort': "Hoch jaj qu' Data' pagh Suq",
  'questline.displayTagline': "Hoch jaj chu' qu'!",
  'quest[q1-daily-1].displayName': 'po QujmeH mIw',
  'quest[q1-daily-1].displayDescription': "Quj vay' Quj",
  'quest[q1-daily-2].displayName': "noH SuvwI'",
  'quest[q1-daily-2].displayDescription': "vagh DoQmey yInob vay' Quj",
  'quest[q1-daily-3].displayName': "Do' QapwI'",
  'quest[q1-daily-3].displayDescription': "wej Qap vay' Quj",
})
