/**
 * Popup open/close style metadata and per-style intensity groups.
 *
 * The intensity groups bundle force, duration, and reveal trigger tuned per
 * style (adapted from the modal-open reference demo presets). Selecting a
 * group in the editor applies all three values; the sliders stay free-form.
 */

import type { PopupOpenStyle } from './types'

/** Human-readable labels for each popup open style. */
export const POPUP_OPEN_STYLE_LABELS: Record<PopupOpenStyle, string> = {
  none: 'None',
  'fly-in': 'Fly In',
  'bubble-pop': 'Bubble Pop',
  'slam-down': 'Slam Down',
  slingshot: 'Slingshot',
  'card-deal': 'Card Deal',
  'charge-burst': 'Charge Burst',
}

/** Display order for the style selector. */
export const POPUP_OPEN_STYLE_ORDER: readonly PopupOpenStyle[] = [
  'none',
  'fly-in',
  'bubble-pop',
  'slam-down',
  'slingshot',
  'card-deal',
  'charge-burst',
]

/** Style selector options in display order. */
export const POPUP_OPEN_STYLE_OPTIONS: { value: PopupOpenStyle; label: string }[] = POPUP_OPEN_STYLE_ORDER.map(
  (value) => ({ value, label: POPUP_OPEN_STYLE_LABELS[value] }),
)

/** One intensity group: bundled force, duration, and reveal trigger. */
export interface PopupOpenIntensityGroup {
  id: string
  label: string
  /** Impact intensity (0-1). */
  intensity: number
  /** Open duration in ms. */
  durationMs: number
  /** Content reveal trigger, percent of open duration (0-100). */
  contentRevealAt: number
}

type AnimatedPopupOpenStyle = Exclude<PopupOpenStyle, 'none'>

/**
 * Per-style intensity groups. Durations and reveal points differ per style
 * because each motion reads best at its own tempo.
 */
export const POPUP_OPEN_INTENSITY_GROUPS: Record<AnimatedPopupOpenStyle, readonly PopupOpenIntensityGroup[]> = {
  'fly-in': [
    { id: 'feather', label: 'Feather', intensity: 0.02, durationMs: 1200, contentRevealAt: 40 },
    { id: 'soft', label: 'Soft', intensity: 0.1, durationMs: 900, contentRevealAt: 50 },
    { id: 'hard', label: 'Hard', intensity: 0.6, durationMs: 520, contentRevealAt: 65 },
    { id: 'extreme', label: 'Extreme', intensity: 1.0, durationMs: 400, contentRevealAt: 72 },
  ],
  'bubble-pop': [
    { id: 'feather', label: 'Feather', intensity: 0.02, durationMs: 1200, contentRevealAt: 35 },
    { id: 'soft', label: 'Soft', intensity: 0.1, durationMs: 900, contentRevealAt: 45 },
    { id: 'hard', label: 'Hard', intensity: 0.6, durationMs: 550, contentRevealAt: 55 },
    { id: 'extreme', label: 'Extreme', intensity: 1.0, durationMs: 420, contentRevealAt: 60 },
  ],
  'slam-down': [
    { id: 'feather', label: 'Feather', intensity: 0.02, durationMs: 1000, contentRevealAt: 10 },
    { id: 'soft', label: 'Soft', intensity: 0.1, durationMs: 800, contentRevealAt: 50 },
    { id: 'hard', label: 'Hard', intensity: 0.6, durationMs: 550, contentRevealAt: 55 },
    { id: 'extreme', label: 'Extreme', intensity: 1.0, durationMs: 450, contentRevealAt: 60 },
  ],
  // Reveal triggers sit on the whip's apex beat (apexT = 0.72 - 0.10 * force):
  // the content blooms exactly as the whip cracks into place. The slower
  // feather/soft groups reveal a touch earlier so the bloom rides the final
  // approach instead of trailing a long settle.
  slingshot: [
    { id: 'feather', label: 'Feather', intensity: 0.02, durationMs: 1300, contentRevealAt: 55 },
    { id: 'soft', label: 'Soft', intensity: 0.1, durationMs: 950, contentRevealAt: 62 },
    { id: 'hard', label: 'Hard', intensity: 0.6, durationMs: 600, contentRevealAt: 66 },
    { id: 'extreme', label: 'Extreme', intensity: 1.0, durationMs: 450, contentRevealAt: 62 },
  ],
  // Reveal triggers sit on the touch-down beat (0.62 - 0.10 * force of the
  // open duration): the card turns face-up the moment its spin ends and it
  // lands on the felt, skidding the last stretch already revealed.
  'card-deal': [
    { id: 'feather', label: 'Feather', intensity: 0.02, durationMs: 1100, contentRevealAt: 62 },
    { id: 'soft', label: 'Soft', intensity: 0.1, durationMs: 850, contentRevealAt: 61 },
    { id: 'hard', label: 'Hard', intensity: 0.6, durationMs: 550, contentRevealAt: 56 },
    { id: 'extreme', label: 'Extreme', intensity: 1.0, durationMs: 420, contentRevealAt: 52 },
  ],
  // Reveal triggers sit on the burst-arrival apex (0.55 - 0.05 * force of the
  // open duration): the content explodes into view the moment the popup
  // lands, with the elastic ricochet playing as follow-through behind it.
  // Feather keeps a long duration so the charge vibration reads as drama.
  'charge-burst': [
    { id: 'feather', label: 'Feather', intensity: 0.02, durationMs: 1400, contentRevealAt: 55 },
    { id: 'soft', label: 'Soft', intensity: 0.1, durationMs: 1000, contentRevealAt: 54 },
    { id: 'hard', label: 'Hard', intensity: 0.6, durationMs: 650, contentRevealAt: 52 },
    { id: 'extreme', label: 'Extreme', intensity: 1.0, durationMs: 500, contentRevealAt: 50 },
  ],
}

/** Returns the intensity groups for a style, or an empty list for 'none'. */
export function getPopupOpenIntensityGroups(style: PopupOpenStyle): readonly PopupOpenIntensityGroup[] {
  if (style === 'none') return []
  return POPUP_OPEN_INTENSITY_GROUPS[style]
}
