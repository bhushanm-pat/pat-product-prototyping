/**
 * QuestConfigList Component
 *
 * List of quest configurations with add/remove functionality.
 */

import React, { useEffect } from 'react'
import { Button } from '@/demo-ui/components/ui/Button'
import { Icon } from '@/demo-ui/components/ui/Icon'
import { QuestConfigItem } from './QuestConfigItem'
import type { QuestConfig, VisualStyle } from '@/app/questline-simulator'
import { MAX_QUESTS, MAX_QUESTS_FIGMA, DEFAULT_QUEST_CONFIG } from '@/app/questline-simulator'

interface QuestConfigListProps {
  /** Array of quest configurations */
  quests: QuestConfig[]
  /** Handler for quests change */
  onQuestsChange: (quests: QuestConfig[]) => void
  /** Whether to show per-quest rewards (false for simple quests) */
  showRewards: boolean
  /** Current visual style (affects max quests) */
  visualStyle: VisualStyle
  /** Whether the list is disabled */
  disabled?: boolean
}

/**
 * Renders the Quest Config List mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const QuestConfigList: React.FC<QuestConfigListProps> = ({
  quests,
  onQuestsChange,
  showRewards,
  visualStyle,
  disabled = false,
}) => {
  // Figma style has a limit of 4 quests (theme only has 4 quest icons)
  const maxQuests = visualStyle === 'figma' ? MAX_QUESTS_FIGMA : MAX_QUESTS

  useEffect(() => {
    if (quests.length > maxQuests) {
      onQuestsChange(quests.slice(0, maxQuests))
    }
  }, [maxQuests, onQuestsChange, quests])

  const handleQuestChange = (index: number, updated: Partial<QuestConfig>) => {
    const newQuests = [...quests]
    const existing = newQuests[index]
    if (!existing) return
    newQuests[index] = { ...existing, ...updated }
    onQuestsChange(newQuests)
  }

  const handleAddQuest = () => {
    if (quests.length < maxQuests) {
      onQuestsChange([
        ...quests,
        { ...DEFAULT_QUEST_CONFIG, rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false } },
      ])
    }
  }

  const handleRemoveQuest = (index: number) => {
    if (quests.length > 1) {
      const newQuests = quests.filter((_, i) => i !== index)
      onQuestsChange(newQuests)
    }
  }

  return (
    <div className='space-y-3'>
      <div className='flex items-center justify-between'>
        <label className='text-xs font-medium text-text-secondary uppercase tracking-wider'>Quests</label>
        {showRewards && quests.length < maxQuests && (
          <Button
            data-testid='quest-config-list-add-quest'
            variant='ghost'
            size='sm'
            onClick={handleAddQuest}
            disabled={disabled}
            className='text-xs text-accent'
          >
            <Icon name='plus' size={12} />
            Add Quest
          </Button>
        )}
      </div>

      <div className='space-y-2'>
        {quests.map((quest, index) => (
          <QuestConfigItem
            key={`${quest.progressEvent}-${String(index)}`}
            index={index}
            progressEvent={quest.progressEvent}
            onProgressEventChange={(event, newTarget) => {
              handleQuestChange(index, { progressEvent: event, target: newTarget })
            }}
            target={quest.target}
            onTargetChange={(target) => {
              handleQuestChange(index, { target })
            }}
            rewards={quest.rewards}
            onRewardsChange={(rewards) => {
              handleQuestChange(index, { rewards })
            }}
            showRewards={showRewards}
            canRemove={showRewards && quests.length > 2}
            onRemove={() => {
              handleRemoveQuest(index)
            }}
            disabled={disabled}
          />
        ))}
      </div>
    </div>
  )
}
