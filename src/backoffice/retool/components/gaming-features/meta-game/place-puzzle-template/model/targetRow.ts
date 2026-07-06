/**
 * Pure helpers projecting `ActionTarget` rows into master-list metadata
 * + a stable React key + the type-specific blank constructor. Extracted
 * from `ActionTargetsSection.tsx` so the section file exports only React
 * components and the helpers are directly testable.
 */

import type { ReactNode } from 'react'
import { leadingIndex } from '@/backoffice/retool/shared/editor'
import { hasPresentMessages } from '@/backoffice/retool/shared/validation'
import type { ActionTarget, ActionTargetType } from './types'
import type {
  ActionTargetErrors,
  TemplateErrors,
} from '@/backoffice/retool/components/gaming-features/meta-game/place-puzzle-template/validation/validation'
import { hasActionTargetValue } from './actionTargets'
export { blankTarget } from './actionTargets'

/** Visible label for each ActionTargetType. Lives next to the row helpers
 *  (and not in `types.ts`) so type-only files stay React-free. */
export const TARGET_LABELS: Record<ActionTargetType, string> = {
  QUESTLINE: 'Questline template',
  CHAIN_OFFER: 'Chain offer template',
  PURCHASE_OFFER: 'Purchase offer',
  URL: 'URL',
}

/** Build a stable React key for an action-target row. Prefer the unique
 *  reference field for the row's type (templateCode / offerCode / url);
 *  fall back to a `target-<TYPE>-empty-<idx>` synthetic key for empty rows. */
export function targetKey(target: ActionTarget, idx: number): string {
  if (target.templateCode !== null && target.templateCode.length > 0) {
    return `target-${target.type}-tpl-${target.templateCode}`
  }
  if (target.offerCode !== null && target.offerCode.length > 0) {
    return `target-${target.type}-offer-${target.offerCode}`
  }
  if (target.url !== null && target.url.length > 0) {
    return `target-${target.type}-url-${target.url}`
  }
  return `target-${target.type}-empty-${String(idx)}`
}

/** Human-readable reference value for the row subtitle/meta line. */
export function targetReference(target: ActionTarget): string {
  if (target.templateCode !== null && target.templateCode.length > 0) {
    return target.templateCode
  }
  if (target.offerCode !== null && target.offerCode.length > 0) {
    return target.offerCode
  }
  if (target.url !== null && target.url.length > 0) {
    return target.url
  }
  return 'No destination selected'
}

/** True when an action target carries any validation error. */
export function targetHasError(errors: ActionTargetErrors | undefined): boolean {
  if (errors === undefined) return false
  return hasPresentMessages(Object.values(errors))
}

/** Master-list metadata projection consumed by MasterDetailSection.renderRow. */
export interface TargetRowMeta {
  leading: ReactNode
  title: string
  subtitle: string
  trailing: ReactNode
  hasError: boolean
  muted: boolean
}

/** Project one action target into a master-list row. */
export function renderTargetRow(target: ActionTarget, index: number, errors: TemplateErrors): TargetRowMeta {
  return {
    leading: leadingIndex(index),
    title: TARGET_LABELS[target.type],
    subtitle: targetReference(target),
    trailing: target.type,
    hasError: targetHasError(errors.perActionTarget[index]),
    muted: !hasActionTargetValue(target),
  }
}
