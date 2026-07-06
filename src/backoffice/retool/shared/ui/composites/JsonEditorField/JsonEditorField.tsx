import { useCallback, useDeferredValue, useMemo, useState, type ChangeEvent, type FC, type ReactNode } from 'react'
import { Textarea } from '@/backoffice/retool/shared/ui/primitives/Textarea/Textarea'
import { Footer, Header } from './JsonEditorField.chrome'
import {
  buildSchemaModel,
  canFormatJson,
  DEFAULT_SCHEMA_BLOCKED_KEYS,
  formatJson,
  type SchemaBuildConfig,
  type SchemaFieldDescriptor,
} from './JsonEditorField.helpers'
import { SchemaPanel } from './JsonEditorField.schema'
import { useDebouncedText } from './JsonEditorField.textState'
import styles from './JsonEditorField.module.css'

/**
 * Caller-provided schema panel config. When passed, the shared component
 * renders a SCHEMA overview card to the right of the textarea. The panel
 * is re-derived from the JSON source only on load + paste + Clear — never
 * on keystrokes or Format — so large payloads stay cheap.
 */
export interface SchemaConfig {
  /** Copy rendered under the section title, keyed by raw section key. */
  sectionDescriptions?: Record<string, string>
  /**
   * Per-field overrides. Key is `"<section>.<field>"` for nested leaves or
   * just `"<field>"` for top-level leaves. Use this to stamp a
   * human-readable type (e.g. `"0-1"`) or a description on a row.
   */
  fields?: Record<string, SchemaFieldDescriptor>
  /**
   * Additional keys (on top of the default blocklist) to prune from the
   * schema tree — the key itself and its whole subtree. The default list
   * always applies; this only extends it.
   */
  additionalBlockedKeys?: readonly string[]
  /** Empty-state copy shown while the source can't be parsed yet. */
  emptyHint?: ReactNode
}

/** Props for <JsonEditorField>. */
export interface JsonEditorFieldProps {
  /** Optional uppercase label rendered above the card. */
  label?: ReactNode
  /** Slug for the `field-error-{slug}` test id rendered below the card. */
  slug: string
  value: string
  error?: string | null
  placeholder?: string
  rows?: number
  /** Disable typing — read-only display of JSON. */
  disabled?: boolean
  /**
   * Footer chrome below the textarea. `footerLeft` is editor-metadata
   * copy like "UTF-8 · 2-space indent"; `footerRight` is per-feature
   * guidance like "Saved verbatim. Keys are snake_case.".
   */
  footerLeft?: ReactNode
  footerRight?: ReactNode
  /** Root test id for the textarea; sub-ids derive from it. */
  testId: string
  /** Called with the committed text after the trailing debounce elapses. */
  onChange: (next: string) => void
  /**
   * Fires when the user pastes into the textarea. Use this to gate
   * expensive derived work (schema parsing, tree rendering) that should
   * only re-run on paste, not on keystroke edits.
   */
  onPaste?: () => void
  /** Trailing-debounce window, ms. Tests pass 0 to commit synchronously. */
  commitDebounceMs?: number
  /** Indent width used by the Format button. Defaults to 2. */
  formatIndent?: number
  /**
   * When provided, renders a SCHEMA panel to the right of the textarea.
   * The panel is re-parsed only on load + paste + Clear.
   */
  schema?: SchemaConfig
}

const DEFAULT_DEBOUNCE_MS = 300
const DEFAULT_ROWS = 16

