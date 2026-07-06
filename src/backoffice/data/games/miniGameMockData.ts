/**
 * Backoffice Mock Data — Mini Games
 * Mini game types, themes, theme details, and placement types for Random Reward configuration
 */

import type { MiniGameTheme, MiniGameThemeDetail, MiniGameType, PlacementType } from '../types'

// Mini Game Types dropdown options
// Mini Game Types - actual values from production backend
// Feature keys: figma_wheel (current), mini_game_wheel_v1 (legacy)
export const miniGameTypes: MiniGameType[] = [
  { id: 1, code: 'figma_wheel', name: 'Figma Wheel', featureKey: 'figma_wheel' },
  { id: 2, code: 'mini_game_wheel_v1', name: 'Mini Wheel V1', featureKey: 'mini_game_wheel_v1' },
]

// Mini Game Themes dropdown options (filtered by miniGameTypeId)
// Themes are brand-specific and associated with figma_wheel type
export const miniGameThemes: MiniGameTheme[] = [
  { id: 1, code: 'default', name: 'Default', miniGameTypeId: 1 },
  { id: 2, code: 'vip_gold_wheel', name: 'VIP Gold Wheel', miniGameTypeId: 1 },
  { id: 3, code: 'holiday_wheel', name: 'Holiday Wheel', miniGameTypeId: 1 },
  { id: 4, code: 'new_year_wheel', name: 'New Year Wheel', miniGameTypeId: 1 },
]

