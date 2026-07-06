/**
 * Coerce the raw load-query payload (`place_puzzle.get_place_puzzle_template_json`
 * projection) into the editor's `PlacePuzzleTemplate` shape.
 *
 * The DB shape mirrors prod retool's `GetMetaGamesTemplateByCode.sql` —
 * it uses 1-based `level` (= `rank + 1`), exposes `reward_details` as
 * an array of polymorphic atom JSONs, and stores action targets with
 * snake_case keys.
 */

import { defineDto } from '@/backoffice/retool/shared/dto'
import { asStringArray as readStringArray } from '@/backoffice/retool/shared/list'
import { isRewardType, type Reward } from '@/backoffice/retool/shared/pickers/rewards-picker'
import {
  asRecord,
  isOneOf,
  readNullableNumber,
  readNullableString,
  readNumber,
  readString,
} from '@/backoffice/retool/shared/retool'
import type { ActionTarget, PlacePuzzleTemplate, PuzzleLevel } from './types'
import { ACTION_TARGET_TYPES } from './actionTargets'

/**
 * Mirrors prod admin DTO `CreatePlacePuzzleTemplateRequest` /
 * `UpdatePlacePuzzleTemplateRequest`
 * (`monetisation/repos/repos/retool/remote-admin/apps/admin/GameFeatures/lib/CreateMetaGamesTemplate.js`
 * and `UpdateMetaGamesTemplate.js`) plus the GET projection from
 * `place_puzzle.get_place_puzzle_template_json`. UI-only fields:
 *  - `expiresAfterHours` is derived from the wire's `expirationDurationMs`
 *    (and the legacy `expires_after_hours` GET fallback).
 *  - `useCommonBackground` is derived from `common_background_image` length.
 *  - `draftRewards` is hydrated post-load (ADR-0003); `rewardCodes` is
 *    cleared when `reward_details` already provided atoms.
 */
const templateDto = defineDto<PlacePuzzleTemplate>({
  fields: {
    templateId: {
      kind: 'custom',
      camel: 'id',
      snake: 'id',
      empty: null,
      coerce: (raw) => readNullableNumber(raw),
    },
    templateCode: {
      // Identity already filtered missing/empty `code`; preserve as the
      // load-side templateCode without re-asserting non-empty here.
      kind: 'string|null',
      camel: 'code',
      snake: 'code',
      empty: null,
    },
    instanceCount: {
      kind: 'custom',
      camel: 'totalInstanceCount',
      snake: 'total_instance_count',
      empty: 0,
      coerce: (raw, parent) => {
        const total = readNullableNumber(raw)
        if (total !== null) return total
        const instanceCount = readNullableNumber(parent['instance_count'])
        if (instanceCount !== null) return instanceCount
        return readNumber(parent['assigned_instance_count'] ?? parent['assignedInstanceCount'])
      },
    },
    name: {
      kind: 'custom',
      camel: 'name',
      snake: 'name',
      empty: '',
      coerce: (raw) => readString(raw),
    },
    active: {
      // Prod load: `status: 'active'` → true, anything else → false.
      kind: 'custom',
      camel: 'status',
      snake: 'status',
      empty: false,
      coerce: (raw) => raw === 'active',
    },
    homePageIcon: {
      kind: 'custom',
      camel: 'homePageIcon',
      snake: 'home_page_icon',
      empty: '',
      coerce: (raw) => readString(raw),
    },
    expiresAfterHours: {
      kind: 'custom',
      camel: 'expiresAfterHours',
      snake: 'expires_after_hours',
      empty: 72,
      // Prod parity: prefer `expirationDurationMs` (ms) when > 0; fall back
      // to the legacy `expires_after_hours` GET column. Default 72h on miss.
      coerce: (_raw, parent) => {
        const ms = readNumber(parent['expirationDurationMs'])
        const legacyHours = readNumber(parent['expires_after_hours'])
        const hours = ms > 0 ? round2(ms / 3600000) : legacyHours
        return hours > 0 ? hours : 72
      },
    },
    infoHeaderImage: {
      kind: 'custom',
      camel: 'infoHeaderImage',
      snake: 'info_header_image',
      empty: '',
      coerce: (raw) => readString(raw),
    },
    infoDescription: {
      kind: 'custom',
      camel: 'infoDescription',
      snake: 'info_description',
      empty: '',
      coerce: (raw) => readString(raw),
    },
    wonImage: {
      kind: 'custom',
      camel: 'wonImage',
      snake: 'won_image',
      empty: '',
      coerce: (raw) => readString(raw),
    },
    getMorePiecesImage: {
      kind: 'custom',
      camel: 'getMorePiecesImage',
      snake: 'get_more_pieces_image',
      empty: '',
      coerce: (raw) => readString(raw),
    },
    progressUnitIcon: {
      kind: 'custom',
      camel: 'progressUnitIcon',
      snake: 'progress_unit_icon',
      empty: '',
      coerce: (raw) => readString(raw),
    },
    progressUnitName: {
      kind: 'custom',
      camel: 'progressUnitName',
      snake: 'progress_unit_name',
      // EMPTY_TEMPLATE seeds 'Puzzle Piece' in create mode; loaded payloads
      // missing the field fall back to '' (matches the legacy hand-roll).
      empty: 'Puzzle Piece',
      loadDefault: '',
      coerce: (raw) => readString(raw),
    },
    useCommonBackground: {
      // UI-derived: true iff `common_background_image` is a non-empty string.
      kind: 'custom',
      camel: 'commonBackgroundImage',
      snake: 'common_background_image',
      empty: false,
      coerce: (raw) => readNullableString(raw) !== null,
    },
    commonBackgroundImage: {
      kind: 'custom',
      camel: 'commonBackgroundImage',
      snake: 'common_background_image',
      empty: '',
      coerce: (raw) => readString(raw),
    },
    levels: {
      kind: 'custom',
      camel: 'levels',
      snake: 'levels',
      empty: [],
      coerce: (raw) => coerceLevels(raw),
    },
    actionTargets: {
      kind: 'custom',
      camel: 'actionTargets',
      snake: 'action_targets',
      empty: [],
      coerce: (raw) => coerceActionTargets(raw),
    },
  },
})

