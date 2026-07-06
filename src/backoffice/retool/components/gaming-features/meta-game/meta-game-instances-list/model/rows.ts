import { asNumber, asString } from '@/backoffice/retool/shared/list'
import { isRecord } from '@/backoffice/retool/shared/retool'
import type { PlacePuzzleInstanceRow } from '@/backoffice/retool/components/gaming-features/meta-game/meta-game-instances-list/model/types'

/** Coerce a raw row blob into a typed PlacePuzzleInstanceRow or null. */
export function coercePlacePuzzleInstanceRow(raw: unknown): PlacePuzzleInstanceRow | null {
  if (!isRecord(raw)) return null
  const r = raw
  if (typeof r.code !== 'string') return null
  return {
    id: asNumber(r.id),
    code: r.code,
    accountId: asNumber(r.account_id ?? r.accountId),
    accountHash: asString(r.account_hash ?? r.accountHash),
    templateId: asNumber(r.template_id ?? r.templateId),
    templateCode: asString(r.template_code ?? r.templateCode),
    templateName: asString(r.template_name ?? r.templateName),
    gameType: asString(r.game_type ?? r.gameType),
    status: asString(r.status),
    expiresAt: asString(r.expires_at ?? r.expiresAt),
    createdAt: asString(r.created_at ?? r.createdAt),
    modifiedAt: asString(r.modified_at ?? r.modifiedAt),
  }
}
