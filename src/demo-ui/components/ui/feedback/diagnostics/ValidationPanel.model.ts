import { slugify } from '@/demo-ui/lib/slugify'

export type ValidationIssueSeverity = 'info' | 'warning' | 'error'

export interface ValidationIssueAction {
  label: string
  onSelect: () => void
  tooltip?: string
}

export interface ValidationIssue {
  action?: ValidationIssueAction
  category?: string
  id: string
  message: string
  severity: ValidationIssueSeverity
}

export type ValidationSeverityFilter = 'all' | ValidationIssueSeverity
export type ValidationBadgeTone = ValidationIssueSeverity | 'default'
export type ValidationPanelVariant = 'danger' | 'warning' | 'info'

export interface ValidationCategoryOption<T extends string = string> {
  value: T
  label: string
}

export interface ValidationSummaryEntry {
  id: string
  label: string
  tone: ValidationBadgeTone
}

export interface ValidationCategoryGroup {
  category: string
  count: number
  issues: readonly ValidationIssue[]
}

/** Returns a stable test-id fragment for a string validation error. */
export function validationMessageId(message: string, index: number): string {
  return `${slugify(message, 'issue')}-${String(index)}`
}

/** Removes issues with blank messages before rendering or summarizing them. */
export function getVisibleIssues(issues: readonly ValidationIssue[]): ValidationIssue[] {
  return issues.filter((issue) => issue.message.trim().length > 0)
}

/** Applies the active severity and category filters to a visible issue list. */
export function getFilteredIssues(
  issues: readonly ValidationIssue[],
  severityFilter: ValidationSeverityFilter,
  categoryFilter: string,
): ValidationIssue[] {
  return issues.filter(
    (issue) => issueMatchesSeverityFilter(issue, severityFilter) && issueMatchesCategoryFilter(issue, categoryFilter),
  )
}

/** Returns visible issues excluded by the current filtered result. */
export function getHiddenIssues(
  visibleIssues: readonly ValidationIssue[],
  filteredIssues: readonly ValidationIssue[],
): ValidationIssue[] {
  return visibleIssues.filter((issue) => !filteredIssues.includes(issue))
}

/** Builds severity badges in error, warning, info order, skipping empty severities. */
export function validationSeveritySummary(issues: readonly ValidationIssue[]): ValidationSummaryEntry[] {
  return VALIDATION_SUMMARY_SEVERITIES.flatMap((entry) => {
    const count = issues.filter((issue) => issue.severity === entry.id).length
    const label = issueCountLabel(count, entry.id)
    return label === null ? [] : [{ ...entry, label }]
  })
}

/** Counts distinct non-empty categories in a validation issue list. */
export function validationCategoryCount(issues: readonly ValidationIssue[]): number {
  return new Set(issues.flatMap((issue) => (isNonEmptyString(issue.category) ? [issue.category] : []))).size
}

/** Builds sorted category summary badges with severity tone precedence. */
export function validationCategorySummary(issues: readonly ValidationIssue[]): ValidationSummaryEntry[] {
  return validationCategoryGroups(issues).map((entry) => ({
    id: validationCategoryTestId(entry.category),
    label: `${entry.category}: ${String(entry.count)}`,
    tone: validationCategoryTone(entry.issues),
  }))
}

/** Groups validation issues by non-empty category and sorts groups by category label. */
export function validationCategoryGroups(issues: readonly ValidationIssue[]): ValidationCategoryGroup[] {
  const groups = new Map<string, ValidationIssue[]>()
  for (const issue of issues) {
    if (!isNonEmptyString(issue.category)) continue
    groups.set(issue.category, [...(groups.get(issue.category) ?? []), issue])
  }
  return Array.from(groups, ([category, categoryIssues]) => ({
    category,
    count: categoryIssues.length,
    issues: categoryIssues,
  })).sort((left, right) => left.category.localeCompare(right.category))
}

/** Builds category filter options, including the all-categories fallback option. */
export function validationCategoryOptions(issues: readonly ValidationIssue[]): ValidationCategoryOption[] {
  return [
    { value: 'all', label: 'All categories' },
    ...validationCategoryGroups(issues).map((entry) => ({
      value: entry.category,
      label: `${entry.category} (${String(entry.count)})`,
    })),
  ]
}

/** Chooses the banner variant using error-over-warning-over-info precedence. */
export function panelVariant(issues: readonly ValidationIssue[]): ValidationPanelVariant {
  if (issues.some((issue) => issue.severity === 'error')) return 'danger'
  if (issues.some((issue) => issue.severity === 'warning')) return 'warning'
  return 'info'
}

/** Checks whether an issue passes the selected severity filter. */
export function issueMatchesSeverityFilter(issue: ValidationIssue, filter: ValidationSeverityFilter): boolean {
  return filter === 'all' || issue.severity === filter
}

/** Checks whether an issue passes the selected category filter. */
export function issueMatchesCategoryFilter(issue: ValidationIssue, filter: string): boolean {
  return filter === 'all' || issue.category === filter
}

/** Checks whether a category filter value still exists in the latest option set. */
export function categoryOptionExists(options: readonly ValidationCategoryOption[], value: string): boolean {
  return options.some((option) => option.value === value)
}

/** Summarizes hidden issue counts by severity for filter feedback copy. */
export function hiddenIssueSummary(issues: readonly ValidationIssue[]): string {
  return [
    issueCountLabel(issues.filter((issue) => issue.severity === 'error').length, 'error'),
    issueCountLabel(issues.filter((issue) => issue.severity === 'warning').length, 'warning'),
    issueCountLabel(issues.filter((issue) => issue.severity === 'info').length, 'info'),
  ]
    .filter(isNonNull)
    .join(', ')
}

/** Formats a severity count with singular/plural labeling, omitting zero counts. */
export function issueCountLabel(count: number, label: string): string | null {
  if (count === 0) return null
  return `${String(count)} ${count === 1 ? label : `${label}s`}`
}

/** Formats a category count with singular/plural labeling. */
export function categoryCountLabel(count: number): string {
  return `${String(count)} ${count === 1 ? 'category' : 'categories'}`
}

/** Returns the slugged category segment used in summary test ids. */
export function validationCategoryTestId(category: string): string {
  return slugify(category)
}

function validationCategoryTone(issues: readonly ValidationIssue[]): ValidationBadgeTone {
  if (issues.some((issue) => issue.severity === 'error')) return 'error'
  if (issues.some((issue) => issue.severity === 'warning')) return 'warning'
  return 'info'
}

function isNonEmptyString(value: string | undefined): value is string {
  return value !== undefined && value.trim().length > 0
}

function isNonNull(value: string | null): value is string {
  return value !== null
}

const VALIDATION_SUMMARY_SEVERITIES: readonly {
  id: ValidationIssueSeverity
  tone: ValidationBadgeTone
}[] = [
  { id: 'error', tone: 'error' },
  { id: 'warning', tone: 'warning' },
  { id: 'info', tone: 'info' },
]