/** Coerce one raw row to the editor template, or null when the input is
 *  unrecognisable — caller falls back to EMPTY_TEMPLATE in "new" mode. */
export function coerceLoadedTemplate(raw: unknown): PlacePuzzleTemplate | null {
  return templateDto.coerce(raw)
}

/** Coerce the levels array, dropping malformed rows silently. */
function coerceLevels(raw: unknown): PuzzleLevel[] {
  if (!Array.isArray(raw)) return []
  const out: PuzzleLevel[] = []
  for (const row of raw) {
    if (row === null || typeof row !== 'object') continue
    const l = asRecord(row)
    const level = readNumber(l.level)
    if (level <= 0) continue
    const draftRewards = coerceRewards(l.reward_details)
    const size = readNumber(l.size)
    out.push({
      code: readNullableString(l.code),
      level,
      size: clamp(size > 0 ? size : 2, 2, 6),
      name: readString(l.name),
      titleImage: readString(l.title_image),
      backgroundImage: readString(l.background_image),
      puzzleImage: readString(l.puzzle_image),
      progressIconActive: readString(l.progress_icon_active),
      progressIconClaimed: readString(l.progress_icon_claimed),
      rewardCodes: draftRewards.length > 0 ? [] : stringArray(l.reward_codes),
      draftRewards,
    })
  }
  out.sort((a, b) => a.level - b.level)
  return out
}

/** Coerce the action targets array. Drops unknown types silently. */
function coerceActionTargets(raw: unknown): ActionTarget[] {
  if (!Array.isArray(raw)) return []
  const out: ActionTarget[] = []
  for (const row of raw) {
    if (row === null || typeof row !== 'object') continue
    const t = asRecord(row)
    const type = readString(t.type).toUpperCase()
    if (!isOneOf(type, ACTION_TARGET_TYPES)) continue
    out.push({
      type,
      url: readNullableString(t.url),
      templateCode: readNullableString(t.template_code),
      offerCode: readNullableString(t.offer_code),
    })
  }
  return normalizeCoercedActionTargets(out)
}

/** Normalize loaded action targets to prod priority slots after DB coercion. */
function normalizeCoercedActionTargets(targets: readonly ActionTarget[]): ActionTarget[] {
  return ACTION_TARGET_TYPES.map((type) => {
    const target = targets.find((candidate) => candidate.type === type)
    if (target !== undefined) return target
    return {
      type,
      url: type === 'URL' ? '' : null,
      templateCode: type === 'QUESTLINE' || type === 'CHAIN_OFFER' ? '' : null,
      offerCode: type === 'PURCHASE_OFFER' ? '' : null,
    }
  })
}

/** Best-effort coerce reward_details array into editor reward shapes.
 *  We surface only enough metadata for the editor to display the reward
 *  pill summary + round-trip the rewardCode on save. The full atom is
 *  reused as-is when sending Phase A. */
function coerceRewards(raw: unknown): Reward[] {
  if (!Array.isArray(raw)) return []
  const out: Reward[] = []
  let rank = 0
  for (const item of raw) {
    if (item === null || typeof item !== 'object') continue
    const r = asRecord(item)
    const type = readString(r.type)
    if (!isRewardType(type)) continue
    const rawRank = readNumber(r.rank)
    out.push({
      ...(r as object),
      type,
      rewardCode: readNullableString(r.rewardCode),
      name: typeof r.name === 'string' ? r.name : null,
      rank: rawRank > 0 ? rawRank : rank,
    } as Reward)
    rank += 1
  }
  return out
}

/** Coerce an unknown into a string[] by filtering out non-string entries. */
function stringArray(v: unknown): string[] {
  return [...readStringArray(v)]
}

/** Clamp a number to the inclusive [min, max] range. */
function clamp(value: number, min: number, max: number): number {
  if (value < min) return min
  if (value > max) return max
  return value
}

/** Round a number to two decimal places (used by the reward-pill summary). */
function round2(n: number): number {
  return Math.round(n * 100) / 100
}
