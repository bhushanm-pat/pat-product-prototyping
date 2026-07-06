/**
 * Pure helpers backing `<JsonEditorField>`. Kept out of the component file so
 * the component module exports only a component (required by
 * `react-refresh/only-export-components`).
 */

import { tryParseJson } from '@/backoffice/retool/shared/json'
import { isRecord } from '@/backoffice/retool/shared/object'

/** Single-row size readout shown alongside the validity pill. */
export interface JsonSizeMeter {
  /** `1.2 kB`, `487 B`, or `0 B`. */
  sizeLabel: string
  /** `287 lines`, `1 line`, or `0 lines`. */
  lineLabel: string
}

/** Format a byte count as a human-readable B/kB/MB string. */
function formatBytes(n: number): string {
  if (n < 1024) return `${String(n)} B`
  const kb = n / 1024
  if (kb < 10) return `${kb.toFixed(2)} kB`
  if (kb < 100) return `${kb.toFixed(1)} kB`
  if (kb < 1024) return `${Math.round(kb).toString()} kB`
  const mb = kb / 1024
  return `${mb.toFixed(2)} MB`
}

/** Count newline-terminated lines, with an empty string returning 0. */
function countLines(s: string): number {
  if (s.length === 0) return 0
  let n = 1
  for (let i = 0; i < s.length; i += 1) {
    if (s.charCodeAt(i) === 10) n += 1
  }
  return n
}

/** Compute the size + line counter readout for a raw text value. */
export function measureText(value: string): JsonSizeMeter {
  const lines = countLines(value)
  return {
    sizeLabel: formatBytes(value.length),
    lineLabel: lines === 1 ? '1 line' : `${String(lines)} lines`,
  }
}

/**
 * True when `value` parses to a JSON object or array — i.e., the Format
 * button can do useful work. Returns false for whitespace-only or primitive
 * input so Format doesn't rewrite `42` → `42`.
 */
export function canFormatJson(value: string): boolean {
  const parsed = tryParseJson(value)
  if (Array.isArray(parsed)) return true
  return typeof parsed === 'object' && parsed !== null
}

/**
 * Pretty-print an already-valid JSON string with configurable indent. Returns
 * the input unchanged when parsing fails — callers gate the call on
 * `canFormatJson` first, so the catch is a defensive boundary only.
 */
export function formatJson(value: string, indent = 2): string {
  const parsed = tryParseJson(value)
  if (parsed === undefined) return value
  return JSON.stringify(parsed, null, indent)
}

/**
 * Keys pruned from the schema tree by default because they describe layout,
 * typography, or pixel geometry instead of "what this theme is about". Both
 * the key itself and its entire subtree are removed — every child under a
 * `fill` / `position` / `stateBounds` / etc. block would just be noise in
 * the overview panel.
 *
 * Callers extend this via `SchemaConfig.additionalBlockedKeys` — nothing in
 * this list ever gets removed, it only grows.
 */
export const DEFAULT_SCHEMA_BLOCKED_KEYS: ReadonlySet<string> = new Set([
  'fill',
  'stroke',
  'dropShadows',
  'metadata',
  'bounds',
  'width',
  'height',
  'x',
  'y',
  'w',
  'h',
  'radius',
  'borderRadius',
  'backgroundFill',
  'position',
  'dimension',
  'isAutolayout',
  'layoutSizing',
  'padding',
  'textStyle',
  'align',
  'valign',
  'rotation',
  'primaryAxisAlignItems',
  'counterAxisAlignItems',
  'fontSize',
  'color',
  'fontWeight',
  'fontFamily',
  'textAlignHorizontal',
  'textAlignVertical',
  'exportedAt',
])

/** Caller-provided descriptor for a single field in the schema panel. */
export interface SchemaFieldDescriptor {
  /** Override the inferred type label. */
  type?: string
  /** Description rendered under the row. */
  description?: string
}

/** Config passed from the feature to the shared schema parser. */
export interface SchemaBuildConfig {
  sectionDescriptions?: Readonly<Record<string, string>>
  fields?: Readonly<Record<string, SchemaFieldDescriptor>>
  blockedKeys?: ReadonlySet<string>
}

/**
 * One node in the schema tree. `leaf` renders as `name : type`; `group`
 * is an expandable sub-tree with nested `nodes` that can nest arbitrarily
 * deep. `nodes` (rather than `children`) avoids tripping the
 * `testing-library/no-node-access` lint rule in test files that reach
 * into the model object.
 */
export interface SchemaNode {
  /** Unique dotted path id (e.g. `header.stateBounds.active`). */
  path: string
  /** Raw JSON key. */
  name: string
  /** Optional display title (for top-level section headers). */
  title?: string
  kind: 'leaf' | 'group'
  typeLabel?: string
  description?: string
  nodes?: SchemaNode[]
}

/** Root schema panel model — the ordered list of top-level section nodes. */
export interface SchemaModel {
  sections: SchemaNode[]
}

const URL_REGEX = /^https?:\/\//i
const HEX_REGEX = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/
/**
 * Values that look like image asset paths are noise in the schema
 * overview — the panel focuses on "what knobs does this theme have",
 * not "which PNG/WEBP files it ships". Any leaf whose string value ends
 * in these extensions is pruned along with its subtree (only strings
 * have extensions, so this is always a leaf drop in practice).
 */
