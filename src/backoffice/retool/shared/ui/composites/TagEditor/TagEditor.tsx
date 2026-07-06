import { useCallback, useMemo, useState, type ClipboardEvent, type FC, type KeyboardEvent } from 'react'
import { Button } from '@/backoffice/retool/shared/ui/primitives/Button/Button'
import { Input } from '@/backoffice/retool/shared/ui/primitives/Input/Input'
import {
  appendTags,
  DEFAULT_MAX_COLLAPSED_TAGS,
  DEFAULT_TAG_NORMALIZE,
  EMPTY_TAG_SUGGESTIONS,
  selectTagSuggestions,
  shouldBatchPaste,
  statusMessage,
  visibleTags,
} from './TagEditor.model'
import styles from './TagEditor.module.css'

/** Props for the shared tag editor composite. */
export interface TagEditorProps {
  /** Current tag list. Emitted unchanged except for add/remove operations. */
  value: readonly string[]
  /** Called with the next tag list. Always receives a fresh array. */
  onChange: (next: string[]) => void
  /** Placeholder shown by the inline input. */
  placeholder?: string
  /** Empty-state copy shown inside the token surface. */
  emptyText?: string
  /** Error text from the caller; controls invalid styling. */
  error?: string | null
  /** Disable all interaction. */
  disabled?: boolean
  /** Normalise one draft tag before it lands in state. Empty rejects it. */
  normalize?: (draft: string) => string
  /** Optional known tags shown as suggestion chips while typing. */
  suggestions?: readonly string[]
  /** Number of chips shown before the overflow chip appears. */
  maxCollapsedTags?: number
  /** Whether comma/newline input should add multiple tags. */
  splitOnComma?: boolean
  /** Commit a non-empty draft when focus leaves the input. */
  commitOnBlur?: boolean
  /** Accessible name for the inline input. */
  ariaLabel?: string
  /** Root test id. */
  'data-testid': string
}

/**
 * TagEditor — one-field token editor for string-array tags.
 * Chips, overflow reveal, suggestions, and the inline input share one surface.
 */
export const TagEditor: FC<TagEditorProps> = ({
  value,
  onChange,
  placeholder = 'Add tag…',
  emptyText = 'No tags yet',
  error,
  disabled = false,
  normalize = DEFAULT_TAG_NORMALIZE,
  suggestions = EMPTY_TAG_SUGGESTIONS,
  maxCollapsedTags = DEFAULT_MAX_COLLAPSED_TAGS,
  splitOnComma = true,
  commitOnBlur = true,
  ariaLabel = 'Tag input',
  'data-testid': testid,
}) => {
  const [draft, setDraft] = useState('')
  const [expanded, setExpanded] = useState(false)
  const [status, setStatus] = useState('')
  const invalid = error !== null && error !== undefined && error.length > 0
  const visible = visibleTags(value, expanded, maxCollapsedTags)
  const hiddenCount = Math.max(value.length - visible.length, 0)
  const availableSuggestions = useSuggestions(value, suggestions, draft, normalize)

  const commitText = useCallback(
    (text: string) => {
      const result = appendTags(value, text, normalize, splitOnComma)
      if (result.added > 0) {
        onChange(result.tags)
      }
      if (result.added > 0 || result.duplicates > 0 || result.rejected > 0) {
        setDraft('')
      }
      setStatus(statusMessage(result))
    },
    [normalize, onChange, splitOnComma, value],
  )

  const removeTag = useCallback(
    (tag: string) => {
      onChange(value.filter((v) => v !== tag))
      setStatus(`Removed ${tag}.`)
    },
    [onChange, value],
  )

  return (
    <div className={styles.root} data-testid={testid}>
      <TagSurface
        visible={visible}
        draft={draft}
        emptyText={emptyText}
        hiddenCount={hiddenCount}
        expanded={expanded}
        disabled={disabled}
        invalid={invalid}
        error={error}
        placeholder={placeholder}
        ariaLabel={ariaLabel}
        commitText={commitText}
        splitOnComma={splitOnComma}
        commitOnBlur={commitOnBlur}
        setDraft={setDraft}
        removeTag={removeTag}
        setExpanded={setExpanded}
        testid={testid}
      />
      <Suggestions suggestions={availableSuggestions} disabled={disabled} onPick={commitText} testid={testid} />
      <span className={styles.status} aria-live='polite' data-testid={`${testid}-status`}>
        {status}
      </span>
    </div>
  )
}

/** Props for the combined chip surface and inline input. */
interface TagSurfaceProps {
  visible: readonly string[]
  draft: string
  emptyText: string
  hiddenCount: number
  expanded: boolean
  disabled: boolean
  invalid: boolean
  error?: string | null
  placeholder: string
  ariaLabel: string
  commitText: (text: string) => void
  splitOnComma: boolean
  commitOnBlur: boolean
  setDraft: (next: string) => void
  removeTag: (tag: string) => void
  setExpanded: (next: boolean) => void
  testid: string
}

/** TagSurface — renders the single visible field used for chips and input. */
const TagSurface: FC<TagSurfaceProps> = ({
  visible,
  draft,
  emptyText,
  hiddenCount,
  expanded,
  disabled,
  invalid,
  error,
  placeholder,
  ariaLabel,
  commitText,
  splitOnComma,
  commitOnBlur,
  setDraft,
  removeTag,
  setExpanded,
  testid,
}) => (
  <div className={styles.control} aria-invalid={invalid ? 'true' : 'false'} data-testid={`${testid}-control`}>
    {visible.length === 0 && draft.length === 0 && (
      <span className={styles.empty} data-testid={`${testid}-empty`}>
        {emptyText}
      </span>
    )}
    {visible.map((tag) => (
      <TagChip key={tag} tag={tag} disabled={disabled} onRemove={removeTag} testid={testid} />
    ))}
    <OverflowButton
      count={hiddenCount}
      expanded={expanded}
      disabled={disabled}
      onExpand={() => setExpanded(true)}
      onCollapse={() => setExpanded(false)}
      testid={testid}
    />
    <InlineTagInput
      draft={draft}
      setDraft={setDraft}
      disabled={disabled}
      error={error}
      placeholder={placeholder}
      ariaLabel={ariaLabel}
      commitText={commitText}
      splitOnComma={splitOnComma}
      commitOnBlur={commitOnBlur}
      testid={testid}
    />
  </div>
)

