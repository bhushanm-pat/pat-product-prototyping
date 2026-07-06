import type { PlacementConfig } from './types'

/** Mirrors prod Retool URL2 visibility in QLPlacementItemContainer.rsx. */
export function placementUsesSecondaryUrl(type: PlacementConfig['type']): boolean {
  switch (type) {
    case 'INBOX_NOTIFICATION':
    case 'HOME_CENTER_STAGE':
    case 'IN_GAME_HEADER_WIDGET':
      return true
    case 'HOME_ICON':
    case 'IN_GAME_ICON':
    case 'POP_UP':
      return false
    default:
      return assertNeverPlacementType(type)
  }
}

/** Force placement URL2 visibility updates when prod adds a placement type. */
function assertNeverPlacementType(value: never): never {
  throw new Error(`Unhandled placement type: ${String(value)}`)
}
