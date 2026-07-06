import { useMemo, useRef, useState, type FC } from 'react'
import { Badge, Field, FieldGrid, ImageUrlGrid, ImageUrlSlot, Input } from '@/backoffice/retool/shared/ui'
import {
  RewardPicker,
  type Reward,
  type RewardPickerConfig,
  type RewardType,
} from '@/backoffice/retool/shared/pickers/rewards-picker'
import type { ConfirmDialogController } from '@/backoffice/retool/shared/retool'
import { MasterDetailSection } from '@/backoffice/retool/shared/editor'
import {
  isRandomRewardsArrayBlock,
  renumberLevels,
  type RandomRewardsArrayBlock,
} from '@/backoffice/retool/components/gaming-features/meta-game/place-puzzle-template/model/helpers'
import {
  renderLevelRow,
  levelKey,
} from '@/backoffice/retool/components/gaming-features/meta-game/place-puzzle-template/model/levelRow'
import type {
  PlacePuzzleTemplate,
  PuzzleLevel,
} from '@/backoffice/retool/components/gaming-features/meta-game/place-puzzle-template/model/types'
import { EMPTY_LEVEL } from '@/backoffice/retool/components/gaming-features/meta-game/place-puzzle-template/model/types'
import type { TemplateErrors } from '@/backoffice/retool/components/gaming-features/meta-game/place-puzzle-template/validation/validation'
import styles from '@/backoffice/retool/components/gaming-features/meta-game/place-puzzle-template/PlacePuzzleTemplateEditor.module.css'

/** Props for the levels section. */
export interface LevelsSectionProps {
  value: PlacePuzzleTemplate
  errors: TemplateErrors
  pickerConfig: RewardPickerConfig
  removeDialog: ConfirmDialogController
  onChange: (next: PlacePuzzleTemplate) => void
}

const PURCHASE_OFFER_ONLY_TYPES: readonly RewardType[] = ['purchase_offer']

/** Section that renders levels through the canonical master/detail editor. */
export const LevelsSection: FC<LevelsSectionProps> = ({ value, errors, pickerConfig, removeDialog, onChange }) => {
  const [selectedIdx, setSelectedIdx] = useState(0)
  const safeIdx = Math.min(selectedIdx, Math.max(0, value.levels.length - 1))
  const onAddLevel = (): void => {
    const next = renumberLevels([...value.levels, { ...EMPTY_LEVEL }])
    onChange({ ...value, levels: next })
    setSelectedIdx(next.length - 1)
  }
  const onLevelChange = (idx: number, patch: Partial<PuzzleLevel>): void => {
    const nextLevels = value.levels.map((l, i) => (i === idx ? { ...l, ...patch } : l))
    onChange({ ...value, levels: nextLevels })
  }
  const onRequestRemove = (idx: number): void => {
    void removeDialog
      .ask({
        title: 'Remove this level?',
        message: 'The level and its reward configuration will be discarded.',
        confirmLabel: 'Remove',
      })
      .then((ok) => {
        if (!ok) return
        const filtered = value.levels.filter((_, i) => i !== idx)
        onChange({ ...value, levels: renumberLevels(filtered) })
        setSelectedIdx((prev) => Math.max(0, Math.min(prev, filtered.length - 1)))
      })
  }
  const onMoveLevel = (from: number, to: number): void => {
    const next = value.levels.slice()
    const [moved] = next.splice(from, 1)
    if (moved === undefined) return
    next.splice(to, 0, moved)
    onChange({ ...value, levels: renumberLevels(next) })
    setSelectedIdx(to)
  }
  return (
    <MasterDetailSection<PuzzleLevel>
      sectionTestid='ppt-section-levels'
      data-testid='ppt-level'
      title='Levels'
      subtitle='Each level defines puzzle size, board artwork, progress icons, and 1–3 reward atoms.'
      errorMessage={errors.levels}
      errorMessageTestid='ppt-levels-error'
      items={value.levels}
      selectedIndex={safeIdx}
      onSelect={setSelectedIdx}
      onAdd={onAddLevel}
      onRemove={onRequestRemove}
      onMove={onMoveLevel}
      masterTitle='Levels'
      addLabel='+ Add level'
      emptyMessage='Add at least one level.'
      rowKey={levelKey}
      renderRow={(level, idx) => renderLevelRow(level, idx, errors)}
      renderDetail={(level, idx) => (
        <LevelDetail
          index={idx}
          level={level}
          errors={errors.perLevel[idx]}
          pickerConfig={pickerConfig}
          useCommonBackground={value.useCommonBackground}
          onChange={(patch) => onLevelChange(idx, patch)}
        />
      )}
    />
  )
}

/** Per-level detail props. */
interface LevelDetailProps {
  index: number
  level: PuzzleLevel
  errors: TemplateErrors['perLevel'][number] | undefined
  pickerConfig: RewardPickerConfig
  useCommonBackground: boolean
  onChange: (patch: Partial<PuzzleLevel>) => void
}

