/**
 * Theme Form Helpers
 * Types, constants, and validation utilities for the lottery theme editor
 */

import type { LotteryTheme } from '@/backoffice/data/games/lotteryTypes'
import type { TabDefinition } from '@/backoffice/retool/shared/ui'

export type ThemesViewMode = 'list' | 'form'

export interface ThemesFilters {
  searchName: string
}

/**
 * Theme form data matching LotteryTheme type structure
 * All URL fields are required per PRD
 */
export interface ThemeFormData {
  id: number | null
  name: string
  positionsJson: string
  baseUrl: string // Helper field for auto-fill, not stored

  // Active Mode
  activeBackgroundUrl: string
  activeCountdownBgUrl: string
  activeHeaderUrl: string

  // Draw Mode
  drawBackgroundUrl: string
  drawBgUrl: string
  drawHeaderUrl: string
  drawIconDefaultUrl: string
  drawIconFirstUrl: string
  drawIconSecondUrl: string
  drawIconThirdUrl: string

  // Win Mode
  winBackgroundUrl: string
  winHeaderUrl: string
  winTrophyDefaultUrl: string
  winTrophyFirstUrl: string
  winTrophySecondUrl: string
  winTrophyThirdUrl: string
  winWinnerBgUrl: string
  winWinnerslistBgUrl: string

  // Fail Mode
  failBackgroundUrl: string
  failCountdownBgUrl: string
  failHeaderUrl: string
  failWinnerBgUrl: string
  failWinnerslistBgUrl: string

  // Ticket Panels
  ticketsNormalBgUrl: string
  ticketsNormalCompactBgUrl: string
  ticketsGoldenBgUrl: string
  ticketsGoldenCompactBgUrl: string

  // Countdown Glyphs
  countdownGlyph0Url: string
  countdownGlyph1Url: string
  countdownGlyph2Url: string
  countdownGlyph3Url: string
  countdownGlyph4Url: string
  countdownGlyph5Url: string
  countdownGlyph6Url: string
  countdownGlyph7Url: string
  countdownGlyph8Url: string
  countdownGlyph9Url: string
  countdownGlyphColonUrl: string

  // Meta Assets
  metaScUrl: string
  metaGcUrl: string
  metaFreespinsUrl: string
  prizeitemBgUrl: string
  closeUrl: string
  helpUrl: string

  // Modal 9-Slice
  modalTlUrl: string
  modalTUrl: string
  modalTrUrl: string
  modalLUrl: string
  modalCUrl: string
  modalRUrl: string
  modalBlUrl: string
  modalBUrl: string
  modalBrUrl: string
  modalCloseUrl: string

  // Particles
  particle1Url: string
  particle2Url: string
  particle3Url: string
}

type StringFieldKeys<T> = {
  [K in keyof T]: T[K] extends string ? K : never
}[keyof T]

export type ThemeAssetUrlField = Exclude<StringFieldKeys<ThemeFormData>, 'baseUrl' | 'name' | 'positionsJson'>

export interface ThemeFormProps {
  formData: ThemeFormData
  setFormData: React.Dispatch<React.SetStateAction<ThemeFormData>>
  onBack: () => void
  onSave: () => void
  isEdit: boolean
}

