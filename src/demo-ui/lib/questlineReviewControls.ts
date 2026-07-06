import { useQuestlineRegistry } from '@/app/questline-simulator'
import type { ActiveQuestline } from '@/app/questline-simulator'

/** Completes the active quest and advances the review state like earned progress would. */
export function completeQuestForReview(questlineId: string, questIndex: number): void {
  useQuestlineRegistry.setState((state) => {
    const currentQuestline = state.items.get(questlineId)
    if (!currentQuestline) return {}

    const updatedQuestline = completeQuestlineQuestForReview(currentQuestline, questIndex, Date.now())
    if (updatedQuestline === currentQuestline) return {}

    const items = new Map(state.items)
    items.set(questlineId, updatedQuestline)
    return { items }
  })
}

function completeQuestlineQuestForReview(
  questline: ActiveQuestline,
  questIndex: number,
  completedAt: number,
): ActiveQuestline {
  const quest = questline.quests[questIndex]
  if (!quest || quest.status !== 'in_progress') return questline

  const quests = questline.quests.map((currentQuest, index) => {
    if (index === questIndex) {
      return {
        ...currentQuest,
        progressCurrent: currentQuest.progressTarget,
        status: 'unclaimed' as const,
      }
    }

    if (index === questIndex + 1 && currentQuest.status === 'locked') {
      return { ...currentQuest, status: 'in_progress' as const }
    }

    return currentQuest
  })

  const allQuestsProgressComplete =
    quests.length > 0 &&
    quests.every((currentQuest) => currentQuest.status === 'unclaimed' || currentQuest.status === 'completed')

  return {
    ...questline,
    quests,
    allQuestsCompletedAt:
      allQuestsProgressComplete && questline.allQuestsCompletedAt === 0 ? completedAt : questline.allQuestsCompletedAt,
  }
}
