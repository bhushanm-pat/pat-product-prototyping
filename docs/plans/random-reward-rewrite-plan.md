# Random Reward Feature Rewrite Plan

## Executive Summary

The current random reward implementation is completely fabricated and doesn't match production. This document outlines the plan to rewrite it properly based on the actual production architecture from `@patrianna-ui-features/random-rewards` and `@patrianna-ui-external/wheel-of-fortune`.

---

## Current State (What's Wrong)

### Fabricated Components to Remove

| File | Issue |
|------|-------|
| `src/playfame/components/dialogs/RandomRewardDialog/` | Entirely fabricated - shows prize list before spin |
| `src/playfame/components/dialogs/RandomRewardDialog/RandomRewardPrizes.tsx` | Wrong concept - prizes shown on wheel, not as list |
| `src/playfame/randomreward-simulator/types.ts` | Wrong type definitions |
| `src/playfame/randomreward-simulator/constants.ts` | Wrong limits (1-12 should be 3-8) |
| `src/playfame/data/randomRewardThemes.ts` | "Mystery Box" themes that don't exist |
| `src/playfame/data/randomRewardsData.json` | Wrong data shape |
| `src/playfame/types/randomreward.d.ts` | Doesn't match production API |

### Hardcoded Styles to Fix

| File | Lines | Issue |
|------|-------|-------|
| `src/demo-ui/components/sections/RandomRewardsSection.tsx` | 58, 68, 92 | `text-gray-400` → `text-[var(--text-tertiary)]` |
| `src/demo-ui/components/sections/randomreward-simulator/PrizePreview.tsx` | 23-30, 59 | Hardcoded Tailwind colors in `PRIZE_COLORS` |

---

## Production Architecture Reference

### 1. Data Flow

```
Backend assigns random reward
        ↓
MiniGameRewardsInfo received via WebSocket/API
        ↓
PlacementPopup shown ("A surprise reward awaits!")
        ↓
User clicks "Open"
        ↓
WheelDialog opens with wheel showing prize segments
        ↓
User clicks "Spin"
        ↓
Wheel spins to pre-determined winIndex
        ↓
CelebrationDialog shows won prize
        ↓
Prize claimed
```

### 2. Production Types (from OpenAPI)

```typescript
// MiniGameRewardsInfo - the main random reward type
type MiniGameRewardsInfo = {
  code: string                    // Unique reward instance ID
  status: 'assigned' | 'completed' | 'expired' | 'retracted'
  displayName: string
  shortDisplayName: string        // For inbox notifications
  iconSmallClosed: string
  iconLargeClosed: string
  iconSmallOpen: string
  iconLargeOpen: string
  timeLimited: boolean
  termUrl: string
  displayTagline: string
  
  placementTypes: {               // Where reward can be shown
    code: string
    featureKey: string
  }[]
  
  gameType: {                     // Mini-game type
    code: string
    featureKey: string            // e.g., 'wheel_of_fortune'
  }
  
  prizeTable: {
    code: string
    items: PrizeTableItem[]       // 3-8 items for wheel segments
  }
  
  winningItemIndex: number        // Pre-determined winner
  requestId: string
  sourceReference?: string
  theme?: string
  themeData?: MiniGameThemeInfo   // Theme customization
  
  createdAt: number               // Unix timestamp ms
  expiresAt: number               // Unix timestamp ms
}

// Prize table item (wheel segment)
type PrizeTableItem = {
  code: string
  name: string
  rank: number                    // Order on wheel (0-7)
  probability: number             // Not used client-side
  prizes: Prize[]                 // Actual prize(s) for this segment
}

// Prize types
type Prize = 
  | { featureKey: 'gc'; data: { gcAmount: number } }
  | { featureKey: 'sc'; data: { scAmount: number } }
  | { featureKey: 'free_spin'; data: { freeSpinsPrizeInfo: {...} } }
  | { featureKey: 'purchase_offer'; data: { purchaseOfferInfo: {...} } }
  | { featureKey: 'no_win' }
  | { featureKey: 'xp_variant'; data: { xpAmount: number; ... } }
```

### 3. Wheel Component API

