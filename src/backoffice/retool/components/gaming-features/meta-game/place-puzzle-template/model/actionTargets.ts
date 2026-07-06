import type { ActionTarget, ActionTargetType, SaveActionTarget } from './types'

/** Fixed production fallback priority: first configured target wins. */
export const ACTION_TARGET_TYPES: readonly ActionTargetType[] = ['QUESTLINE', 'CHAIN_OFFER', 'PURCHASE_OFFER', 'URL']

/** Build an empty action target with only the active discriminator populated. */
export function blankTarget(type: ActionTargetType): ActionTarget {
  return {
    type,
    url: type === 'URL' ? '' : null,
    templateCode: type === 'QUESTLINE' || type === 'CHAIN_OFFER' ? '' : null,
    offerCode: type === 'PURCHASE_OFFER' ? '' : null,
  }
}

/** Return exactly one row per action-target type, in production priority order. */
export function normalizeActionTargets(targets: readonly ActionTarget[]): ActionTarget[] {
  return ACTION_TARGET_TYPES.map((type) =>
    normalizeTarget(
      type,
      targets.find((target) => target.type === type),
    ),
  )
}

/** Project editor rows to the prod save payload; optional blanks are omitted. */
export function serializeActionTargets(targets: readonly ActionTarget[]): SaveActionTarget[] {
  const out: SaveActionTarget[] = []
  for (const target of normalizeActionTargets(targets)) {
    switch (target.type) {
      case 'QUESTLINE':
      case 'CHAIN_OFFER':
        if (hasText(target.templateCode)) {
          out.push({ type: target.type, templateCode: target.templateCode })
        }
        break
      case 'PURCHASE_OFFER':
        if (hasText(target.offerCode)) {
          out.push({ type: 'PURCHASE_OFFER', offerCode: target.offerCode })
        }
        break
      case 'URL':
        if (hasText(target.url)) out.push({ type: 'URL', url: target.url })
        break
    }
  }
  return out
}

/** True when a target has the destination field used by its discriminator. */
export function hasActionTargetValue(target: ActionTarget): boolean {
  switch (target.type) {
    case 'URL':
      return hasText(target.url)
    case 'QUESTLINE':
    case 'CHAIN_OFFER':
      return hasText(target.templateCode)
    case 'PURCHASE_OFFER':
      return hasText(target.offerCode)
  }
}

/** Return duplicate target types from a raw action-target list. */
export function duplicateActionTargetTypes(targets: readonly ActionTarget[]): ActionTargetType[] {
  const seen = new Set<ActionTargetType>()
  const duplicates = new Set<ActionTargetType>()
  for (const target of targets) {
    if (seen.has(target.type)) duplicates.add(target.type)
    seen.add(target.type)
  }
  return ACTION_TARGET_TYPES.filter((type) => duplicates.has(type))
}

/** Clean one target slot so only the discriminator-specific field is populated. */
function normalizeTarget(type: ActionTargetType, target: ActionTarget | undefined): ActionTarget {
  if (target === undefined) return blankTarget(type)
  switch (type) {
    case 'URL':
      return {
        type,
        url: target.url ?? '',
        templateCode: null,
        offerCode: null,
      }
    case 'QUESTLINE':
    case 'CHAIN_OFFER':
      return {
        type,
        url: null,
        templateCode: target.templateCode ?? '',
        offerCode: null,
      }
    case 'PURCHASE_OFFER':
      return {
        type,
        url: null,
        templateCode: null,
        offerCode: target.offerCode ?? '',
      }
  }
}

/** True when a nullable string contains non-whitespace content. */
function hasText(value: string | null): value is string {
  return value !== null && value.trim().length > 0
}