// Detailed Mini Game Theme data - includes all Figma Wheel configuration
// From: GetRandomRewardBrandMiniGameThemeDetailsV2.sql
export const miniGameThemeDetails: MiniGameThemeDetail[] = [
  {
    id: 1,
    code: 'default',
    name: 'Default',
    featureKey: 'default',
    miniGameTypeId: 1,
    miniGameTypeFeatureKey: 'figma_wheel',
    version: 1,
    createdAt: '2024-06-01T00:00:00Z',
    modifiedAt: '2024-12-15T10:00:00Z',
    figmaWheelThemeId: 1,
    figmaWheelThemeJson: JSON.stringify({
      frameSize: { width: 375, height: 667 },
      buttonSpin: { x: 187, y: 520, width: 120, height: 48 },
      center: { x: 187, y: 280 },
      segments: 8,
      colors: ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F'],
    }),
    figmaWheelBackgroundImage: 'https://cdn.example.com/themes/default/bg.png',
    figmaWheelHeaderActiveImage: 'https://cdn.example.com/themes/default/header-active.png',
    figmaWheelHeaderSuccessImage: 'https://cdn.example.com/themes/default/header-success.png',
    figmaWheelHeaderFailImage: 'https://cdn.example.com/themes/default/header-fail.png',
    figmaWheelWheelBgImage: 'https://cdn.example.com/themes/default/wheel-bg.png',
    figmaWheelWheelTop1Image: 'https://cdn.example.com/themes/default/wheel-top1.png',
    figmaWheelWheelTop2Image: 'https://cdn.example.com/themes/default/wheel-top2.png',
    figmaWheelButtonSpinDefaultImage: 'https://cdn.example.com/themes/default/btn-spin.png',
    figmaWheelButtonSpinSpinningImage: 'https://cdn.example.com/themes/default/btn-spinning.png',
    figmaWheelPointerImage: 'https://cdn.example.com/themes/default/pointer.png',
    figmaWheelPurchaseIconImage: 'https://cdn.example.com/themes/default/icon-purchase.png',
    figmaWheelGcIconImage: 'https://cdn.example.com/themes/default/icon-gc.png',
    figmaWheelScIconImage: 'https://cdn.example.com/themes/default/icon-sc.png',
    detailsJson: null,
  },
  {
    id: 2,
    code: 'vip_gold_wheel',
    name: 'VIP Gold Wheel',
    featureKey: 'vip_gold_wheel',
    miniGameTypeId: 1,
    miniGameTypeFeatureKey: 'figma_wheel',
    version: 2,
    createdAt: '2024-08-15T00:00:00Z',
    modifiedAt: '2025-01-02T14:30:00Z',
    figmaWheelThemeId: 2,
    figmaWheelThemeJson: JSON.stringify({
      frameSize: { width: 375, height: 667 },
      buttonSpin: { x: 187, y: 520, width: 140, height: 52 },
      center: { x: 187, y: 280 },
      segments: 8,
      colors: ['#FFD700', '#DAA520', '#B8860B', '#FFD700', '#DAA520', '#B8860B', '#FFD700', '#DAA520'],
    }),
    figmaWheelBackgroundImage: 'https://cdn.example.com/themes/vip-gold/bg.png',
    figmaWheelHeaderActiveImage: 'https://cdn.example.com/themes/vip-gold/header-active.png',
    figmaWheelHeaderSuccessImage: 'https://cdn.example.com/themes/vip-gold/header-success.png',
    figmaWheelHeaderFailImage: 'https://cdn.example.com/themes/vip-gold/header-fail.png',
    figmaWheelWheelBgImage: 'https://cdn.example.com/themes/vip-gold/wheel-bg.png',
    figmaWheelWheelTop1Image: 'https://cdn.example.com/themes/vip-gold/wheel-top1.png',
    figmaWheelWheelTop2Image: 'https://cdn.example.com/themes/vip-gold/wheel-top2.png',
    figmaWheelButtonSpinDefaultImage: 'https://cdn.example.com/themes/vip-gold/btn-spin.png',
    figmaWheelButtonSpinSpinningImage: 'https://cdn.example.com/themes/vip-gold/btn-spinning.png',
    figmaWheelPointerImage: 'https://cdn.example.com/themes/vip-gold/pointer.png',
    figmaWheelPurchaseIconImage: 'https://cdn.example.com/themes/vip-gold/icon-purchase.png',
    figmaWheelGcIconImage: 'https://cdn.example.com/themes/vip-gold/icon-gc.png',
    figmaWheelScIconImage: 'https://cdn.example.com/themes/vip-gold/icon-sc.png',
    detailsJson: null,
  },
  {
    id: 3,
    code: 'holiday_wheel',
    name: 'Holiday Wheel',
    featureKey: 'holiday_wheel',
    miniGameTypeId: 1,
    miniGameTypeFeatureKey: 'figma_wheel',
    version: 1,
    createdAt: '2024-11-20T00:00:00Z',
    modifiedAt: '2024-12-20T09:00:00Z',
    figmaWheelThemeId: 3,
    figmaWheelThemeJson: JSON.stringify({
      frameSize: { width: 375, height: 667 },
      buttonSpin: { x: 187, y: 520, width: 120, height: 48 },
      center: { x: 187, y: 280 },
      segments: 8,
      colors: ['#C41E3A', '#228B22', '#C41E3A', '#228B22', '#C41E3A', '#228B22', '#C41E3A', '#228B22'],
    }),
    figmaWheelBackgroundImage: 'https://cdn.example.com/themes/holiday/bg.png',
    figmaWheelHeaderActiveImage: 'https://cdn.example.com/themes/holiday/header-active.png',
    figmaWheelHeaderSuccessImage: 'https://cdn.example.com/themes/holiday/header-success.png',
    figmaWheelHeaderFailImage: 'https://cdn.example.com/themes/holiday/header-fail.png',
    figmaWheelWheelBgImage: 'https://cdn.example.com/themes/holiday/wheel-bg.png',
    figmaWheelWheelTop1Image: 'https://cdn.example.com/themes/holiday/wheel-top1.png',
    figmaWheelWheelTop2Image: 'https://cdn.example.com/themes/holiday/wheel-top2.png',
    figmaWheelButtonSpinDefaultImage: 'https://cdn.example.com/themes/holiday/btn-spin.png',
    figmaWheelButtonSpinSpinningImage: 'https://cdn.example.com/themes/holiday/btn-spinning.png',
    figmaWheelPointerImage: 'https://cdn.example.com/themes/holiday/pointer.png',
    figmaWheelPurchaseIconImage: 'https://cdn.example.com/themes/holiday/icon-purchase.png',
    figmaWheelGcIconImage: 'https://cdn.example.com/themes/holiday/icon-gc.png',
    figmaWheelScIconImage: 'https://cdn.example.com/themes/holiday/icon-sc.png',
    detailsJson: null,
  },
  {
    id: 4,
    code: 'new_year_wheel',
    name: 'New Year Wheel',
    featureKey: 'new_year_wheel',
    miniGameTypeId: 1,
    miniGameTypeFeatureKey: 'figma_wheel',
    version: 1,
    createdAt: '2024-12-28T00:00:00Z',
    modifiedAt: '2025-01-01T00:00:00Z',
    figmaWheelThemeId: 4,
    figmaWheelThemeJson: JSON.stringify({
      frameSize: { width: 375, height: 667 },
      buttonSpin: { x: 187, y: 520, width: 120, height: 48 },
      center: { x: 187, y: 280 },
      segments: 12,
      colors: [
        '#0F3460',
        '#E94560',
        '#FFD700',
        '#0F3460',
        '#E94560',
        '#FFD700',
        '#0F3460',
        '#E94560',
        '#FFD700',
        '#0F3460',
        '#E94560',
        '#FFD700',
      ],
    }),
    figmaWheelBackgroundImage: 'https://cdn.example.com/themes/new-year/bg.png',
    figmaWheelHeaderActiveImage: 'https://cdn.example.com/themes/new-year/header-active.png',
    figmaWheelHeaderSuccessImage: 'https://cdn.example.com/themes/new-year/header-success.png',
    figmaWheelHeaderFailImage: 'https://cdn.example.com/themes/new-year/header-fail.png',
    figmaWheelWheelBgImage: 'https://cdn.example.com/themes/new-year/wheel-bg.png',
    figmaWheelWheelTop1Image: 'https://cdn.example.com/themes/new-year/wheel-top1.png',
    figmaWheelWheelTop2Image: 'https://cdn.example.com/themes/new-year/wheel-top2.png',
    figmaWheelButtonSpinDefaultImage: 'https://cdn.example.com/themes/new-year/btn-spin.png',
    figmaWheelButtonSpinSpinningImage: 'https://cdn.example.com/themes/new-year/btn-spinning.png',
    figmaWheelPointerImage: 'https://cdn.example.com/themes/new-year/pointer.png',
    figmaWheelPurchaseIconImage: 'https://cdn.example.com/themes/new-year/icon-purchase.png',
    figmaWheelGcIconImage: 'https://cdn.example.com/themes/new-year/icon-gc.png',
    figmaWheelScIconImage: 'https://cdn.example.com/themes/new-year/icon-sc.png',
    detailsJson: null,
  },
]

