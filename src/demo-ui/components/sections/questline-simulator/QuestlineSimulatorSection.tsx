/**
 * QuestlineSimulatorSection Component
 *
 * Main container for the questline simulator editor.
 * Supports multiple questlines with a list view and add/remove functionality.
 */

import React, { useState, useCallback, useMemo } from 'react'
import { Section } from '../Section'
import { TypeSelector } from './TypeSelector'
import { DurationSelector } from './DurationSelector'
import { ClaimWindowSelector } from './ClaimWindowSelector'
import { QuestConfigList } from './QuestConfigList'
import { BonusRewardConfig } from './BonusRewardConfig'
import { SimulatorControls } from './SimulatorControls'
import { LiveStatusDisplay } from './LiveStatusDisplay'
import { StatusTable, type StatusTableColumn, type StatusTableRow } from '@/demo-ui/components/ui/feedback/StatusTable'
import { EmptyState } from '@/demo-ui/components/ui/feedback/EmptyState'
import { Button } from '@/demo-ui/components/ui/Button'
import { SimulatorAdvancedOptions } from '@/demo-ui/components/sections/simulators/SimulatorAdvancedOptions'
import { usePublishSimulatorDiagnostics } from '@/demo-ui/stores/useDemoUiDiagnosticsStore'
import { useSimulatorListController } from '@/demo-ui/hooks/useSimulatorListController'
import { formatTimeRemaining } from '@/demo-ui/lib/formatTime'
import {
  useQuestlineActions,
  useQuestlineEntries,
  validateConfig,
  DEFAULT_BONUS_CONFIG,
  DEFAULT_CLAIM_WINDOW_MINUTES,
  DEFAULT_DURATION_MINUTES,
  MAX_QUESTS,
  MAX_QUESTS_FIGMA,
} from '@/app/questline-simulator'
import { calculatePhase } from '@/app/questline-simulator/utils/calculatePhase'
import type {
  QuestlineConfig,
  QuestConfig,
  VisualStyle,
  RewardConfig,
  ActiveQuestline,
} from '@/app/questline-simulator'
import { coalesce } from '@/shared/utils/guards'
import {
  QUESTLINE_REVIEW_PRESETS,
  createSimpleConfig,
  getQuestlineLabel,
  isQuestlinePresetActive,
  resizeQuestList,
  type QuestlineReviewPreset,
} from './questlineSimulatorModel'

/** Table columns for active questlines */
const QUESTLINE_COLUMNS: StatusTableColumn[] = [
  { key: 'type', label: 'Type' },
  { key: 'progress', label: 'Progress' },
  { key: 'status', label: 'Status' },
]

