import type { BannerChecklistItem, ValidationIssue } from '@/backoffice/retool/shared/ui'
import { isPresentMessage } from './checklist'

/** Error bag accepted by manifest-driven issue builders. */
type FieldIssueErrorMap<ErrorKey extends PropertyKey> = Partial<Record<ErrorKey, string | null | undefined>>

/** Maps one validation error key to its issue metadata. */
export interface FieldIssueSpec<ErrorKey extends PropertyKey, Section extends string> {
  key: ErrorKey
  testid: string
  label: string
  section: Section
}

/** Maps one validation error key to a group without changing the message. */
export interface RoutedFieldIssueSpec<ErrorKey extends PropertyKey, Group extends string> {
  key: ErrorKey
  testid: string
  group: Group
}

/** Build a stable issue list from a field manifest and error bag. */
export function buildFieldIssues<ErrorKey extends PropertyKey, Section extends string>(
  errors: FieldIssueErrorMap<ErrorKey>,
  fields: readonly FieldIssueSpec<ErrorKey, Section>[],
): ValidationIssue[] {
  const out: ValidationIssue[] = []
  for (const f of fields) {
    const msg = errors[f.key]
    if (!isPresentMessage(msg)) continue
    out.push({
      id: `${f.section}-${String(f.key)}`,
      message: `${f.label} — ${msg}`,
      targetTestId: f.testid,
    })
  }
  return out
}

/** Build issue rows from a field manifest while preserving raw messages. */
export function buildRoutedFieldIssues<ErrorKey extends PropertyKey, Group extends string>(
  errors: FieldIssueErrorMap<ErrorKey>,
  fields: readonly RoutedFieldIssueSpec<ErrorKey, Group>[],
): ValidationIssue[] {
  const out: ValidationIssue[] = []
  for (const f of fields) {
    const msg = errors[f.key]
    if (!isPresentMessage(msg)) continue
    out.push({
      id: String(f.key),
      message: msg,
      targetTestId: f.testid,
    })
  }
  return out
}

/**
 * Project a flattened issue list into `BannerChecklistItem` rows wired to
 * scroll-and-focus on click. Replaces the verbatim `issues.map((iss) => ({
 * id, label, onClick: () => jump(iss.targetTestId) }))` boilerplate that
 * every editor TSX file declared independently.
 */
export function validationIssuesToChecklist(
  issues: readonly ValidationIssue[],
  jump: (testid: string) => void,
): readonly BannerChecklistItem[] {
  return issues.map((iss) => ({
    id: iss.id,
    label: iss.message,
    onClick: () => {
      if (iss.targetTestId !== undefined) jump(iss.targetTestId)
    },
  }))
}

/** Count present field errors per section from a field manifest. */
export function countFieldErrorsBySection<ErrorKey extends PropertyKey, Section extends string>(
  errors: FieldIssueErrorMap<ErrorKey>,
  fields: readonly FieldIssueSpec<ErrorKey, Section>[],
  emptyCounts: Record<Section, number>,
): Record<Section, number> {
  const counts: Record<Section, number> = { ...emptyCounts }
  for (const f of fields) {
    const msg = errors[f.key]
    if (isPresentMessage(msg)) counts[f.section] += 1
  }
  return counts
}

/** Count present field errors per group from a routed field manifest. */
export function countRoutedFieldErrorsByGroup<ErrorKey extends PropertyKey, Group extends string>(
  errors: FieldIssueErrorMap<ErrorKey>,
  fields: readonly RoutedFieldIssueSpec<ErrorKey, Group>[],
  emptyCounts: Record<Group, number>,
): Record<Group, number> {
  const counts: Record<Group, number> = { ...emptyCounts }
  for (const f of fields) {
    const msg = errors[f.key]
    if (isPresentMessage(msg)) counts[f.group] += 1
  }
  return counts
}
