import { Banner, Button, FileInput, Stack, Text, Textarea } from '@/backoffice/retool/shared/ui'
import type { ConfirmDialogController } from '@/backoffice/retool/shared/retool'
import { useState, type FC } from 'react'
import {
  csvHeaderFor,
  parseLevelsCsv,
} from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/model/csvImport'
import type {
  LoyaltyLevel,
  LoyaltyLevelType,
} from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/model/types'

/** Props for the Levels-tab CSV-import button. */
export interface LevelImportButtonProps {
  levels: readonly LoyaltyLevel[]
  levelType: LoyaltyLevelType
  disabled?: boolean
  replaceDialog: ConfirmDialogController
  onChange: (next: LoyaltyLevel[]) => void
}

/**
 * Import-from-CSV affordance — mirrors prod importLoyaltyLevels.js.
 * Accepts CSV pasted directly from Excel/Google Sheets OR uploaded as a file.
 * Required columns vary by `levelType`; see `csvImport.ts` for rules.
 */
export const LevelImportButton: FC<LevelImportButtonProps> = ({
  levels,
  levelType,
  disabled = false,
  replaceDialog,
  onChange,
}) => {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [error, setError] = useState<string | null>(null)

  if (!open) {
    return (
      <Button
        data-testid='loyalty-level-import-open'
        variant='ghost'
        size='sm'
        disabled={disabled}
        onClick={() => {
          setDraft(csvHeaderFor(levelType) + '\n')
          setError(null)
          setOpen(true)
        }}
      >
        Import CSV…
      </Button>
    )
  }

  const commit = async (): Promise<void> => {
    if (disabled) return
    try {
      const parsed = parseLevelsCsv(draft, levelType)
      if (levels.length > 0) {
        const ok = await replaceDialog.ask({
          title: 'Replace all existing levels?',
          message: `You have ${String(levels.length)} level(s) configured. Importing will replace them all. This cannot be undone.`,
          confirmLabel: 'Replace levels',
          cancelLabel: 'Keep current',
          tone: 'danger',
        })
        if (!ok) return
      }
      onChange(parsed)
      setOpen(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    }
  }

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    if (disabled) return
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : ''
      setDraft(text)
      setError(null)
    }
    reader.readAsText(file)
  }

  return (
    <ImportPanel
      draft={draft}
      error={error}
      levelType={levelType}
      disabled={disabled}
      onDraftChange={setDraft}
      onFileChange={onFileChange}
      onApply={() => void commit()}
      onCancel={() => setOpen(false)}
    />
  )
}

/** Props for the CSV import panel rendered inside the Levels tab. */
interface ImportPanelProps {
  draft: string
  error: string | null
  levelType: LoyaltyLevelType
  disabled: boolean
  onDraftChange: (next: string) => void
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  onApply: () => void
  onCancel: () => void
}

/** Inline panel for pasting or uploading CSV to import loyalty levels. */
const ImportPanel: FC<ImportPanelProps> = ({
  draft,
  error,
  levelType,
  disabled,
  onDraftChange,
  onFileChange,
  onApply,
  onCancel,
}) => (
  <Stack direction='column' gap='sm'>
    <Text size='xs' tone='muted'>
      Paste CSV with a header row, or upload a .csv file. Required columns are determined by the level type — the
      prefilled header shows the minimum set.
    </Text>
    <Textarea
      data-testid='loyalty-level-import-csv'
      value={draft}
      rows={8}
      placeholder={`Paste CSV with header row, e.g.\n${csvHeaderFor(levelType)}\nlevel_1,0,1${levelType === 'named' ? ',Bronze,Bz,https://ex/sm.png,https://ex/lg.png' : ''}`}
      error={error ?? undefined}
      disabled={disabled}
      onChange={(e) => onDraftChange(e.target.value)}
    />
    <FileInput
      data-testid='loyalty-level-import-file'
      accept='.csv,text/csv,text/plain'
      disabled={disabled}
      onChange={onFileChange}
    />
    {error !== null && (
      <Banner data-testid='loyalty-level-import-error' tone='error'>
        {error}
      </Banner>
    )}
    <Stack direction='row' gap='sm'>
      <Button
        data-testid='loyalty-level-import-apply'
        variant='primary'
        size='sm'
        disabled={disabled || draft.trim().length === 0}
        onClick={onApply}
      >
        Import
      </Button>
      <Button data-testid='loyalty-level-import-cancel' variant='ghost' size='sm' onClick={onCancel}>
        Cancel
      </Button>
    </Stack>
  </Stack>
)
