/**
 * Segment Renderer Types
 *
 * Shared type definitions for SegmentRenderer and segmentGeometry.
 *
 * @module FigmaWheelDialog/segmentTypes
 */

import type { Prize } from '@/app/types/random-reward'

export interface SegmentContentLine {
  text: string
  type: 'label' | 'value'
}

export interface SegmentContentIcon {
  type: string
  iconUrl?: string
  prize?: Prize
}

export interface SegmentContent {
  lines: SegmentContentLine[]
  icons: (SegmentContentIcon | undefined)[]
  layout: 'text-only' | 'icon-text' | 'icon-only'
}

export interface TextSizingConfig {
  baseFontSize: number
  charWidthRatio: number
  iconSizeRatio: number
  gapRatio: number
  minScaleFactor: number
}

export interface LineSizing {
  fontSize: number
  lineHeight: number
  iconSize: number
}
