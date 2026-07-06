# Figma Lottery Dialog Refactoring Plan (v2 - Reuse-Focused)

## Executive Summary

Add **FigmaLotteryDialog** as the third figma-themed feature, **reusing existing infrastructure** from FigmaQuestDialog and FigmaWheelDialog. Only 4 lottery-specific renderers need to be created.

**Key Insight:** The Figma plugin preview already implements all lottery UI - it's our exact specification.

**Theme Source:** `public/assets/lottery-theme.zip`

---

## 1. What Already Exists (100% REUSE)

### 1.1 From FigmaQuestDialog/FigmaWheelDialog

| Component | Source | Notes |
|-----------|--------|-------|
| ZIP extraction pattern | `FigmaQuestDialog/lib/utils/zipExtractor.ts` | Same pattern, different JSON fields |
| `convertFillToCSS()` | `FigmaQuestDialog/lib/utils/utils.ts` | Pure function, no changes needed |
| `convertShadowsToCSS()` | `FigmaQuestDialog/lib/utils/utils.ts` | Pure function, no changes needed |
| Scale calculation | `FigmaQuestDialog/lib/utils/utils.ts` | `calculateQuestlineScale()` → rename to generic |
| ButtonRenderer | `FigmaQuestDialog/lib/components/renderers/ButtonRenderer.tsx` | **Identical button structure in lottery theme** |
| BackgroundRenderer | `FigmaWheelDialog/lib/components/renderers/BackgroundRenderer.tsx` | Simple image renderer |
| Motion animation wrapping | Both dialogs | Same `<m.div>` + variants pattern |
| Modal component | `@/playfame/components/ui/Modal` | Already shared |
| Base types (Fill, Gradient, DropShadow) | `FigmaQuestDialog/lib/types.ts` | Extract to shared |

### 1.2 From Figma Plugin Preview (Implementation Specification)

**These files ARE the implementation spec - port the logic directly:**

| Lottery Element | Source File | What It Does |
|-----------------|-------------|--------------|
| **CountdownRenderer** | `figma-questline-exporter/src/ui/features/lottery/components/CountdownPreview.tsx` | Glyph-based bitmap font timer |
| **DrawSlotMachineRenderer** | `figma-questline-exporter/src/ui/features/lottery/components/DrawPreview.tsx` | 3-reel slot animation with physics |
| **TicketPanelRenderer** | `figma-questline-exporter/src/ui/features/lottery/components/TicketPanelPreview.tsx` | Count + progress bar |
| Text styling | `figma-questline-exporter/src/ui/shared/components/TextPreview.tsx` | Gradient text, strokes, shadows |

---

## 2. What's New (Lottery-Specific Only)

### 2.1 New Renderers to Create (4 total)

```
FigmaLotteryDialog/lib/components/renderers/
├── CountdownRenderer.tsx         # Port from CountdownPreview.tsx
├── DrawSlotMachineRenderer.tsx   # Port from DrawPreview.tsx
├── TicketPanelRenderer.tsx       # Port from TicketPanelPreview.tsx
└── WinnersListRenderer.tsx       # New (simple list with template row)
```

### 2.2 New Types (Lottery-Specific)

```typescript
// Types specific to lottery theme (positions_full.json structure)
interface LotteryExport {
  lotteryId: string
  frameSize: { width: number; height: number }
  modes: {
    active: LotteryModeActive
    draw: LotteryModeDraw
    win: LotteryModeWin
    fail: LotteryModeFail
  }
  countdownGlyphs: Record<string, string>  // '0'-'9', ':'
  drawGlyphs: Record<string, string>       // 'default', 'first', 'second', 'third'
}
```

---

## 3. Implementation Plan

### Phase 1: Extract Shared Code (Optional but Recommended)

Create `src/playfame/components/dialogs/shared/` with:
- `lib/utils/styleConverters.ts` - from Quest utils.ts
- `lib/utils/scaleUtils.ts` - scale calculation helpers
- `lib/types/figmaTypes.ts` - Fill, Gradient, DropShadow, etc.

**Alternative:** Just import directly from FigmaQuestDialog/lib for now, refactor later.

### Phase 2: Create FigmaLotteryDialog Structure

