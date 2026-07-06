import { asRecord } from '@/backoffice/retool/shared/retool'
import {
  DETAIL_VIEW_TYPE_VALUES,
  type DetailView,
  type DetailViewType,
  type FigmaImages,
  type FigmaQuestImages,
} from './types'
import { coerceOneOf, strOrEmpty, strOrNull } from './coercePrimitives'

/** Coerce a raw detail-view blob into a strict DetailView. */
export function coerceDetailView(raw: unknown): DetailView {
  const r = asRecord(raw)
  const type = coerceDetailViewType(r.type)
  const figma = type === 'FIGMA_SIMPLE_LIST' ? coerceFigmaImages(r.figmaImages) : null
  return {
    type,
    theme: strOrNull(r.theme),
    listHeaderImageUrl: strOrEmpty(r.listHeaderImageUrl),
    listHeaderImageUrlUserLost: strOrNull(r.listHeaderImageUrlUserLost),
    completedHeaderUrl: strOrNull(r.completedHeaderUrl),
    linkBackToSelectedQuestlineTemplateCode: strOrNull(r.linkBackToSelectedQuestlineTemplateCode),
    figmaJsonConfig: strOrNull(r.figmaJsonConfig),
    figmaImages: figma,
  }
}

/** Coerce a raw figmaImages blob; returns the empty default for malformed input. */
export function coerceFigmaImages(raw: unknown): FigmaImages {
  const r = asRecord(raw)
  const header = asRecord(r.headerImages)
  const rewards = asRecord(r.rewardsImages)
  const questImagesArr = Array.isArray(r.questImages) ? r.questImages : []
  return {
    backgroundImage: strOrNull(r.backgroundImage),
    headerImages: {
      active: strOrNull(header.active),
      success: strOrNull(header.success),
      fail: strOrNull(header.fail),
    },
    rewardsImages: {
      active: strOrNull(rewards.active),
      fail: strOrNull(rewards.fail),
      claimed: strOrNull(rewards.claimed),
      unclaimed: strOrNull(rewards.unclaimed),
    },
    questImages: questImagesArr.map(coerceQuestImages),
  }
}

/** Coerce a single per-quest figma-image blob. */
export function coerceQuestImages(raw: unknown): FigmaQuestImages {
  const r = asRecord(raw)
  return {
    questKey: strOrEmpty(r.questKey),
    locked: strOrNull(r.locked),
    active: strOrNull(r.active),
    unclaimed: strOrNull(r.unclaimed),
    completed: strOrNull(r.completed),
  }
}

/** Coerce an unknown to a valid DetailViewType, defaulting to prod-export value. */
function coerceDetailViewType(v: unknown): DetailViewType {
  return coerceOneOf(v, DETAIL_VIEW_TYPE_VALUES, 'SIMPLE_QUEST_POPUP')
}