const IMAGE_ASSET_EXT_REGEX = /\.(webp|png)(\?.*)?$/i

/**
 * True when `value` is a string that looks like a `.webp` / `.png` image
 * asset path — used by the schema builder to prune asset leaves that
 * add no value to the overview.
 */
export function isImageAssetPath(value: unknown): boolean {
  return typeof value === 'string' && IMAGE_ASSET_EXT_REGEX.test(value)
}

/** Pick the leaf-type label for a numeric value (int / 0-1 / number). */
function inferNumberLabel(value: number): string {
  if (Number.isInteger(value)) return 'int'
  if (value >= 0 && value <= 1) return '0-1'
  return 'number'
}

/** Pick the leaf-type label for a string (url / hex / string). */
function inferStringLabel(value: string): string {
  if (URL_REGEX.test(value)) return 'url'
  if (HEX_REGEX.test(value)) return 'hex'
  return 'string'
}

/** Format an array's leaf-type label as the item count (e.g. "3 items"). */
function inferArrayLabel(value: readonly unknown[]): string {
  return value.length === 1 ? '1 item' : `${String(value.length)} items`
}

/** Infer a compact type label for a JSON leaf value. */
export function inferLeafType(value: unknown): string {
  if (value === null) return 'null'
  if (typeof value === 'boolean') return 'bool'
  if (typeof value === 'number') return inferNumberLabel(value)
  if (typeof value === 'string') return inferStringLabel(value)
  if (Array.isArray(value)) return inferArrayLabel(value)
  if (typeof value === 'object') return 'object'
  return 'unknown'
}

/** camelCase / snake_case → display title ("wheelBg" → "WHEEL BG"). */
export function displayTitle(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase()
}

/** Pick the active blocked-key set: caller override or default. */
function resolveBlocked(config: SchemaBuildConfig | undefined): ReadonlySet<string> {
  return config?.blockedKeys ?? DEFAULT_SCHEMA_BLOCKED_KEYS
}

/** Append a key to a dotted parent path, omitting the leading dot at root. */
function joinPath(parent: string, key: string): string {
  return parent.length === 0 ? key : `${parent}.${key}`
}

/** Look up a per-field override by full dotted path first, then by bare key. */
function lookupOverride(
  config: SchemaBuildConfig | undefined,
  path: string,
  name: string,
): SchemaFieldDescriptor | undefined {
  return config?.fields?.[path] ?? config?.fields?.[name]
}

/**
 * Hard cap on recursion depth in the schema tree. The top-level section
 * counts as depth 1, so a value of 4 lets the panel show at most
 * section → key → sub-key → sub-sub-key. Anything deeper collapses into
 * an `object` leaf so the overview stays scannable.
 */
const MAX_SCHEMA_DEPTH = 4

/**
 * Walk the parsed JSON recursively and emit a schema tree.
 *
 * Pruning rules (applied at every depth):
 *   - key is in the blocklist → drop node + entire subtree
 *   - value is a string ending in `.png` / `.webp` → drop the leaf
 *   - depth would exceed `MAX_SCHEMA_DEPTH` → collapse to an `object` leaf
 *
 * Empty groups are kept (not pruned) so the user still sees the
 * structural skeleton of the pasted JSON even when every leaf inside a
 * section happens to be blocklisted (geometry / asset paths / fills).
 */
function buildNode(
  key: string,
  value: unknown,
  parentPath: string,
  config: SchemaBuildConfig | undefined,
  blocked: ReadonlySet<string>,
  depth: number,
): SchemaNode | null {
  if (blocked.has(key)) return null
  if (isImageAssetPath(value)) return null
  const path = joinPath(parentPath, key)
  const override = lookupOverride(config, path, key)
  if (isRecord(value)) {
    if (depth >= MAX_SCHEMA_DEPTH) {
      return {
        path,
        name: key,
        kind: 'leaf',
        typeLabel: override?.type ?? 'object',
        description: override?.description,
      }
    }
    const nodes: SchemaNode[] = []
    for (const [k, v] of Object.entries(value)) {
      const child = buildNode(k, v, path, config, blocked, depth + 1)
      if (child !== null) nodes.push(child)
    }
    return {
      path,
      name: key,
      kind: 'group',
      description: override?.description,
      nodes,
    }
  }
  return {
    path,
    name: key,
    kind: 'leaf',
    typeLabel: override?.type ?? inferLeafType(value),
    description: override?.description,
  }
}

/**
 * Parse a JSON source string into a pruned schema tree.
 *
 * Returns `null` when the source is empty or unparseable so callers can
 * render an empty state. Each top-level section is rendered with a
 * display title; nested nodes keep their raw key names for compact
 * tree layout.
 */
export function buildSchemaModel(source: string, config?: SchemaBuildConfig): SchemaModel | null {
  const parsed = tryParseJson(source)
  if (!isRecord(parsed)) return null
  const blocked = resolveBlocked(config)
  const sections: SchemaNode[] = []
  for (const [sectionKey, sectionValue] of Object.entries(parsed)) {
    const node = buildNode(sectionKey, sectionValue, '', config, blocked, 1)
    if (node === null) continue
    sections.push({
      ...node,
      title: displayTitle(sectionKey),
      description: node.description ?? config?.sectionDescriptions?.[sectionKey],
    })
  }
  return { sections }
}
