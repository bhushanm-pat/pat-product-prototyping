/**
 * Icon names supported by the Icon component.
 * Separated from Icon.tsx for fast refresh compatibility.
 */

export const ICON_NAMES = [
  'eye',
  'sphere',
  'cog',
  'home',
  'image',
  'play',
  'pause',
  'pencil',
  'stop',
  'undo',
  'redo',
  'menu',
  'arrow-left',
  'arrow-right',
  'plus',
  'minus',
  'check',
  'cross',
  'warning',
  'info',
  'download',
  'copy',
  'chevron-left',
  'chevron-right',
  'chevron-up',
  'chevron-down',
  'sparkles',
  'crop',
  'clock',
  'search',
  'settings',
  'layers',
  'dice',
] as const

export type IconName = (typeof ICON_NAMES)[number]
