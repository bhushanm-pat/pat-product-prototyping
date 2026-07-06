import { useEffect, useMemo, useState } from 'react'

import { Button } from '@/demo-ui/components/ui/Button'
import { Banner } from '@/demo-ui/components/ui/feedback/Banner'
import { EmptyState } from '@/demo-ui/components/ui/feedback/EmptyState'
import { Select, type SelectOption } from '@/demo-ui/components/ui/forms/Select'
import {
  categoryCountLabel,
  categoryOptionExists,
  getFilteredIssues,
  getHiddenIssues,
  getVisibleIssues,
  hiddenIssueSummary,
  panelVariant,
  validationCategoryCount,
  validationCategoryOptions,
  validationCategorySummary,
  validationMessageId,
  validationSeveritySummary,
  type ValidationBadgeTone,
  type ValidationIssue,
  type ValidationSeverityFilter,
} from './ValidationPanel.model'

export type { ValidationIssue, ValidationIssueAction, ValidationIssueSeverity } from './ValidationPanel.model'

export interface ValidationPanelProps {
  issues: readonly ValidationIssue[]
  testId: string
  title: string
  emptyMessage?: string
  filtersEnabled?: boolean
}

export interface ErrorListBannerProps {
  'data-testid'?: string
  errors: readonly string[]
  title?: string
}