/** Props for one removable tag chip. */
interface TagChipProps {
  tag: string
  disabled: boolean
  onRemove: (tag: string) => void
  testid: string
}

/** TagChip — renders a token plus its keyboard-accessible remove button. */
const TagChip: FC<TagChipProps> = ({ tag, disabled, onRemove, testid }) => (
  <span className={styles.chip} data-testid={`${testid}-chip-${tag}`} title={tag}>
    <span className={styles.chipLabel}>{tag}</span>
    <Button
      variant='ghost'
      size='bare'
      className={styles.remove}
      data-testid={`${testid}-chip-${tag}-remove`}
      aria-label={`Remove ${tag}`}
      disabled={disabled}
      onClick={() => onRemove(tag)}
    >
      <span aria-hidden='true'>×</span>
    </Button>
  </span>
)

/** Props for the collapsed-overflow reveal button. */
interface OverflowButtonProps {
  count: number
  expanded: boolean
  disabled: boolean
  onExpand: () => void
  onCollapse: () => void
  testid: string
}

/** OverflowButton — exposes hidden tags without growing every editor by default. */
const OverflowButton: FC<OverflowButtonProps> = ({ count, expanded, disabled, onExpand, onCollapse, testid }) => {
  if (count <= 0 && !expanded) return null
  const action = expanded ? onCollapse : onExpand
  const label = expanded ? 'Show fewer' : `Show ${String(count)} more tags`
  const text = expanded ? 'Show fewer' : `+${String(count)} more`
  return (
    <Button
      variant='ghost'
      size='xs'
      className={styles.overflow}
      data-testid={expanded ? `${testid}-show-fewer` : `${testid}-show-all`}
      aria-label={label}
      disabled={disabled}
      onClick={action}
    >
      {text}
    </Button>
  )
}

/** Props for the text input embedded inside the token surface. */
interface InlineTagInputProps {
  draft: string
  setDraft: (next: string) => void
  disabled: boolean
  error?: string | null
  placeholder: string
  ariaLabel: string
  commitText: (text: string) => void
  splitOnComma: boolean
  commitOnBlur: boolean
  testid: string
}

/** InlineTagInput — handles typing, separator keys, paste, and blur commit. */
const InlineTagInput: FC<InlineTagInputProps> = ({
  draft,
  setDraft,
  disabled,
  error,
  placeholder,
  ariaLabel,
  commitText,
  splitOnComma,
  commitOnBlur,
  testid,
}) => (
  <Input
    data-testid={`${testid}-input`}
    className={styles.input}
    value={draft}
    placeholder={placeholder}
    disabled={disabled}
    error={error}
    aria-label={ariaLabel}
    onChange={(e) => setDraft(e.target.value)}
    onKeyDown={(e) => {
      onInputKeyDown(e, draft, setDraft, commitText, splitOnComma)
    }}
    onPaste={(e) => onPaste(e, commitText, splitOnComma)}
    onBlur={() => {
      if (commitOnBlur && draft.trim().length > 0) commitText(draft)
    }}
  />
)

/** Props for the optional known-tag suggestion row. */
interface SuggestionsProps {
  suggestions: readonly string[]
  disabled: boolean
  onPick: (tag: string) => void
  testid: string
}

/** Suggestions — renders known unused tags as explicit add buttons. */
const Suggestions: FC<SuggestionsProps> = ({ suggestions, disabled, onPick, testid }) => {
  if (suggestions.length === 0) return null
  return (
    <div className={styles.suggestions} data-testid={`${testid}-suggestions`}>
      {suggestions.map((tag) => (
        <Button
          key={tag}
          variant='ghost'
          size='xs'
          className={styles.suggestion}
          data-testid={`${testid}-suggestion-${tag}`}
          disabled={disabled}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onPick(tag)}
        >
          {tag}
        </Button>
      ))}
    </div>
  )
}

/** Handle commit and clear keyboard shortcuts for the inline input. */
function onInputKeyDown(
  e: KeyboardEvent<HTMLInputElement>,
  draft: string,
  setDraft: (next: string) => void,
  commitText: (text: string) => void,
  splitOnComma: boolean,
): void {
  if (e.key === 'Enter' || (splitOnComma && e.key === ',')) {
    e.preventDefault()
    commitText(draft)
    return
  }
  if (e.key === 'Escape' && draft.length > 0) {
    e.preventDefault()
    setDraft('')
  }
}

/** Convert comma/newline paste into a batch add when enabled. */
function onPaste(e: ClipboardEvent<HTMLInputElement>, commitText: (text: string) => void, splitOnComma: boolean): void {
  const text = e.clipboardData.getData('text')
  if (!shouldBatchPaste(text, splitOnComma)) return
  e.preventDefault()
  commitText(text)
}

/** Filter and normalize suggestions for the current draft. */
function useSuggestions(
  value: readonly string[],
  suggestions: readonly string[],
  draft: string,
  normalize: (draft: string) => string,
): readonly string[] {
  return useMemo(
    () => selectTagSuggestions(value, suggestions, draft, normalize),
    [draft, normalize, suggestions, value],
  )
}