// Placement Types multiselect options - actual values from PlacementTemplateTypeSpec enum
// See: backend/engagement-crm-service/quest/server/server-model/.../PlacementTemplateTypeSpec.java
export const placementTypes: PlacementType[] = [
  { id: 1, code: 'home_icon', name: 'Home Icon' },
  { id: 2, code: 'home_center_stage', name: 'Home Center Stage' },
  { id: 3, code: 'inbox_notification', name: 'Inbox Notification' },
  { id: 4, code: 'in_game_icon', name: 'In Game Icon' },
  { id: 5, code: 'in_game_header_widget', name: 'In Game Header Widget' },
  { id: 6, code: 'pop_up', name: 'Pop Up' },
]

/** Get themes for a mini game type */
export function getThemesForMiniGameType(miniGameTypeId: number): MiniGameTheme[] {
  return miniGameThemes.filter((t) => t.miniGameTypeId === miniGameTypeId)
}

/** Get theme details for a mini game type */
export function getThemeDetailsForMiniGameType(miniGameTypeId: number): MiniGameThemeDetail[] {
  return miniGameThemeDetails.filter((t) => t.miniGameTypeId === miniGameTypeId)
}

/** Get theme detail by feature key */
export function getThemeDetailByFeatureKey(featureKey: string): MiniGameThemeDetail | undefined {
  return miniGameThemeDetails.find((t) => t.featureKey === featureKey)
}
