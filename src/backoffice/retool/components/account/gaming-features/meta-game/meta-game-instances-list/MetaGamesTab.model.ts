import { compactMetaLine, nameOrCode } from '@/backoffice/retool/shared/pickers/common'
import {
  rowNumber,
  type MetaGameTemplateOption,
} from '@/backoffice/retool/components/account/gaming-features/common/account-feature-catalog-pickers'

/** Primary label for a meta-game template row. */
export function getMetaGamePrimaryLabel(option: MetaGameTemplateOption): string {
  return nameOrCode(option)
}

/** Build compact label metadata under a meta-game template result. */
export function getMetaGameMetaLine(option: MetaGameTemplateOption): string {
  const expiresAfter = option.expires_after_hours
  const expires = typeof expiresAfter === 'number' || typeof expiresAfter === 'string' ? `${String(expiresAfter)}h` : ''
  return compactMetaLine([option.displayName, `#${option.id}`, option.code, expires])
}

/** Return true only for prod-removable assigned place-puzzle instances. */
export function isAssignedMetaGameInstance(row: Record<string, unknown>): boolean {
  return row.effective_status === 'assigned' && rowNumber(row, 'id') > 0
}