```typescript
// WheelContainer from @patrianna-ui-external/wheel-of-fortune
interface WheelContainerProps {
  // Required
  wheelData: WheelSegment[]      // Array of 3-8 segments
  winIndex: number               // Which segment wins (0-based)
  
  // Optional
  wheelIcons?: Record<string, { src: string; w: number; h: number }>
  celebrationSrcSet?: string[]
  rewardContentConfig?: {
    title: string
    content: string[][]
  }
  onSpinEnd?: () => void
  
  // Theme
  wheelTheme?: WheelThemeConfig
  wheelConfig?: {
    button: { font: string; text: string; stroke: number }
    content: { font: string }
  }
}

// Each segment can have text and optional icon key
type WheelSegment = [string] | [string, string]
// Examples:
// ['SC 50']                    - just text
// ['5%', 'purchase_offer']     - text + icon key
// ['GC 1K', 'gc']              - text + icon key
```

---

## Implementation Plan

### Phase 1: Clean Up (Delete Fabricated Code)

**Files to Delete:**
```
src/playfame/components/dialogs/RandomRewardDialog/
  ├── RandomRewardDialog.tsx      ← DELETE
  ├── RandomRewardPrizes.tsx      ← DELETE
  └── index.ts                    ← DELETE

src/playfame/styles/dialogs/
  └── random-reward-dialog.css    ← DELETE (if exists)
```

**Files to Heavily Modify:**
```
src/playfame/components/dialogs/GlobalDialogs.tsx
  → Remove RandomRewardDialog import and rendering
  → Will add new components later

src/playfame/stores/index.ts
  → Review random reward exports
```

### Phase 2: Create Correct Types

**New File: `src/playfame/types/random-reward.ts`**

```typescript
/**
 * Random Reward Types
 * 
 * Matches production MiniGameRewardsInfo from 
 * @patrianna-ui-features/random-rewards OpenAPI types.
 */

export type RandomRewardStatus = 'assigned' | 'completed' | 'expired' | 'retracted'

export type PrizeFeatureKey = 
  | 'gc' 
  | 'sc' 
  | 'free_spin' 
  | 'purchase_offer' 
  | 'no_win' 
  | 'xp_variant'

export interface Prize {
  code: string
  featureKey: PrizeFeatureKey
  data?: {
    gcAmount?: number
    scAmount?: number
    freeSpinsPrizeInfo?: {
      bonusCode: string
      productCode: string
      provider?: string
      count: number
    }
    purchaseOfferInfo?: {
      offerTemplateCode: string
      discount: number
    }
    xpAmount?: number
  }
}

export interface PrizeTableItem {
  code: string
  name: string
  rank: number
  probability: number
  prizes: Prize[]
}

export interface PrizeTable {
  code: string
  items: PrizeTableItem[]  // 3-8 items
}

export interface RandomReward {
  code: string
  status: RandomRewardStatus
  displayName: string
  shortDisplayName: string
  iconSmallClosed: string
  iconLargeClosed: string
  iconSmallOpen: string
  iconLargeOpen: string
  timeLimited: boolean
  termUrl: string
  displayTagline: string
  
  placementTypes: Array<{
    code: string
    featureKey: string
  }>
  
  gameType: {
    code: string
    featureKey: string  // 'wheel_of_fortune'
  }
  
  prizeTable: PrizeTable
  winningItemIndex: number
  
  requestId: string
  sourceReference?: string
  theme?: string
  
  createdAt: number
  expiresAt: number
}
```

### Phase 3: Create Wheel Component

**New File: `src/playfame/components/dialogs/WheelOfFortuneDialog/WheelOfFortuneDialog.tsx`**

This will be a mock of the production wheel that:
1. Renders a visual wheel with segments from `prizeTable.items`
2. Has a "Spin" button
3. Animates to `winningItemIndex`
4. Shows celebration with won prize
5. Calls `onComplete` callback

### Phase 4: Create Placement Popup

**New File: `src/playfame/components/dialogs/RandomRewardPlacement/RandomRewardPlacement.tsx`**

A simple popup that shows:
- Title: "A Surprise Reward Awaits!"
- Image: `iconLargeClosed`
- Button: "Open" → opens WheelOfFortuneDialog

### Phase 5: Update Store

**Rewrite: `src/playfame/stores/useRandomRewardStore.ts`**

