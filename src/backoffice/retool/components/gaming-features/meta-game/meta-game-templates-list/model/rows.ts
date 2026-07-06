import { asBoolean, asNumber, asString } from '@/backoffice/retool/shared/list'
import { isRecord } from '@/backoffice/retool/shared/retool'
import type { PlacePuzzleTemplateRow } from '@/backoffice/retool/components/gaming-features/meta-game/meta-game-templates-list/model/types'

/** Coerce a raw row blob into a typed PlacePuzzleTemplateRow or null. */
export function coercePlacePuzzleTemplateRow(raw: unknown): PlacePuzzleTemplateRow | null {
  if (!isRecord(raw)) return null
  const r = raw
  if (typeof r.code !== 'string' || typeof r.name !== 'string') return null
  return {
    id: asNumber(r.id),
    code: r.code,
    name: r.name,
    isActive: asBoolean(r.is_active ?? r.isActive),
    status: asString(r.status),
    gameType: asString(r.game_type ?? r.gameType),
    expiresAfterHours: asNumber(r.expires_after_hours ?? r.expiresAfterHours),
    homePageIcon: asString(r.home_page_icon ?? r.homePageIcon),
    levelsCount: asNumber(r.levels_count ?? r.levelsCount),
    createdAt: asString(r.created_at ?? r.createdAt),
    modifiedAt: asString(r.modified_at ?? r.modifiedAt),
  }
}