/**
 * JsonEditorField — shared editor field for pasting JSON theme configs.
 *
 * Layout: a bordered card with a header strip (validity pill · line +
 * byte counters · Format + Clear buttons), the monospace textarea
 * itself, and a footer strip for editor-metadata copy. An optional
 * label sits above the card; the error message sits below it.
 *
 * Performance: the field holds local text state so the parent never
 * sees per-keystroke values. `onChange` only fires after a trailing
 * 300 ms idle window or immediately on Format / Clear. Downstream
 * renders (status row, buttons) read `useDeferredValue(text)` so they
 * are deprioritised behind keystroke updates even at 20 kB payloads.
 *
 * Paste gating: the `onPaste` prop fires only when the user pastes
 * into the textarea (Cmd/Ctrl+V, menu, middle-click). Use it to gate
 * expensive derived work — tree previews, schema reconciliation — to
 * paste events instead of every keystroke.
 */
interface FieldActions {
  handleChange: (e: ChangeEvent<HTMLTextAreaElement>) => void
  handleFormat: () => void
  handleClear: () => void
  handlePaste: () => void
}

/** Inputs to useFieldActions — wires the textarea handlers to text + format. */
interface FieldActionsInput {
  text: string
  setText: (next: string) => void
  flush: (next: string) => void
  formatIndent: number
  onPaste: (() => void) | undefined
  markPastePending: () => void
  setSchemaSource: (next: string) => void
}

/** Build the textarea action handlers (change, format, clear, paste). */
function useFieldActions(input: FieldActionsInput): FieldActions {
  const { text, setText, flush, formatIndent, onPaste, markPastePending, setSchemaSource } = input
  const handleChange = useCallback((e: ChangeEvent<HTMLTextAreaElement>) => setText(e.target.value), [setText])
  const handleFormat = useCallback(() => {
    if (!canFormatJson(text)) return
    const formatted = formatJson(text, formatIndent)
    if (formatted === text) return
    flush(formatted)
  }, [text, formatIndent, flush])
  const handleClear = useCallback(() => {
    if (text.length === 0) return
    flush('')
    setSchemaSource('')
  }, [text, flush, setSchemaSource])
  const handlePaste = useCallback(() => {
    markPastePending()
    if (onPaste !== undefined) onPaste()
  }, [markPastePending, onPaste])
  return {
    handleChange,
    handleFormat,
    handleClear,
    handlePaste,
  }
}

/** Materialise the parser config from caller's SchemaConfig + default blocked keys. */
function resolveSchemaConfig(schema: SchemaConfig | undefined): SchemaBuildConfig | undefined {
  if (schema === undefined) return undefined
  const extra = schema.additionalBlockedKeys
  const blockedKeys =
    extra !== undefined && extra.length > 0
      ? new Set<string>([...DEFAULT_SCHEMA_BLOCKED_KEYS, ...extra])
      : DEFAULT_SCHEMA_BLOCKED_KEYS
  return {
    sectionDescriptions: schema.sectionDescriptions,
    fields: schema.fields,
    blockedKeys,
  }
}

/** Build a memoised schema-tree model for the right-rail panel. */
function useSchemaModel(schema: SchemaConfig | undefined, schemaSource: string) {
  const buildConfig = useMemo(() => resolveSchemaConfig(schema), [schema])
  // The schema only refreshes on load + paste + Clear (never per-keystroke),
  // so `useDeferredValue` would just add a test-visible render lag with no
  // perf upside — rebuild synchronously.
  return useMemo(
    () => (schema !== undefined ? buildSchemaModel(schemaSource, buildConfig) : null),
    [schema, schemaSource, buildConfig],
  )
}

/** Props for the inner textarea wrapper rendered inside CardBody. */
interface TextareaElementProps {
  testId: string
  text: string
  rows: number
  placeholder: string | undefined
  disabled: boolean
  isInvalid: boolean
  actions: FieldActions
  onFocus: () => void
  onBlur: () => void
}

/** Bare textarea wrapper that wires the field actions and aria-invalid state. */
const TextareaElement: FC<TextareaElementProps> = ({
  testId,
  text,
  rows,
  placeholder,
  disabled,
  isInvalid,
  actions,
  onFocus,
  onBlur,
}) => (
  <Textarea
    data-testid={testId}
    className={styles.textarea}
    rows={rows}
    value={text}
    placeholder={placeholder}
    disabled={disabled}
    aria-invalid={isInvalid}
    onChange={actions.handleChange}
    onPaste={actions.handlePaste}
    onFocus={onFocus}
    onBlur={onBlur}
    spellCheck={false}
  />
)

