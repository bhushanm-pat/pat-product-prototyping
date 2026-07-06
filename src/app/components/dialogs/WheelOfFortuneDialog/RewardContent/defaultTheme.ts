/**
 * Default Rewards Theme - Production-faithful
 *
 * Default theme configuration for the result view.
 * Based on production theme patterns from:
 * frontend/patrianna-ui-features/packages/random-rewards/src/figma-wheel/themes/
 */

import type { RewardsTheme } from './types'

/**
 * Default rewards theme with PlayFame color scheme
 * Purple/gold/green colors matching the brand
 */
export const DEFAULT_REWARDS_THEME: RewardsTheme = {
  backgrounds: {
    // Highlight background for main prizes (GC + SC)
    highlight: {
      borderRadius: 16,
      backgroundFill: {
        type: 'gradient',
        gradient: {
          type: 'linear',
          rotation: 180,
          stops: [
            { color: 'rgba(147, 51, 234, 0.8)', position: 0 },
            { color: 'rgba(79, 70, 229, 0.9)', position: 1 },
          ],
        },
      },
      dropShadows: [{ x: 0, y: 4, blur: 20, spread: 0, color: 'rgba(147, 51, 234, 0.3)' }],
      stroke: {
        width: 1,
        color: 'rgba(196, 181, 253, 0.4)',
      },
    },
    // Default background for secondary prizes
    default: {
      borderRadius: 12,
      backgroundFill: {
        type: 'solid',
        color: 'rgba(30, 27, 75, 0.9)',
      },
      dropShadows: [{ x: 0, y: 2, blur: 10, spread: 0, color: 'rgba(0, 0, 0, 0.3)' }],
      stroke: {
        width: 1,
        color: 'rgba(139, 92, 246, 0.3)',
      },
    },
  },
  button: {
    stateStyles: {
      default: {
        frame: {
          borderRadius: 24,
          backgroundFill: {
            type: 'gradient',
            gradient: {
              type: 'linear',
              rotation: 180,
              stops: [
                { color: '#22c55e', position: 0 },
                { color: '#16a34a', position: 1 },
              ],
            },
          },
          dropShadows: [{ x: 0, y: 4, blur: 16, spread: 0, color: 'rgba(34, 197, 94, 0.4)' }],
          padding: { vertical: 16, horizontal: 40 },
        },
        text: {
          fontSize: 16,
          color: '#ffffff',
          fontWeight: 700,
        },
      },
      hover: {
        frame: {
          borderRadius: 24,
          backgroundFill: {
            type: 'gradient',
            gradient: {
              type: 'linear',
              rotation: 180,
              stops: [
                { color: '#4ade80', position: 0 },
                { color: '#22c55e', position: 1 },
              ],
            },
          },
          dropShadows: [{ x: 0, y: 6, blur: 20, spread: 0, color: 'rgba(34, 197, 94, 0.5)' }],
          padding: { vertical: 16, horizontal: 40 },
        },
        text: {
          fontSize: 16,
          color: '#ffffff',
          fontWeight: 700,
        },
      },
      active: {
        frame: {
          borderRadius: 24,
          backgroundFill: {
            type: 'gradient',
            gradient: {
              type: 'linear',
              rotation: 180,
              stops: [
                { color: '#16a34a', position: 0 },
                { color: '#15803d', position: 1 },
              ],
            },
          },
          dropShadows: [{ x: 0, y: 2, blur: 8, spread: 0, color: 'rgba(34, 197, 94, 0.3)' }],
          padding: { vertical: 16, horizontal: 40 },
        },
        text: {
          fontSize: 16,
          color: '#ffffff',
          fontWeight: 700,
        },
      },
      disabled: {
        frame: {
          borderRadius: 24,
          backgroundFill: {
            type: 'solid',
            color: '#6b7280',
          },
          padding: { vertical: 16, horizontal: 40 },
        },
        text: {
          fontSize: 16,
          color: '#9ca3af',
          fontWeight: 700,
        },
      },
    },
  },
  prizes: {
    texts: {
      // Gold Coins - golden yellow
      gcTitle: {
        fill: {
          type: 'solid',
          color: '#fbbf24',
        },
      },
      gcValue: {
        fill: {
          type: 'gradient',
          gradient: {
            type: 'linear',
            rotation: 180,
            stops: [
              { color: '#fde68a', position: 0 },
              { color: '#fbbf24', position: 1 },
            ],
          },
        },
      },
      // Sweepstake Coins - vibrant green
      scTitle: {
        fill: {
          type: 'solid',
          color: '#4ade80',
        },
      },
      scValue: {
        fill: {
          type: 'gradient',
          gradient: {
            type: 'linear',
            rotation: 180,
            stops: [
              { color: '#86efac', position: 0 },
              { color: '#4ade80', position: 1 },
            ],
          },
        },
      },
      // Free Spins - cyan/blue
      freeSpins: {
        fill: {
          type: 'solid',
          color: '#22d3ee',
        },
      },
      // XP - purple
      xp: {
        fill: {
          type: 'solid',
          color: '#a78bfa',
        },
      },
      // Plus sign - white
      plus: {
        fill: {
          type: 'solid',
          color: '#ffffff',
        },
      },
      // Purchase Offer - orange/gold
      purchase: {
        fill: {
          type: 'gradient',
          gradient: {
            type: 'linear',
            rotation: 180,
            stops: [
              { color: '#fcd34d', position: 0 },
              { color: '#f97316', position: 1 },
            ],
          },
        },
      },
      // No Win / Fail - muted gray
      fail: {
        fill: {
          type: 'solid',
          color: '#9ca3af',
        },
      },
    },
  },
}

/**
 * Alternative dark purple theme
 */
export const PURPLE_REWARDS_THEME: RewardsTheme = {
  ...DEFAULT_REWARDS_THEME,
  backgrounds: {
    highlight: {
      borderRadius: 16,
      backgroundFill: {
        type: 'gradient',
        gradient: {
          type: 'linear',
          rotation: 135,
          stops: [
            { color: 'rgba(168, 85, 247, 0.85)', position: 0 },
            { color: 'rgba(217, 70, 239, 0.85)', position: 1 },
          ],
        },
      },
      dropShadows: [{ x: 0, y: 4, blur: 24, spread: 0, color: 'rgba(168, 85, 247, 0.4)' }],
      stroke: {
        width: 2,
        color: 'rgba(233, 213, 255, 0.5)',
      },
    },
    default: {
      borderRadius: 12,
      backgroundFill: {
        type: 'solid',
        color: 'rgba(49, 10, 101, 0.95)',
      },
      dropShadows: [{ x: 0, y: 2, blur: 12, spread: 0, color: 'rgba(0, 0, 0, 0.4)' }],
      stroke: {
        width: 1,
        color: 'rgba(168, 85, 247, 0.4)',
      },
    },
  },
}