/**
 * Provides the get Empty Theme Form Data runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export const getEmptyThemeFormData = (): ThemeFormData => ({
  id: null,
  name: '',
  positionsJson: '',
  baseUrl: '',

  // Active Mode
  activeBackgroundUrl: '',
  activeCountdownBgUrl: '',
  activeHeaderUrl: '',

  // Draw Mode
  drawBackgroundUrl: '',
  drawBgUrl: '',
  drawHeaderUrl: '',
  drawIconDefaultUrl: '',
  drawIconFirstUrl: '',
  drawIconSecondUrl: '',
  drawIconThirdUrl: '',

  // Win Mode
  winBackgroundUrl: '',
  winHeaderUrl: '',
  winTrophyDefaultUrl: '',
  winTrophyFirstUrl: '',
  winTrophySecondUrl: '',
  winTrophyThirdUrl: '',
  winWinnerBgUrl: '',
  winWinnerslistBgUrl: '',

  // Fail Mode
  failBackgroundUrl: '',
  failCountdownBgUrl: '',
  failHeaderUrl: '',
  failWinnerBgUrl: '',
  failWinnerslistBgUrl: '',

  // Ticket Panels
  ticketsNormalBgUrl: '',
  ticketsNormalCompactBgUrl: '',
  ticketsGoldenBgUrl: '',
  ticketsGoldenCompactBgUrl: '',

  // Countdown Glyphs
  countdownGlyph0Url: '',
  countdownGlyph1Url: '',
  countdownGlyph2Url: '',
  countdownGlyph3Url: '',
  countdownGlyph4Url: '',
  countdownGlyph5Url: '',
  countdownGlyph6Url: '',
  countdownGlyph7Url: '',
  countdownGlyph8Url: '',
  countdownGlyph9Url: '',
  countdownGlyphColonUrl: '',

  // Meta Assets
  metaScUrl: '',
  metaGcUrl: '',
  metaFreespinsUrl: '',
  prizeitemBgUrl: '',
  closeUrl: '',
  helpUrl: '',

  // Modal 9-Slice
  modalTlUrl: '',
  modalTUrl: '',
  modalTrUrl: '',
  modalLUrl: '',
  modalCUrl: '',
  modalRUrl: '',
  modalBlUrl: '',
  modalBUrl: '',
  modalBrUrl: '',
  modalCloseUrl: '',

  // Particles
  particle1Url: '',
  particle2Url: '',
  particle3Url: '',
})

/**
 * Provides the theme To Form Data runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export const themeToFormData = (theme: LotteryTheme): ThemeFormData => ({
  id: theme.id,
  name: theme.name,
  positionsJson: theme.positionsJson,
  baseUrl: theme.themeAssetsBaseUrl ?? '',

  // Active Mode
  activeBackgroundUrl: theme.activeBackgroundUrl ?? '',
  activeCountdownBgUrl: theme.activeCountdownBgUrl ?? '',
  activeHeaderUrl: theme.activeHeaderUrl ?? '',

  // Draw Mode
  drawBackgroundUrl: theme.drawBackgroundUrl ?? '',
  drawBgUrl: theme.drawBgUrl ?? '',
  drawHeaderUrl: theme.drawHeaderUrl ?? '',
  drawIconDefaultUrl: theme.drawIconDefaultUrl ?? '',
  drawIconFirstUrl: theme.drawIconFirstUrl ?? '',
  drawIconSecondUrl: theme.drawIconSecondUrl ?? '',
  drawIconThirdUrl: theme.drawIconThirdUrl ?? '',

  // Win Mode
  winBackgroundUrl: theme.winBackgroundUrl ?? '',
  winHeaderUrl: theme.winHeaderUrl ?? '',
  winTrophyDefaultUrl: theme.winTrophyDefaultUrl ?? '',
  winTrophyFirstUrl: theme.winTrophyFirstUrl ?? '',
  winTrophySecondUrl: theme.winTrophySecondUrl ?? '',
  winTrophyThirdUrl: theme.winTrophyThirdUrl ?? '',
  winWinnerBgUrl: theme.winWinnerBgUrl ?? '',
  winWinnerslistBgUrl: theme.winWinnerslistBgUrl ?? '',

  // Fail Mode
  failBackgroundUrl: theme.failBackgroundUrl ?? '',
  failCountdownBgUrl: theme.failCountdownBgUrl ?? '',
  failHeaderUrl: theme.failHeaderUrl ?? '',
  failWinnerBgUrl: theme.failWinnerBgUrl ?? '',
  failWinnerslistBgUrl: theme.failWinnerslistBgUrl ?? '',

  // Ticket Panels
  ticketsNormalBgUrl: theme.ticketsNormalBgUrl ?? '',
  ticketsNormalCompactBgUrl: theme.ticketsNormalCompactBgUrl ?? '',
  ticketsGoldenBgUrl: theme.ticketsGoldenBgUrl ?? '',
  ticketsGoldenCompactBgUrl: theme.ticketsGoldenCompactBgUrl ?? '',

  // Countdown Glyphs
  countdownGlyph0Url: theme.countdownGlyph0Url ?? '',
  countdownGlyph1Url: theme.countdownGlyph1Url ?? '',
  countdownGlyph2Url: theme.countdownGlyph2Url ?? '',
  countdownGlyph3Url: theme.countdownGlyph3Url ?? '',
  countdownGlyph4Url: theme.countdownGlyph4Url ?? '',
  countdownGlyph5Url: theme.countdownGlyph5Url ?? '',
  countdownGlyph6Url: theme.countdownGlyph6Url ?? '',
  countdownGlyph7Url: theme.countdownGlyph7Url ?? '',
  countdownGlyph8Url: theme.countdownGlyph8Url ?? '',
  countdownGlyph9Url: theme.countdownGlyph9Url ?? '',
  countdownGlyphColonUrl: theme.countdownGlyphColonUrl ?? '',

  // Meta Assets
  metaScUrl: theme.metaScUrl ?? '',
  metaGcUrl: theme.metaGcUrl ?? '',
  metaFreespinsUrl: theme.metaFreespinsUrl ?? '',
  prizeitemBgUrl: theme.prizeitemBgUrl ?? '',
  closeUrl: theme.closeUrl ?? '',
  helpUrl: theme.helpUrl ?? '',

  // Modal 9-Slice
  modalTlUrl: theme.modalTlUrl ?? '',
  modalTUrl: theme.modalTUrl ?? '',
  modalTrUrl: theme.modalTrUrl ?? '',
  modalLUrl: theme.modalLUrl ?? '',
  modalCUrl: theme.modalCUrl ?? '',
  modalRUrl: theme.modalRUrl ?? '',
  modalBlUrl: theme.modalBlUrl ?? '',
  modalBUrl: theme.modalBUrl ?? '',
  modalBrUrl: theme.modalBrUrl ?? '',
  modalCloseUrl: theme.modalCloseUrl ?? '',

  // Particles
  particle1Url: theme.particle1Url ?? '',
  particle2Url: theme.particle2Url ?? '',
  particle3Url: theme.particle3Url ?? '',
})

/** Tab configuration for theme form */
export const THEME_TABS: TabDefinition[] = [
  { id: 'basic', label: 'Basic' },
  { id: 'active', label: 'Active Mode' },
  { id: 'draw', label: 'Draw Mode' },
  { id: 'win', label: 'Win Mode' },
  { id: 'fail', label: 'Fail Mode' },
  { id: 'tickets', label: 'Tickets' },
  { id: 'countdown', label: 'Countdown' },
  { id: 'meta', label: 'Meta Assets' },
  { id: 'modal', label: 'Modal' },
  { id: 'particles', label: 'Particles' },
]