/** Reusable issue panel for simulator validation, diagnostics, and prototype blockers. */
export function ValidationPanel({ emptyMessage, filtersEnabled = false, issues, testId, title }: ValidationPanelProps) {
  const visibleIssues = useMemo(() => getVisibleIssues(issues), [issues])
  const [severityFilter, setSeverityFilter] = useState<ValidationSeverityFilter>('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const categoryOptions = useMemo(() => validationCategoryOptions(visibleIssues), [visibleIssues])
  const activeCategoryFilter = categoryOptionExists(categoryOptions, categoryFilter) ? categoryFilter : 'all'
  const filteredIssues = getFilteredIssues(visibleIssues, severityFilter, activeCategoryFilter)
  const hiddenIssues = getHiddenIssues(visibleIssues, filteredIssues)

  useEffect(() => {
    if (categoryFilter !== activeCategoryFilter) {
      setCategoryFilter(activeCategoryFilter)
    }
  }, [activeCategoryFilter, categoryFilter])

  if (visibleIssues.length === 0) {
    if (emptyMessage === undefined || emptyMessage.length === 0) return null
    return (
      <Banner data-testid={testId} variant='info'>
        <EmptyState description={emptyMessage} role='presentation' title={title} />
      </Banner>
    )
  }

  return (
    <Banner data-testid={testId} variant={panelVariant(visibleIssues)}>
      <div className='grid gap-2'>
        <p className='text-xs font-semibold'>{title}</p>
        <ValidationIssueSummary issues={visibleIssues} testId={testId} />
        {filtersEnabled ? (
          <ValidationPanelFilters
            categoryFilter={activeCategoryFilter}
            categoryOptions={categoryOptions}
            onCategoryFilterChange={setCategoryFilter}
            onSeverityFilterChange={setSeverityFilter}
            severityFilter={severityFilter}
            testId={testId}
          />
        ) : null}
        <ValidationHiddenIssueSummary hiddenIssues={hiddenIssues} testId={testId} />
        <ValidationIssueList
          hiddenIssueCount={hiddenIssues.length}
          issues={filteredIssues}
          testId={testId}
          title={title}
        />
      </div>
    </Banner>
  )
}

/** Compatibility wrapper for existing string-error call sites. */
export function ErrorListBanner({ errors, title = 'Validation issues', 'data-testid': testId }: ErrorListBannerProps) {
  return (
    <ValidationPanel
      issues={errors.map((error, index) => ({
        id: validationMessageId(error, index),
        message: error,
        severity: 'error',
      }))}
      testId={testId ?? 'validation-errors'}
      title={title}
    />
  )
}

function ValidationPanelFilters({
  categoryFilter,
  categoryOptions,
  onCategoryFilterChange,
  onSeverityFilterChange,
  severityFilter,
  testId,
}: {
  categoryFilter: string
  categoryOptions: SelectOption[]
  onCategoryFilterChange: (next: string) => void
  onSeverityFilterChange: (next: ValidationSeverityFilter) => void
  severityFilter: ValidationSeverityFilter
  testId: string
}) {
  return (
    <div className='grid gap-2 sm:grid-cols-2'>
      <Select
        ariaLabel='Filter validation issues by severity'
        data-testid={`${testId}-severity-filter`}
        density='compact'
        label='Severity'
        onChange={onSeverityFilterChange}
        options={SEVERITY_FILTER_OPTIONS}
        tooltip='Filter validation issues by severity.'
        value={severityFilter}
      />
      <Select
        ariaLabel='Filter validation issues by category'
        data-testid={`${testId}-category-filter`}
        density='compact'
        label='Category'
        onChange={onCategoryFilterChange}
        options={categoryOptions}
        tooltip='Filter validation issues by category.'
        value={categoryFilter}
      />
    </div>
  )
}

function ValidationIssueSummary({ issues, testId }: { issues: readonly ValidationIssue[]; testId: string }) {
  const severityBadges = validationSeveritySummary(issues)
  const categoryCount = validationCategoryCount(issues)
  const categoryBadges = validationCategorySummary(issues)

  return (
    <div className='flex flex-wrap items-center gap-1.5' data-testid={`${testId}-summary`}>
      {severityBadges.map((entry) => (
        <ValidationBadge data-testid={`${testId}-summary-${entry.id}`} key={entry.id} tone={entry.tone}>
          {entry.label}
        </ValidationBadge>
      ))}
      {categoryCount > 0 ? (
        <ValidationBadge data-testid={`${testId}-summary-categories`} tone='default'>
          {categoryCountLabel(categoryCount)}
        </ValidationBadge>
      ) : null}
      {categoryBadges.map((entry) => (
        <ValidationBadge data-testid={`${testId}-summary-category-${entry.id}`} key={entry.id} tone={entry.tone}>
          {entry.label}
        </ValidationBadge>
      ))}
    </div>
  )
}

function ValidationHiddenIssueSummary({
  hiddenIssues,
  testId,
}: {
  hiddenIssues: readonly ValidationIssue[]
  testId: string
}) {
  if (hiddenIssues.length === 0) return null
  return (
    <p className='text-xs text-text-secondary' data-testid={`${testId}-hidden-summary`}>
      {hiddenIssueSummary(hiddenIssues)} hidden by filters.
    </p>
  )
}

function ValidationIssueList({
  hiddenIssueCount,
  issues,
  testId,
  title,
}: {
  hiddenIssueCount: number
  issues: readonly ValidationIssue[]
  testId: string
  title: string
}) {
  if (issues.length === 0) {
    return (
      <p className='text-xs text-text-secondary' data-testid={`${testId}-empty-filtered`}>
        No issues match current filters. {String(hiddenIssueCount)} hidden.
      </p>
    )
  }

  return (
    <ul aria-label={`${title} issues`} className='grid gap-1.5 text-xs' data-testid={`${testId}-list`}>
      {issues.map((issue, index) => (
        <ValidationIssueRow
          index={index}
          issue={issue}
          issueCount={issues.length}
          key={`${issue.id}-${String(index)}`}
          testId={testId}
        />
      ))}
    </ul>
  )
}

function ValidationIssueRow({
  index,
  issue,
  issueCount,
  testId,
}: {
  index: number
  issue: ValidationIssue
  issueCount: number
  testId: string
}) {
  const hasCategory = isNonEmptyString(issue.category)

  return (
    <li
      aria-posinset={index + 1}
      aria-setsize={issueCount}
      className='flex items-start justify-between gap-2'
      data-severity={issue.severity}
      data-testid={`${testId}-issue-${issue.id}`}
    >
      <span className='grid min-w-0 gap-0.5'>
        <span className='flex flex-wrap items-center gap-1'>
          {hasCategory ? (
            <span
              className='text-[10px] font-bold uppercase tracking-[0.08em] text-text-tertiary'
              data-testid={`${testId}-issue-${issue.id}-category`}
            >
              {issue.category}
            </span>
          ) : null}
          <ValidationBadge data-testid={`${testId}-issue-${issue.id}-severity`} tone={issue.severity}>
            {issue.severity}
          </ValidationBadge>
        </span>
        <span>{issue.message}</span>
      </span>
      {issue.action !== undefined ? (
        <Button
          ariaLabel={`${issue.action.label}: ${issue.message}`}
          data-testid={`${testId}-issue-${issue.id}-action`}
          onClick={issue.action.onSelect}
          size='sm'
          tooltip={issue.action.tooltip}
          variant='secondary'
        >
          {issue.action.label}
        </Button>
      ) : null}
    </li>
  )
}

function ValidationBadge({
  children,
  tone,
  'data-testid': testId,
}: {
  'data-testid'?: string
  children: string
  tone: ValidationBadgeTone
}) {
  return (
    <span className={`validation-badge validation-badge-${tone}`} data-testid={testId}>
      {children}
    </span>
  )
}

function isNonEmptyString(value: string | undefined): value is string {
  return value !== undefined && value.trim().length > 0
}

const SEVERITY_FILTER_OPTIONS: SelectOption<ValidationSeverityFilter>[] = [
  { value: 'all', label: 'All severities' },
  { value: 'error', label: 'Errors' },
  { value: 'warning', label: 'Warnings' },
  { value: 'info', label: 'Info' },
]
