import { hasPresentMessages, leadingIndex, MasterDetailSection } from '@/backoffice/retool/shared/editor'
import type { ConfirmDialogController } from '@/backoffice/retool/shared/retool'
import { useState, type FC } from 'react'
import { LevelFields } from './LevelFields'
import { LevelImportButton } from './LevelImport'
import {
  removeAt,
  reorder,
  updateAt,
} from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/model/helpers'
import type { RetoolFlags } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/bridge/retoolBridge'
import {
  EMPTY_LEVEL,
  type LoyaltyLevel,
  type LoyaltyLevelType,
} from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/model/types'
import type {
  LevelErrors,
  SystemErrors,
} from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/validation/validation'

/** Props for the Levels tab. */
export interface LevelsTabProps {
  levels: readonly LoyaltyLevel[]
  errors: SystemErrors['levels']
  levelType: LoyaltyLevelType
  locked: boolean
  flags: RetoolFlags
  importReplaceDialog: ConfirmDialogController
  onChange: (next: LoyaltyLevel[]) => void
}

/** Master-detail editor for the ordered level list. */
export const LevelsTab: FC<LevelsTabProps> = ({
  levels,
  errors,
  levelType,
  locked,
  flags,
  importReplaceDialog,
  onChange,
}) => {
  const [selected, setSelected] = useState(0)
  const safeIdx = levels.length === 0 ? -1 : Math.min(selected, levels.length - 1)

  return (
    <MasterDetailSection<LoyaltyLevel>
      flushTop
      sectionTestid='editor-section-levels'
      data-testid='loyalty-level'
      title={`Levels (${String(levels.length)})`}
      actions={
        <LevelImportButton
          levels={levels}
          levelType={levelType}
          disabled={locked}
          replaceDialog={importReplaceDialog}
          onChange={onChange}
        />
      }
      errorMessage={errors.list}
      errorMessageTestid='loyalty-levels-banner'
      items={levels}
      selectedIndex={safeIdx}
      onSelect={setSelected}
      onAdd={
        locked
          ? undefined
          : () => {
              onChange([...levels, { ...EMPTY_LEVEL, type: `${levelType}_level` }])
              setSelected(levels.length)
            }
      }
      onRemove={
        locked
          ? undefined
          : (i) => {
              onChange(removeAt(levels, i))
              setSelected((prev) => Math.max(0, Math.min(prev, levels.length - 2)))
            }
      }
      onMove={
        locked
          ? undefined
          : (from, to) => {
              onChange(reorder(levels, from, to - from))
            }
      }
      masterTitle='Levels'
      addLabel='+ Add level'
      emptyMessage='No levels yet. Add the first tier to get started.'
      renderRow={(level, i) => ({
        leading: leadingIndex(i),
        title: labelFor(level),
        subtitle: `${String(level.xpRequired)} XP · ${level.scope}`,
        hasError: hasLevelError(errors.rows[i]),
      })}
      renderDetail={(level, i) => (
        <LevelFields
          index={i}
          level={level}
          levelType={levelType}
          locked={locked}
          flags={flags}
          errors={errors.rows[i] ?? {}}
          onPatch={(delta) => onChange(updateAt(levels, i, delta))}
        />
      )}
    />
  )
}

/** Returns the best available label for a level row in the master list. */
function labelFor(level: LoyaltyLevel): string {
  if (level.displayName.length > 0) return level.displayName
  if (level.internalName.length > 0) return level.internalName
  return '(unnamed)'
}

/** Returns true when any field on the level row has an error. */
function hasLevelError(errors: LevelErrors | undefined): boolean {
  if (errors === undefined) return false
  return hasPresentMessages(Object.values(errors))
}