export const STANDARD_FILENAMES = {
  activeBackgroundUrl: 'active_background.webp',
  activeHeaderUrl: 'active_header.webp',
  activeCountdownBgUrl: 'active_countdown_bg.webp',
  drawBackgroundUrl: 'draw_background.webp',
  drawHeaderUrl: 'draw_header.webp',
  drawBgUrl: 'draw_bg.webp',
  winBackgroundUrl: 'win_background.webp',
  winHeaderUrl: 'win_header.webp',
  failBackgroundUrl: 'fail_background.webp',
  failHeaderUrl: 'fail_header.webp',
  failCountdownBgUrl: 'fail_countdown_bg.webp',
  countdownGlyph0Url: 'countdown_glyph_0.webp',
  countdownGlyph1Url: 'countdown_glyph_1.webp',
  countdownGlyph2Url: 'countdown_glyph_2.webp',
  countdownGlyph3Url: 'countdown_glyph_3.webp',
  countdownGlyph4Url: 'countdown_glyph_4.webp',
  countdownGlyph5Url: 'countdown_glyph_5.webp',
  countdownGlyph6Url: 'countdown_glyph_6.webp',
  countdownGlyph7Url: 'countdown_glyph_7.webp',
  countdownGlyph8Url: 'countdown_glyph_8.webp',
  countdownGlyph9Url: 'countdown_glyph_9.webp',
  countdownGlyphColonUrl: 'countdown_glyph_colon.webp',
  drawIconDefaultUrl: 'draw_icon_default.webp',
  drawIconFirstUrl: 'draw_icon_first.webp',
  drawIconSecondUrl: 'draw_icon_second.webp',
  drawIconThirdUrl: 'draw_icon_third.webp',
  ticketsNormalBgUrl: 'tickets_normal_bg.webp',
  ticketsGoldenBgUrl: 'tickets_golden_bg.webp',
  ticketsNormalCompactBgUrl: 'tickets_normal_compact_bg.webp',
  ticketsGoldenCompactBgUrl: 'tickets_golden_compact_bg.webp',
  winTrophyFirstUrl: 'win_trophy_first.webp',
  winTrophySecondUrl: 'win_trophy_second.webp',
  winTrophyThirdUrl: 'win_trophy_third.webp',
  winTrophyDefaultUrl: 'win_trophy_default.webp',
  winWinnerBgUrl: 'win_winner_bg.webp',
  winWinnerslistBgUrl: 'win_winnerslist_bg.webp',
  failWinnerBgUrl: 'fail_winner_bg.webp',
  failWinnerslistBgUrl: 'fail_winnerslist_bg.webp',
  prizeitemBgUrl: 'prizeitem_bg.webp',
  metaGcUrl: 'meta_gc.webp',
  metaScUrl: 'meta_sc.webp',
  metaFreespinsUrl: 'meta_freespins.webp',
  closeUrl: 'close.webp',
  helpUrl: 'help.webp',
  modalTlUrl: 'modal-tl.webp',
  modalTUrl: 'modal-t.webp',
  modalTrUrl: 'modal-tr.webp',
  modalLUrl: 'modal-l.webp',
  modalCUrl: 'modal-c.webp',
  modalRUrl: 'modal-r.webp',
  modalBlUrl: 'modal-bl.webp',
  modalBUrl: 'modal-b.webp',
  modalBrUrl: 'modal-br.webp',
  modalCloseUrl: 'modal-close.webp',
  particle1Url: 'particle1.webp',
  particle2Url: 'particle2.webp',
  particle3Url: 'particle3.webp',
} satisfies Record<ThemeAssetUrlField, string>