/**
 * Renders the Questline Simulator Section mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const QuestlineSimulatorSection: React.FC = () => {
  // Store hooks
  const { create, remove } = useQuestlineActions()
  const entries = useQuestlineEntries()
  const hasQuestlines = entries.length > 0

  const {
    now,
    selectedId: selectedQuestlineId,
    setSelectedId: setSelectedQuestlineId,
    errors,
    setErrors,
    createFromConfig: createQuestlineFromConfig,
    removeItem: handleRemoveQuestline,
  } = useSimulatorListController<QuestlineConfig, ActiveQuestline>({
    idPrefix: 'questline',
    entries,
    create,
    remove,
    validate: validateConfig,
  })

  // Local config state for new questlines
  const [visualStyle, setVisualStyle] = useState<VisualStyle>('normal')
  const [quests, setQuests] = useState<QuestConfig[]>(() => createSimpleConfig())
  const [bonusReward, setBonusReward] = useState<RewardConfig>({ ...DEFAULT_BONUS_CONFIG })
  const [durationMinutes, setDurationMinutes] = useState(DEFAULT_DURATION_MINUTES)
  const [claimWindowMinutes, setClaimWindowMinutes] = useState(DEFAULT_CLAIM_WINDOW_MINUTES)
  usePublishSimulatorDiagnostics('questline', {
    activeCount: entries.length,
    errors,
    selectedId: selectedQuestlineId,
  })

  const isSimple = quests.length === 1
  const maxQuestCount = visualStyle === 'figma' ? MAX_QUESTS_FIGMA : MAX_QUESTS
  const minQuestCount = visualStyle === 'sequential_slim' ? 2 : 1

  // Handle quick quest-count change: keep configured quests, randomize new ones
  const handleQuestCountChange = useCallback(
    (count: number) => {
      setQuests(resizeQuestList(quests, count))
      setErrors([])
    },
    [quests, setErrors],
  )

  // Handle visual style change
  const handleVisualStyleChange = useCallback(
    (newStyle: VisualStyle) => {
      setVisualStyle(newStyle)
      if (newStyle === 'figma' && quests.length > MAX_QUESTS_FIGMA) {
        setQuests(quests.slice(0, MAX_QUESTS_FIGMA))
      } else if (newStyle === 'sequential_slim' && quests.length < 2) {
        setQuests(resizeQuestList(quests, 2))
      }
      setErrors([])
    },
    [quests, setErrors],
  )

  const handleAddQuestline = useCallback(() => {
    createQuestlineFromConfig({
      visualStyle,
      quests,
      bonusReward,
      durationMinutes,
      claimWindowMinutes,
    })
  }, [visualStyle, quests, bonusReward, durationMinutes, claimWindowMinutes, createQuestlineFromConfig])

  const handleGeneratePreset = useCallback(
    (preset: QuestlineReviewPreset) => {
      const presetQuests = preset.quests()
      setVisualStyle(preset.visualStyle)
      setQuests(presetQuests)
      createQuestlineFromConfig({
        visualStyle: preset.visualStyle,
        quests: presetQuests,
        bonusReward,
        durationMinutes,
        claimWindowMinutes,
      })
    },
    [bonusReward, durationMinutes, claimWindowMinutes, createQuestlineFromConfig],
  )

  // Build table rows from entries
  const tableRows: StatusTableRow[] = useMemo(() => {
    return entries.map(([id, questline], index) => {
      const phase = calculatePhase(
        questline.expiresAt,
        questline.allQuestsCompletedAt,
        coalesce(questline.config.claimWindowMinutes, 0),
        now,
      )
      const isExpired = phase === 'expired'
      const isCompleted = questline.bonusReward.claimed
      const label = getQuestlineLabel(questline)
      const rowLabel = `${label} #${String(index + 1)}`
      const completedQuests = questline.quests.filter(
        (q) => q.status === 'completed' || q.status === 'unclaimed',
      ).length
      const progress = `${String(completedQuests)}/${String(questline.quests.length)}`

      let status: string
      if (isCompleted) status = 'Claimed'
      else if (phase === 'claim') status = 'Claim'
      else if (isExpired) status = 'Expired'
      else status = formatTimeRemaining(questline.expiresAt)

      return {
        id,
        ariaLabel: `Select ${label} questline ${String(index + 1)}, ${progress} complete, ${status}`,
        cells: { type: rowLabel, progress, status },
        isSelected: selectedQuestlineId === id,
        onClick: () => {
          setSelectedQuestlineId(id)
        },
        onRemove: () => {
          handleRemoveQuestline(id)
        },
        removeLabel: `Remove ${label} questline ${String(index + 1)}, ${progress} complete, ${status}`,
      }
    })
  }, [entries, selectedQuestlineId, setSelectedQuestlineId, handleRemoveQuestline, now])

  return (
    <div className='space-y-0'>
      {/* Active Questlines List */}
      <Section title={`Active Questlines (${String(entries.length)})`} defaultOpen data-testid='questline-list-section'>
        {entries.length === 0 ? (
          <EmptyState
            action={
              <Button data-testid='questline-empty-start' onClick={handleAddQuestline} size='sm' variant='primary'>
                Start Questline
              </Button>
            }
            data-testid='questline-empty-state'
            description='Start a questline to inspect quest progress, claim windows, and expiry.'
            size='sm'
            title='No active questlines'
            variant='dashed'
          />
        ) : (
          <StatusTable columns={QUESTLINE_COLUMNS} rows={tableRows} showRemove />
        )}
      </Section>

      {/* Live Status for Selected Questline */}
      {selectedQuestlineId && (
        <Section title='Selected Questline Status' defaultOpen data-testid='questline-status-section'>
          <LiveStatusDisplay questlineId={selectedQuestlineId} />
        </Section>
      )}

      {/* Add New Questline Form */}
      <Section
        title='Add New Questline'
        defaultOpen={!hasQuestlines}
        openWhenDefaultOpen
        data-testid='questline-add-section'
      >
        <div className='space-y-4'>
          <div className='space-y-2'>
            <div className='text-[10px] font-medium text-text-tertiary uppercase tracking-wider'>Review Presets</div>
            <div aria-label='Questline review presets' className='grid grid-cols-2 gap-2' role='group'>
              {QUESTLINE_REVIEW_PRESETS.map((preset) => {
                const isActive = isQuestlinePresetActive(preset, visualStyle, quests)
                return (
                  <Button
                    aria-pressed={isActive}
                    data-testid={`questline-preset-${preset.id}`}
                    key={preset.id}
                    onClick={() => {
                      handleGeneratePreset(preset)
                    }}
                    size='sm'
                    variant={isActive ? 'primary' : 'secondary'}
                  >
                    {preset.label}
                  </Button>
                )
              })}
            </div>
          </div>

          <TypeSelector
            questCount={quests.length}
            maxQuestCount={maxQuestCount}
            minQuestCount={minQuestCount}
            onQuestCountChange={handleQuestCountChange}
            visualStyle={visualStyle}
            onVisualStyleChange={handleVisualStyleChange}
            disabled={false}
          />
          <DurationSelector duration={durationMinutes} onDurationChange={setDurationMinutes} disabled={false} />
          <ClaimWindowSelector value={claimWindowMinutes} onChange={setClaimWindowMinutes} disabled={false} />
          <SimulatorAdvancedOptions
            data-testid='questline-advanced-options'
            summary={`${String(quests.length)} ${quests.length === 1 ? 'quest' : 'quests'} · bonus`}
          >
            <QuestConfigList
              quests={quests}
              onQuestsChange={setQuests}
              showRewards={!isSimple}
              visualStyle={visualStyle}
              disabled={false}
            />
            <BonusRewardConfig bonusReward={bonusReward} onBonusRewardChange={setBonusReward} disabled={false} />
          </SimulatorAdvancedOptions>
          <SimulatorControls
            isActive={false}
            onStart={handleAddQuestline}
            onReset={() => {
              setErrors([])
            }}
            errors={errors}
          />
        </div>
      </Section>
    </div>
  )
}