/** Props for the editor card body — textarea + optional schema panel. */
interface CardBodyProps {
  testId: string
  text: string
  rows: number
  placeholder: string | undefined
  disabled: boolean
  isInvalid: boolean
  actions: FieldActions
  onFocus: () => void
  onBlur: () => void
  schema: SchemaConfig | undefined
  schemaModel: ReturnType<typeof useSchemaModel>
}

/** Lays the textarea side-by-side with the optional schema panel. */
const CardBody: FC<CardBodyProps> = ({
  testId,
  text,
  rows,
  placeholder,
  disabled,
  isInvalid,
  actions,
  onFocus,
  onBlur,
  schema,
  schemaModel,
}) => {
  const textareaEl = (
    <TextareaElement
      testId={testId}
      text={text}
      rows={rows}
      placeholder={placeholder}
      disabled={disabled}
      isInvalid={isInvalid}
      actions={actions}
      onFocus={onFocus}
      onBlur={onBlur}
    />
  )
  if (schema === undefined) return textareaEl
  return (
    <div className={styles.mainRow}>
      <div className={styles.textareaColumn}>{textareaEl}</div>
      <div className={styles.schemaColumn}>
        <SchemaPanel model={schemaModel} emptyHint={schema.emptyHint} testId={`${testId}-schema`} />
      </div>
    </div>
  )
}

/** Card-wrapped JSON textarea with debounced commit, format/clear actions, validity pill, and optional schema panel. */
export const JsonEditorField: FC<JsonEditorFieldProps> = ({
  label,
  slug,
  value,
  error = null,
  placeholder,
  rows = DEFAULT_ROWS,
  disabled = false,
  footerLeft,
  footerRight,
  testId,
  onChange,
  onPaste,
  commitDebounceMs = DEFAULT_DEBOUNCE_MS,
  formatIndent = 2,
  schema,
}) => {
  const ctl = useDebouncedText(value, onChange, commitDebounceMs)
  const { text, schemaSource, setText, flush } = ctl
  const [focused, setFocused] = useState(false)
  const deferred = useDeferredValue(text)
  const formatEnabled = useMemo(() => !disabled && canFormatJson(deferred), [deferred, disabled])
  const clearEnabled = !disabled && text.length > 0
  const actions = useFieldActions({
    text,
    setText,
    flush,
    formatIndent,
    onPaste,
    markPastePending: ctl.markPastePending,
    setSchemaSource: ctl.setSchemaSource,
  })
  const schemaModel = useSchemaModel(schema, schemaSource)
  const isInvalid = error !== null && error.length > 0
  return (
    <div className={styles.wrapper}>
      {label !== undefined && (
        <span className={styles.label} data-testid={`${testId}-label`}>
          {label}
        </span>
      )}
      <div
        className={styles.card}
        data-invalid={isInvalid ? 'true' : 'false'}
        data-focus={focused ? 'true' : 'false'}
        data-testid={`${testId}-card`}
      >
        <Header
          deferred={deferred}
          testId={testId}
          formatEnabled={formatEnabled}
          clearEnabled={clearEnabled}
          onFormat={actions.handleFormat}
          onClear={actions.handleClear}
        />
        <CardBody
          testId={testId}
          text={text}
          rows={rows}
          placeholder={placeholder}
          disabled={disabled}
          isInvalid={isInvalid}
          actions={actions}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          schema={schema}
          schemaModel={schemaModel}
        />
        <Footer testId={testId} left={footerLeft} right={footerRight} />
      </div>
      <span className={styles.error} data-testid={`field-error-${slug}`}>
        {error ?? ' '}
      </span>
    </div>
  )
}