```
FigmaLotteryDialog/
├── FigmaLotteryDialog.tsx        # Copy pattern from FigmaWheelDialog
├── lib/
│   ├── types.ts                  # LotteryExport + mode types
│   ├── index.ts
│   ├── utils/
│   │   └── zipExtractor.ts       # Copy pattern, parse lottery JSON
│   ├── hooks/
│   │   └── useDrawAnimation.ts   # Port from DrawPreview.tsx
│   └── components/
│       ├── LotteryViewer.tsx     # Copy pattern from QuestlineViewer
│       └── renderers/
│           ├── CountdownRenderer.tsx
│           ├── DrawSlotMachineRenderer.tsx
│           ├── TicketPanelRenderer.tsx
│           └── WinnersListRenderer.tsx
```

### Phase 3: Port Renderers from Figma Plugin

#### 3.1 CountdownRenderer (from CountdownPreview.tsx)

**Source:** Lines 82-150 of CountdownPreview.tsx

**Key Logic:**
```typescript
// Convert seconds to character array
function formatTimeToChars(totalSeconds: number): string[] {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  return [
    ...String(hours).padStart(2, '0'),
    ':',
    ...String(minutes).padStart(2, '0'),
    ':',
    ...String(seconds).padStart(2, '0')
  ]
}

// Render each slot with glyph image
{slots.map((slot, i) => (
  <img
    key={i}
    src={glyphUrls[chars[i]]}
    style={{
      position: 'absolute',
      left: (slot.x - slot.width / 2) * scale,
      top: (slot.y - slot.height / 2) * scale,
      width: slot.width * scale,
      height: slot.height * scale,
    }}
  />
))}
```

#### 3.2 DrawSlotMachineRenderer (from DrawPreview.tsx)

**Source:** Lines 282-527 of DrawPreview.tsx

**Key Logic:**
- 3 reels with vertical scrolling
- `requestAnimationFrame()` animation loop
- Physics: velocity, deceleration, snap-to-target
- Sequential stopping: left → middle (+400ms) → right (+800ms)
- Motion blur during spin

**Port the entire animation state machine:**
```typescript
interface ReelState {
  offset: number
  velocity: number
  isSpinning: boolean
  targetIndex: number | null
  isDecelerating: boolean
}
```

#### 3.3 TicketPanelRenderer (from TicketPanelPreview.tsx)

**Source:** Lines 47-226 of TicketPanelPreview.tsx

**Key Logic:**
- Background image
- Count text (use shared TextRenderer or inline)
- Next text
- Progress bar: track + thumb (width = progress × track width)

#### 3.4 WinnersListRenderer (New)

**Based on theme structure:**
- Container with scroll area
- Header background image ("TOP WINNERS")
- Map winners → render each with:
  - Row background image
  - Rank text (position)
  - Name text
  - Prize text
- Highlight current user's row

---

## 4. View ↔ Mode Mapping

| Dialog View | Theme Mode | Elements |
|-------------|------------|----------|
| **Active** | `active` | background, countdown, prize, ticketsNormal, ticketsGolden, button |
| **Draw** | `draw` | background, draw (slot machine), prize, ticketsCompact × 2 |
| **Win** | `win` | background, prize, winnersList, button |
| **Fail** | `fail` | background, countdown, prize, winnersList, button |

---

## 5. Data Flow

```
FigmaLotteryDialog opens
    ↓
Fetch lottery-theme.zip
    ↓
Extract with zipExtractor (same pattern as Quest/Wheel)
    ↓
Parse positions_full.json → LotteryExport
    ↓
Create blob URLs for all images
    ↓
LotteryViewer receives:
  - lotteryData: LotteryExport
  - assets: ExtractedLotteryAssets
  - mode: 'active' | 'draw' | 'win' | 'fail'
  - runtime data (tickets, countdown, winners, etc.)
    ↓
LotteryViewer renders appropriate renderers based on mode
    ↓
Each renderer uses:
  - Shared: ButtonRenderer, BackgroundRenderer, TextRenderer
  - Lottery-specific: CountdownRenderer, DrawSlotMachineRenderer, etc.
```

---

## 6. Files to Create

| File | Lines (Est.) | Source/Pattern |
|------|--------------|----------------|
| `FigmaLotteryDialog.tsx` | ~150 | Copy from FigmaWheelDialog |
| `lib/types.ts` | ~100 | Based on positions_full.json |
| `lib/utils/zipExtractor.ts` | ~80 | Copy pattern from Quest |
| `lib/hooks/useDrawAnimation.ts` | ~150 | Port from DrawPreview.tsx |
| `lib/components/LotteryViewer.tsx` | ~200 | Copy pattern from QuestlineViewer |
| `renderers/CountdownRenderer.tsx` | ~100 | Port from CountdownPreview.tsx |
| `renderers/DrawSlotMachineRenderer.tsx` | ~250 | Port from DrawPreview.tsx |
| `renderers/TicketPanelRenderer.tsx` | ~80 | Port from TicketPanelPreview.tsx |
| `renderers/WinnersListRenderer.tsx` | ~100 | New (simple) |

