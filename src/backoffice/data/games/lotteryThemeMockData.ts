/**
 * Lottery Theme Mock Data
 * Visual theme definitions including asset URLs for all lottery display modes
 * (active, draw, win, fail), ticket panels, countdown glyphs, and modal 9-slice.
 */

import type { LotteryTheme } from './lotteryTypes'

// Base URL for the actual theme assets
const THEME_BASE_URL = '/assets/lottery-theme/'

// ============================================================================
// Lottery Themes
// ============================================================================

export const lotteryThemes: LotteryTheme[] = [
  {
    id: 1,
    code: 'theme-hourly-draw',
    name: 'Hourly Draw',
    // Full JSON is in public/assets/lottery-theme/positions_full.json
    positionsJson: '(See public/assets/lottery-theme/positions_full.json)',
    themeAssetsBaseUrl: THEME_BASE_URL,
    active: true,
    createdAt: '2024-01-28T15:55:00Z',
    modifiedAt: '2024-01-28T15:55:00Z',

    // Active Mode
    activeBackgroundUrl: `${THEME_BASE_URL}active_background.webp`,
    activeCountdownBgUrl: `${THEME_BASE_URL}active_countdown_bg.webp`,
    activeHeaderUrl: `${THEME_BASE_URL}active_header.webp`,

    // Draw Mode
    drawBackgroundUrl: `${THEME_BASE_URL}draw_background.webp`,
    drawBgUrl: `${THEME_BASE_URL}draw_bg.webp`,
    drawHeaderUrl: `${THEME_BASE_URL}draw_header.webp`,
    drawIconDefaultUrl: `${THEME_BASE_URL}draw_icon_default.webp`,
    drawIconFirstUrl: `${THEME_BASE_URL}draw_icon_first.webp`,
    drawIconSecondUrl: `${THEME_BASE_URL}draw_icon_second.webp`,
    drawIconThirdUrl: `${THEME_BASE_URL}draw_icon_third.webp`,

    // Win Mode
    winBackgroundUrl: `${THEME_BASE_URL}win_background.webp`,
    winHeaderUrl: `${THEME_BASE_URL}win_header.webp`,
    winTrophyDefaultUrl: `${THEME_BASE_URL}win_trophy_default.webp`,
    winTrophyFirstUrl: `${THEME_BASE_URL}win_trophy_first.webp`,
    winTrophySecondUrl: `${THEME_BASE_URL}win_trophy_second.webp`,
    winTrophyThirdUrl: `${THEME_BASE_URL}win_trophy_third.webp`,
    winWinnerBgUrl: `${THEME_BASE_URL}win_winner_bg.webp`,
    winWinnerslistBgUrl: `${THEME_BASE_URL}win_winnerslist_bg.webp`,

    // Fail Mode
    failBackgroundUrl: `${THEME_BASE_URL}fail_background.webp`,
    failCountdownBgUrl: `${THEME_BASE_URL}fail_countdown_bg.webp`,
    failHeaderUrl: `${THEME_BASE_URL}fail_header.webp`,
    failWinnerBgUrl: `${THEME_BASE_URL}fail_winner_bg.webp`,
    failWinnerslistBgUrl: `${THEME_BASE_URL}fail_winnerslist_bg.webp`,

    // Ticket Panels
    ticketsNormalBgUrl: `${THEME_BASE_URL}tickets_normal_bg.webp`,
    ticketsNormalCompactBgUrl: `${THEME_BASE_URL}tickets_normal_compact_bg.webp`,
    ticketsGoldenBgUrl: `${THEME_BASE_URL}tickets_golden_bg.webp`,
    ticketsGoldenCompactBgUrl: `${THEME_BASE_URL}tickets_golden_compact_bg.webp`,

    // Countdown Glyphs
    countdownGlyph0Url: `${THEME_BASE_URL}countdown_glyph_0.webp`,
    countdownGlyph1Url: `${THEME_BASE_URL}countdown_glyph_1.webp`,
    countdownGlyph2Url: `${THEME_BASE_URL}countdown_glyph_2.webp`,
    countdownGlyph3Url: `${THEME_BASE_URL}countdown_glyph_3.webp`,
    countdownGlyph4Url: `${THEME_BASE_URL}countdown_glyph_4.webp`,
    countdownGlyph5Url: `${THEME_BASE_URL}countdown_glyph_5.webp`,
    countdownGlyph6Url: `${THEME_BASE_URL}countdown_glyph_6.webp`,
    countdownGlyph7Url: `${THEME_BASE_URL}countdown_glyph_7.webp`,
    countdownGlyph8Url: `${THEME_BASE_URL}countdown_glyph_8.webp`,
    countdownGlyph9Url: `${THEME_BASE_URL}countdown_glyph_9.webp`,
    countdownGlyphColonUrl: `${THEME_BASE_URL}countdown_glyph_colon.webp`,

    // Meta Assets
    metaScUrl: `${THEME_BASE_URL}meta_sc.webp`,
    metaGcUrl: `${THEME_BASE_URL}meta_gc.webp`,
    metaFreespinsUrl: `${THEME_BASE_URL}meta_freespins.webp`,
    prizeitemBgUrl: `${THEME_BASE_URL}prizeitem_bg.webp`,
    closeUrl: `${THEME_BASE_URL}close.webp`,
    helpUrl: `${THEME_BASE_URL}help.webp`,

    // Modal 9-Slice
    modalTlUrl: `${THEME_BASE_URL}modal-tl.webp`,
    modalTUrl: `${THEME_BASE_URL}modal-t.webp`,
    modalTrUrl: `${THEME_BASE_URL}modal-tr.webp`,
    modalLUrl: `${THEME_BASE_URL}modal-l.webp`,
    modalCUrl: `${THEME_BASE_URL}modal-c.webp`,
    modalRUrl: `${THEME_BASE_URL}modal-r.webp`,
    modalBlUrl: `${THEME_BASE_URL}modal-bl.webp`,
    modalBUrl: `${THEME_BASE_URL}modal-b.webp`,
    modalBrUrl: `${THEME_BASE_URL}modal-br.webp`,
    modalCloseUrl: `${THEME_BASE_URL}modal-close.webp`,

    // Particles
    particle1Url: `${THEME_BASE_URL}particle1.webp`,
    particle2Url: `${THEME_BASE_URL}particle2.webp`,
    particle3Url: `${THEME_BASE_URL}particle3.webp`,
  },
]