const themeAssetUrlFields = (filenames: Record<ThemeAssetUrlField, string>): ThemeAssetUrlField[] =>
  Object.keys(filenames) as ThemeAssetUrlField[]

/** Standard URL fields covered by the Auto-Fill filename map. */
export const STANDARD_FILENAME_FIELDS = themeAssetUrlFields(STANDARD_FILENAMES)

/**
 * Applies the standard lottery theme asset filenames to every URL field.
 */
export const autoFillThemeAssetUrls = (formData: ThemeFormData): ThemeFormData => {
  if (!formData.baseUrl.trim()) return formData

  const baseUrl = formData.baseUrl.endsWith('/') ? formData.baseUrl : `${formData.baseUrl}/`
  const updated = { ...formData }

  for (const field of STANDARD_FILENAME_FIELDS) {
    updated[field] = `${baseUrl}${STANDARD_FILENAMES[field]}`
  }

  return updated
}

/** Validate JSON format */
export const isValidJson = (str: string): boolean => {
  if (!str.trim()) return true // Empty is OK, we'll check required separately
  try {
    JSON.parse(str)
    return true
  } catch {
    return false
  }
}

/** Validate URL format */
export const isValidUrl = (str: string): boolean => {
  if (!str.trim()) return true // Empty is OK, we'll check required separately
  try {
    new URL(str)
    return true
  } catch {
    return /^\//.test(str) // Also allow relative paths starting with /
  }
}