**Total new code:** ~1,200 lines (vs ~2,500 if not reusing)

---

## 7. What NOT to Create (Reuse Instead)

- ❌ ButtonRenderer - use from Quest
- ❌ BackgroundRenderer - use from Wheel
- ❌ Style converters - use from Quest utils.ts
- ❌ Scale calculations - use from Quest utils.ts
- ❌ Fill/Gradient/DropShadow types - use from Quest types.ts
- ❌ Modal component - use @/playfame/components/ui/Modal
- ❌ Animation variants - use existing lotteryVariants.ts or create similar

---

## 8. Integration

### 8.1 Update GlobalDialogs.tsx

```tsx
// Replace:
import { LotteryDialog } from './LotteryDialog'
// With:
import { FigmaLotteryDialog } from './FigmaLotteryDialog'

// In render:
<FigmaLotteryDialog />
```

### 8.2 Store Integration

Existing `useLotteryStore` provides everything needed:
- `currentDraw`, `phase` → determine which mode to show
- `tickets` → ticket panel data
- `lastResult`, `winners` → win/fail view data
- `openDialog()`, `closeDialog()` → dialog control

---

## 9. User Flow (View Transitions)

```
User opens lottery dialog
         │
         ▼
┌─────────────────────────────────────┐
│ Was there a draw user hasn't seen?  │
└─────────────────────────────────────┘
         │
    YES  │  NO
         │   └──────────────────────┐
         ▼                          ▼
┌─────────────────┐         ┌─────────────────┐
│   DRAW MODE     │         │   ACTIVE MODE   │
│ (slot animation)│         │ (countdown +    │
└─────────────────┘         │  ticket panels) │
         │                  └─────────────────┘
         │ Animation                │
         │ completes                │ Countdown
         ▼                          │ reaches 0
┌─────────────────────────┐         │
│ Did user win?           │         │
└─────────────────────────┘         │
    │           │                   │
   YES         NO                   │
    │           │                   │
    ▼           ▼                   │
┌────────┐  ┌────────┐              │
│ WIN    │  │ FAIL   │◄─────────────┘
│ MODE   │  │ MODE   │
└────────┘  └────────┘
    │           │
    │           │ Button click
    │           │
    ▼           ▼
┌─────────────────────────────────────┐
│ Close dialog, open game             │
│ (Win mode also rewards user balance)│
└─────────────────────────────────────┘
```

**State transitions managed by:** `useLotteryStore` (existing store)

---

## 10. PrizeRenderer Note

The prize text uses the same gradient text pattern as FigmaQuestDialog. Can either:
1. Use shared `TextRenderer` with fill/stroke/shadow support
2. Inline the gradient text CSS (simple):

```tsx
// Gradient text pattern (same in Quest and Wheel)
<span style={{
  background: gradientToCSS(prize.fill.gradient),
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  WebkitTextStroke: `${prize.stroke.width}px ${prize.stroke.color}`,
  textShadow: dropShadowToCSS(prize.dropShadow),
  fontSize: prize.fontSize * scale,
  fontWeight: prize.fontWeight,
}}>
  {prizeValue}
</span>
```

---

## 11. Reference Files Summary

**Copy patterns from:**
- `src/playfame/components/dialogs/FigmaQuestDialog/FigmaQuestDialog.tsx`
- `src/playfame/components/dialogs/FigmaQuestDialog/lib/components/QuestlineViewer.tsx`
- `src/playfame/components/dialogs/FigmaQuestDialog/lib/utils/zipExtractor.ts`
- `src/playfame/components/dialogs/FigmaQuestDialog/lib/utils/utils.ts`

**Port implementation from (Figma plugin):**
- `/Users/Spare/Documents/code/figma-questline-exporter/src/ui/features/lottery/components/CountdownPreview.tsx`
- `/Users/Spare/Documents/code/figma-questline-exporter/src/ui/features/lottery/components/DrawPreview.tsx`
- `/Users/Spare/Documents/code/figma-questline-exporter/src/ui/features/lottery/components/TicketPanelPreview.tsx`

**Theme data:**
- `public/assets/lottery-theme/positions_full.json`