/** Detail pane for one level: size, artwork, and reward picker. */
const LevelDetail: FC<LevelDetailProps> = ({ index, level, errors, pickerConfig, useCommonBackground, onChange }) => {
  const onRewardsChange = (rewards: Reward[]): void => {
    onChange({ draftRewards: rewards, rewardCodes: [] })
  }
  const e = errors ?? {}
  const levelPickerConfig = useMemo(
    () => ({
      ...pickerConfig,
      visibleTypes: visibleTypesForLevel(pickerConfig.visibleTypes, level.draftRewards),
    }),
    [pickerConfig, level.draftRewards],
  )
  return (
    <article className={styles.detailPane} data-testid={`ppt-level-${index}`}>
      <header className={styles.detailHead}>
        <div className={styles.detailTitleBlock}>
          <span className={styles.detailTitle}>Level {level.level}</span>
          <span className={styles.detailMeta}>Rank {String(index)} on the save payload</span>
        </div>
        <Badge data-testid={`ppt-level-${index}-size-badge`} tone='info'>
          {`${String(level.size)} x ${String(level.size)}`}
        </Badge>
      </header>
      <FieldGrid data-testid={`ppt-level-${index}-fields`}>
        <LevelSizeField index={index} level={level} error={e.size} onChange={onChange} />
      </FieldGrid>
      <LevelImageFields
        index={index}
        level={level}
        errors={e}
        useCommonBackground={useCommonBackground}
        onChange={onChange}
      />
      <Field label='Rewards (1..3)' error={e.rewards} slug={`ppt-level-${index}-rewards`}>
        <RewardPicker
          data-testid={`ppt-level-${index}-rewards`}
          value={level.draftRewards}
          onChange={onRewardsChange}
          config={levelPickerConfig}
        />
      </Field>
    </article>
  )
}

/** Props for the level-image-fields subcomponent. */
interface LevelImageFieldsProps {
  index: number
  level: PuzzleLevel
  errors: TemplateErrors['perLevel'][number]
  useCommonBackground: boolean
  onChange: (patch: Partial<PuzzleLevel>) => void
}

/** Per-level grid of size + image URL inputs. Extracted from `<LevelCard>` so
 *  the parent stays under the per-function line cap. */
const LevelImageFields: FC<LevelImageFieldsProps> = ({ index, level, errors: e, useCommonBackground, onChange }) => (
  <ImageUrlGrid
    heading='Level artwork'
    description={useCommonBackground ? 'Common background active' : 'Board + puzzle + progress states'}
    minColumnPx={300}
    data-testid={`ppt-level-${index}-artwork`}
  >
    <ImageUrlSlot
      label='Title image'
      description='Level header'
      required
      data-testid={`ppt-level-${index}-title-image`}
      value={level.titleImage}
      error={e.titleImage}
      onChange={(v) => onChange({ titleImage: v })}
    />
    {!useCommonBackground && (
      <ImageUrlSlot
        label='Background image'
        description='Board surface'
        required
        data-testid={`ppt-level-${index}-background-image`}
        value={level.backgroundImage}
        error={e.backgroundImage}
        onChange={(v) => onChange({ backgroundImage: v })}
      />
    )}
    <ImageUrlSlot
      label='Puzzle image'
      description='Piece source'
      required
      data-testid={`ppt-level-${index}-puzzle-image`}
      value={level.puzzleImage}
      error={e.puzzleImage}
      onChange={(v) => onChange({ puzzleImage: v })}
    />
    <ImageUrlSlot
      label='Active progress icon'
      description='Unclaimed piece'
      required
      data-testid={`ppt-level-${index}-icon-active`}
      value={level.progressIconActive}
      error={e.progressIconActive}
      onChange={(v) => onChange({ progressIconActive: v })}
    />
    <ImageUrlSlot
      label='Claimed progress icon'
      description='Claimed piece'
      required
      data-testid={`ppt-level-${index}-icon-claimed`}
      value={level.progressIconClaimed}
      error={e.progressIconClaimed}
      onChange={(v) => onChange({ progressIconClaimed: v })}
    />
  </ImageUrlGrid>
)

/** Per-level size NumberInput. */
interface LevelSizeFieldProps {
  index: number
  level: PuzzleLevel
  error: string | undefined
  onChange: (patch: Partial<PuzzleLevel>) => void
}

/** Numeric input for a level's puzzle-grid size (2..6). */
const LevelSizeField: FC<LevelSizeFieldProps> = ({ index, level, error, onChange }) => {
  const [draftSize, setDraftSize] = useState(String(level.size))
  const previousSize = useRef(level.size)
  if (previousSize.current !== level.size) {
    previousSize.current = level.size
    if (draftSize !== String(level.size)) setDraftSize(String(level.size))
  }
  return (
    <Field label='Size (2..6)' error={error} slug={`ppt-level-${index}-size`}>
      <Input
        data-testid={`ppt-level-${index}-size`}
        type='number'
        inputMode='numeric'
        value={draftSize}
        error={error}
        onChange={(ev) => {
          const next = ev.target.value
          setDraftSize(next)
          if (next.trim().length === 0) return
          const n = Number(next)
          if (Number.isFinite(n)) onChange({ size: n })
        }}
        onBlur={() => {
          if (draftSize.trim().length === 0) {
            setDraftSize(String(level.size))
          }
        }}
      />
    </Field>
  )
}

/** Mirror prod MetaGameLevelRewardsModal reward-type visibility for one level. */
function visibleTypesForLevel(
  baseTypes: readonly RewardType[],
  rewards: readonly (Reward | RandomRewardsArrayBlock)[],
): readonly RewardType[] {
  const selected = rewards.map((reward) => (isRandomRewardsArrayBlock(reward) ? 'random_reward' : reward.type))
  if (selected.includes('purchase_offer')) return PURCHASE_OFFER_ONLY_TYPES
  const regular = selected.filter((type) => type !== 'no_win' && type !== 'purchase_offer' && baseTypes.includes(type))
  if (regular.length >= 3) return uniqueRewardTypes([...regular, 'no_win'])
  if (regular.length > 0) {
    return baseTypes.filter((type) => type !== 'purchase_offer')
  }
  return baseTypes
}

/** Preserve reward-type order while dropping duplicate entries. */
function uniqueRewardTypes(types: readonly RewardType[]): readonly RewardType[] {
  const out: RewardType[] = []
  for (const type of types) {
    if (!out.includes(type)) out.push(type)
  }
  return out
}