```typescript
interface RandomRewardState {
  // Available rewards from "backend"
  rewards: Map<string, RandomReward>
  
  // UI state
  placementRewardId: string | null   // Show placement popup
  wheelRewardId: string | null       // Show wheel dialog
  celebrationRewardId: string | null // Show celebration
  
  // Spin state
  isSpinning: boolean
}

interface RandomRewardActions {
  // Simulate backend assigning a reward
  assignReward: (reward: RandomReward) => void
  
  // User interactions
  openPlacement: (rewardId: string) => void
  closePlacement: () => void
  
  openWheel: (rewardId: string) => void
  closeWheel: () => void
  
  startSpin: (rewardId: string) => void
  completeSpin: (rewardId: string) => void
  
  // Claim and cleanup
  claimReward: (rewardId: string) => void
}
```

### Phase 6: Update Constants

**Fix: `src/playfame/randomreward-simulator/constants.ts`**

```typescript
/** Minimum number of wheel segments */
export const MIN_PRIZE_TABLE_ITEMS = 3

/** Maximum number of wheel segments */
export const MAX_PRIZE_TABLE_ITEMS = 8
```

### Phase 7: Fix Hardcoded Styles

**Fix: `src/demo-ui/components/sections/RandomRewardsSection.tsx`**

```diff
- <label className="text-xs text-gray-400">Theme</label>
+ <label className="text-xs text-[var(--text-tertiary)]">Theme</label>
```

**Fix: `src/demo-ui/components/sections/randomreward-simulator/PrizePreview.tsx`**

Replace hardcoded `PRIZE_COLORS` with theme-aware colors or CSS custom properties.

### Phase 8: Update Demo UI

Rewrite the Random Reward simulator controls to match the new architecture:

1. **Theme selector** → Select from available wheel themes
2. **Prize table editor** → Configure 3-8 segments
3. **Win index selector** → Choose which segment wins
4. **Simulation controls** → Trigger placement → wheel → celebration flow

---

## File Structure After Rewrite

```
src/playfame/
├── components/dialogs/
│   ├── RandomRewardPlacement/
│   │   ├── RandomRewardPlacement.tsx
│   │   └── index.ts
│   ├── WheelOfFortuneDialog/
│   │   ├── WheelOfFortuneDialog.tsx
│   │   ├── Wheel.tsx              # Canvas-based wheel
│   │   ├── WheelSegment.tsx       # Individual segment
│   │   ├── CelebrationOverlay.tsx # Win celebration
│   │   └── index.ts
│   └── GlobalDialogs.tsx          # Updated
│
├── stores/
│   └── useRandomRewardStore.ts    # Rewritten
│
├── types/
│   └── random-reward.ts           # New, correct types
│
├── randomreward-simulator/
│   ├── types.ts                   # Updated
│   ├── constants.ts               # Fixed (3-8 items)
│   └── stores/
│       └── useRandomRewardRegistry.ts
│
└── data/
    └── mockRandomRewards.ts       # Sample rewards with correct shape

src/demo-ui/components/sections/
├── RandomRewardsSection.tsx       # Fixed styles
└── randomreward-simulator/
    ├── RandomRewardSimulatorSection.tsx
    ├── WheelSegmentEditor.tsx     # New - edit wheel segments
    ├── PrizeTableEditor.tsx       # Renamed from PrizeConfigList
    └── ...                        # Fixed styles
```

---

## Migration Checklist

- [ ] **Phase 1:** Delete fabricated dialog components
- [ ] **Phase 2:** Create correct types matching production
- [ ] **Phase 3:** Implement WheelOfFortuneDialog with canvas wheel
- [ ] **Phase 4:** Implement RandomRewardPlacement popup
- [ ] **Phase 5:** Rewrite store with correct state model
- [ ] **Phase 6:** Fix constants (MIN=3, MAX=8)
- [ ] **Phase 7:** Fix hardcoded styles in demo UI
- [ ] **Phase 8:** Update demo UI controls

---

## Testing Criteria

1. **Flow Test:** Placement popup → Wheel dialog → Spin → Celebration
2. **Wheel Rendering:** 3-8 segments render correctly with labels/icons
3. **Spin Animation:** Wheel spins and lands on `winningItemIndex`
4. **Prize Display:** Correct prize shown in celebration
5. **Theme Support:** Wheel colors configurable via theme
6. **Demo Controls:** Can create rewards with 3-8 segments, set win index

---

## References

- Production package: `@patrianna-ui-features/random-rewards`
- Wheel component: `@patrianna-ui-external/wheel-of-fortune`
- API types: `frontend/patrianna-ui-features/packages/random-rewards/open-api-types/`
- PlayFame config: `frontend/b2-playfame-ui/src/features/random-rewards/`

