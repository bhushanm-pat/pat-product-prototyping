# UI Component Library Refactoring Plan

## Problem Statement

The PlayFame mock codebase has a comprehensive theming system (`tokens.css` with 600+ CSS variables) and foundational UI components (`Button`, `Badge`, `Text`, `Modal`, etc.), but these are **barely used**. Instead:

- **100+ hardcoded hex colors** duplicated across Tournament, Quest, and Loyalty dialogs
- **100+ inline pixel values** instead of Tailwind utilities or theme tokens
- **5+ custom button patterns** manually styled instead of using the `Button` component
- **12+ identical RewardBox implementations** with same styling copy-pasted
- **Multiple timer implementations** with inconsistent APIs

This creates significant maintenance burden and makes theme changes impossible without search-and-replace across dozens of files.

---

## Solution Overview

### Component Architecture (3 Tiers)

```
src/playfame/components/
├── ui/                          # Tier 1 & 2: Foundation & Composite
│   ├── Button/                  # [EXISTS] Foundation
│   ├── Badge/                   # [EXISTS] Foundation
│   ├── Text/                    # [EXISTS] Foundation
│   ├── Modal/                   # [EXISTS] Foundation
│   ├── Icon/                    # [EXISTS] Foundation
│   ├── Divider/                 # [EXISTS] Foundation
│   ├── Input/                   # [EXISTS] Foundation
│   ├── ProgressBar/             # [EXISTS] Foundation
│   ├── Timer/                   # [NEW] Composite - countdown displays
│   ├── CurrencyDisplay/         # [NEW] Composite - GC/SC/FS amounts
│   ├── RewardBox/               # [NEW] Composite - reward item boxes
│   ├── StatBox/                 # [NEW] Composite - labeled stat display
│   ├── SectionHeader/           # [NEW] Composite - colored section titles
│   └── StatusBadge/             # [NEW] Composite - status indicators
│
└── shared/                      # Tier 3: Domain-specific
    ├── QuestCard/               # [NEW] Quest dialog card structure
    └── QuestActionButton/       # [NEW] Status-dependent quest buttons
```

---

## Phase 1: Token Extraction & Button Cleanup

**Goal**: Eliminate hardcoded colors and fix Button component usage

### 1.1 Tournament Token Cleanup

**Files to modify**:
- `src/playfame/components/dialogs/TournamentDialog/TournamentDialog.tsx`
- `src/playfame/components/dialogs/TournamentDialog/TournamentCard.tsx`

**Current Problem**:
```tsx
// TournamentDialog.tsx lines 55-83 - 28 hardcoded colors!
const COLORS = {
  tournamentTextModalBackground: '#2e0751',
  tournamentCardBorder: '#7a468e',
  accentPrimary: '#25ECFF',
  // ... 25 more
}
```

**Solution**: Replace COLORS object with CSS variable references:
```tsx
// DELETE the COLORS object, use tokens directly in className:
className="bg-tournament-modal-bg border-tournament-card-border text-cyan-bright"

// Or for inline styles where needed:
style={{ backgroundColor: 'var(--color-tournament-modal-bg)' }}
```

**Tokens already exist** in `tailwind.css`:
| Hardcoded | Theme Token |
|-----------|-------------|
| `#2e0751` | `--color-tournament-modal-bg` |
| `#7a468e` | `--color-tournament-card-border` |
| `#25ECFF` | `--color-cyan-bright` |
| `#c6ff77` | `--color-green-400` |

### 1.2 Quest Dialog Color Cleanup

**Files to modify**:
- `src/playfame/components/dialogs/SimpleQuestDialog/SimpleQuestDialog.tsx`
- `src/playfame/components/dialogs/SimpleQuestDialog/SimpleQuestRewards.tsx`
- `src/playfame/components/dialogs/QuestLineDialog/BonusRewards.tsx`
- `src/playfame/components/dialogs/QuestLineDialog/QuestRewards.tsx`

**Current Problem**:
```tsx
style={{
  backgroundColor: '#3A125DD9',  // Should be var(--color-questline-background)
  border: '2px solid #4A1776',   // Should be var(--color-questline-border)
}}
```

**Solution**: Map to existing tokens:
| Hardcoded | Theme Token |
|-----------|-------------|
| `#3A125DD9` | `--color-questline-background` |
| `#4A1776` | `--color-questline-border` |
| `#ECC3FF` | `--color-base-50` |
| `#7A468E` | `--color-base-20` |
| `#c6ff77` | `--color-green-400` |
| `#4e187c` | `--color-base-10` |

### 1.3 Fix Button Component Usage

**Files with custom buttons to fix**:

| File | Line | Current | Fix |
|------|------|---------|-----|
| `QuestRewards.tsx` | 139-154 | Custom "More" button | `<Button variant="ghost" size="sm">` |
| `TournamentCard.tsx` | 515-572 | Custom outline/filled buttons | `<Button variant="outline">` / `<Button variant="action">` |
| `LoyaltyDialog.tsx` | 125-139 | Custom "Learn More" | `<Button variant="link" size="sm">` |
| `ChainOfferDialog.tsx` | (terms link) | Custom styled link | `<Button variant="link">` |

**Example Fix**:
```tsx
// BEFORE (QuestRewards.tsx):
<button
  type='button'
  onClick={onExpandClick}
  style={{
    color: '#ECC3FF',
    fontSize: '12px',
    fontWeight: 700,
    background: 'transparent',
    border: 'none',
  }}
>
  More
</button>

// AFTER:
<Button variant="ghost" size="sm" onClick={onExpandClick}>
  More
</Button>
```

---

## Phase 2: Create Tier 2 Components

### 2.1 Timer Component

**Location**: `src/playfame/components/ui/Timer/Timer.tsx`

**Replaces**:
- `QuestlineTimer.tsx` inline timer styling
- Manual countdown displays in various dialogs

**Interface**:
```tsx
export type TimerVariant = 'pill' | 'inline' | 'badge'
export type TimerColor = 'default' | 'urgent' | 'success'
export type TimerSize = 'sm' | 'md' | 'lg'

export interface TimerProps {
  /** ISO date string, Unix timestamp, or Date object */
  endTime: string | number | Date
  /** Visual style variant */
  variant?: TimerVariant
  /** Color scheme */
  color?: TimerColor
  /** Size */
  size?: TimerSize
  /** Optional label prefix (e.g., "Ends in") */
  label?: string
  /** Hide when timer reaches zero */
  hideOnComplete?: boolean
  /** Callback when timer reaches zero */
  onComplete?: () => void
}
```

**Styling** (using theme tokens):
```tsx
const colorClasses: Record<TimerColor, string> = {
  default: 'bg-timer-offer-chain text-white',
  urgent: 'bg-error text-white',
  success: 'bg-success text-base-0',
}

const sizeClasses: Record<TimerSize, string> = {
  sm: 'h-5 px-2 text-xs',
  md: 'h-7 px-3 text-sm',
  lg: 'h-9 px-4 text-base',
}
```

### 2.2 RewardBox Component

**Location**: `src/playfame/components/ui/RewardBox/RewardBox.tsx`

**Replaces**: 12+ hardcoded reward box implementations

**Interface**:
```tsx
export type RewardBoxSize = 'xs' | 'sm' | 'md' | 'lg'

export interface RewardBoxProps {
  /** Reward data */
  reward: {
    iconUrl?: string
    amount?: number
    type?: 'GC' | 'SC' | 'FS' | 'XP' | 'item'
    freeAdornmentUrl?: string
  }
  /** Box size (16px, 32px, 48px, 64px) */
  size?: RewardBoxSize
  /** Show claimed state (green border) */
  claimed?: boolean
  /** Show locked state (dimmed overlay) */
  locked?: boolean
  /** Show amount badge on box */
  showAmount?: boolean
  /** Additional className */
  className?: string
}
```

**Sizing**:
```tsx
const sizeClasses: Record<RewardBoxSize, string> = {
  xs: 'w-4 h-4',   // 16px
  sm: 'w-8 h-8',   // 32px
  md: 'w-12 h-12', // 48px
  lg: 'w-16 h-16', // 64px
}
```

### 2.3 CurrencyDisplay Component

**Location**: `src/playfame/components/ui/CurrencyDisplay/CurrencyDisplay.tsx`

**Replaces**: Scattered GC/SC/FS displays across ShopTile, rewards, etc.

**Interface**:
```tsx
export type CurrencyType = 'GC' | 'SC' | 'FS' | 'XP'

export interface CurrencyDisplayProps {
  /** Currency type */
  type: CurrencyType
  /** Amount to display */
  amount: number
  /** Size variant */
  size?: 'sm' | 'md' | 'lg'
  /** Show currency icon */
  showIcon?: boolean
  /** Custom prefix (e.g., "FREE") */
  prefix?: string
  /** Format with commas */
  formatted?: boolean
}
```

**Color mapping**:
```tsx
const colorClasses: Record<CurrencyType, string> = {
  GC: 'text-gold',       // --color-gold
  SC: 'text-green-400',  // --color-green-400
  FS: 'text-cyan-400',   // --color-cyan-400
  XP: 'text-pink-400',   // --color-pink-400
}
```

### 2.4 StatBox Component

**Location**: `src/playfame/components/ui/StatBox/StatBox.tsx`

**Replaces**: Tournament stats displays, profile stat cards

**Interface**:
```tsx
export interface StatBoxProps {
  /** Stat label (e.g., "Total Entries") */
  label: string
  /** Stat value */
  value: string | number
  /** Visual emphasis */
  variant?: 'default' | 'highlight' | 'muted'
  /** Size */
  size?: 'sm' | 'md'
  /** Icon to show before value */
  icon?: ReactNode
}
```

### 2.5 SectionHeader Component

**Location**: `src/playfame/components/ui/SectionHeader/SectionHeader.tsx`

**Replaces**: "BONUS REWARDS" headers, colored title bars

**Interface**:
```tsx
export interface SectionHeaderProps {
  /** Section title */
  title: string
  /** Background color variant */
  variant?: 'primary' | 'secondary' | 'accent'
  /** Padding size */
  size?: 'sm' | 'md'
  /** Optional right-side content */
  rightContent?: ReactNode
  /** Additional className */
  className?: string
}
```

### 2.6 StatusBadge Component

**Location**: `src/playfame/components/ui/StatusBadge/StatusBadge.tsx`

**Replaces**: Tournament status labels, quest status indicators

**Interface**:
```tsx
export type StatusType = 'running' | 'upcoming' | 'ended' | 'live' | 'starting' | 'locked' | 'completed'

export interface StatusBadgeProps {
  /** Status to display */
  status: StatusType
  /** Size variant */
  size?: 'sm' | 'md'
  /** Apply skew transform (tournament style) */
  skewed?: boolean
  /** Custom label override */
  label?: string
}
```

---

## Phase 3: Create Tier 3 Components

### 3.1 QuestCard Component

**Location**: `src/playfame/components/shared/QuestCard/QuestCard.tsx`

**Replaces**: Card wrappers in SimpleQuestDialog, QuestLineDialog

**Interface**:
```tsx
export type QuestCardVariant = 'task' | 'reward' | 'bonus'
export type QuestStatus = 'locked' | 'in_progress' | 'completed' | 'claimed' | 'unclaimed'

export interface QuestCardProps {
  /** Card type */
  variant: QuestCardVariant
  /** Quest status (affects styling) */
  status?: QuestStatus
  /** Card content */
  children: ReactNode
  /** Optional header */
  header?: ReactNode
  /** Optional footer */
  footer?: ReactNode
  /** Additional className */
  className?: string
}
```

### 3.2 QuestActionButton Component

**Location**: `src/playfame/components/shared/QuestActionButton/QuestActionButton.tsx`

**Replaces**: Status-dependent GO/CLAIM/COMPLETED buttons

**Interface**:
```tsx
export interface QuestActionButtonProps {
  /** Current quest status */
  status: QuestStatus
  /** Click handler */
  onClick: () => void
  /** Loading state */
  loading?: boolean
  /** Full width */
  fullWidth?: boolean
}
```

**Internal Logic**:
```tsx
const statusConfig: Record<QuestStatus, { variant: ButtonVariant; text: string; disabled: boolean }> = {
  in_progress: { variant: 'action', text: 'GO', disabled: false },
  unclaimed: { variant: 'cta', text: 'CLAIM', disabled: false },
  completed: { variant: 'outline', text: 'COMPLETED', disabled: true },
  claimed: { variant: 'ghost', text: 'CLAIMED', disabled: true },
  locked: { variant: 'ghost', text: 'LOCKED', disabled: true },
}
```

---

## Phase 4: Migration Strategy

### 4.1 Migration Order (by Impact)

1. **Tournament components** - Highest hardcoded color count
2. **Quest dialogs** - Multiple repeated patterns
3. **Shop components** - Currency display consolidation
4. **Loyalty components** - Button fixes + color cleanup

### 4.2 File-by-File Migration Checklist

#### TournamentDialog.tsx
- [ ] Remove COLORS object
- [ ] Replace hex colors with `var(--color-*)` or Tailwind classes
- [ ] Replace custom buttons with `<Button>` component
- [ ] Replace inline px values with Tailwind utilities
- [ ] Replace stat displays with `<StatBox>`
- [ ] Replace status labels with `<StatusBadge>`

#### TournamentCard.tsx
- [ ] Remove COLORS object (shares with TournamentDialog)
- [ ] Replace hex colors with theme tokens
- [ ] Replace custom buttons with `<Button>`
- [ ] Replace inline borderRadius with Tailwind `rounded-*`

#### SimpleQuestDialog.tsx
- [ ] Replace hardcoded quest colors with tokens
- [ ] Replace reward boxes with `<RewardBox>`
- [ ] Replace progress bar with `<ProgressBar>` component
- [ ] Replace custom buttons with `<Button>`
- [ ] Wrap task/reward sections with `<QuestCard>`
- [ ] Use `<QuestActionButton>` for status-dependent button

#### BonusRewards.tsx
- [ ] Replace hardcoded colors with tokens
- [ ] Replace reward boxes with `<RewardBox>`
- [ ] Replace section header with `<SectionHeader>`

#### QuestRewards.tsx
- [ ] Replace "More" button with `<Button variant="ghost">`
- [ ] Replace reward boxes with `<RewardBox>`
- [ ] Replace currency displays with `<CurrencyDisplay>`

#### QuestlineTimer.tsx
- [ ] Replace with `<Timer>` component (or keep if API differs significantly)
- [ ] If keeping, replace hardcoded `#D84568` with `var(--color-timer-offer-chain)`

#### LoyaltyDialog.tsx
- [ ] Replace hardcoded colors with tokens
- [ ] Replace "Learn More" with `<Button variant="link">`

---

## Phase 5: Verification & Testing

### 5.1 Component Tests

Create test files for each new component:
- `Timer.test.tsx` - Test countdown logic, variants, onComplete callback
- `RewardBox.test.tsx` - Test size variants, claimed/locked states
- `CurrencyDisplay.test.tsx` - Test formatting, icon display
- `StatBox.test.tsx` - Test variants, value formatting
- `SectionHeader.test.tsx` - Test variants, right content
- `StatusBadge.test.tsx` - Test status colors, skew transform

### 5.2 Visual Regression Testing

Use Playwright to capture screenshots before/after migration:

```typescript
// e2e/visual-regression.spec.ts
test.describe('Dialog Visual Regression', () => {
  test('SimpleQuestDialog matches baseline', async ({ page }) => {
    await page.goto('/');
    // Open SimpleQuestDialog
    await page.click('[data-testid="quest-trigger"]');
    await expect(page).toHaveScreenshot('simple-quest-dialog.png');
  });

  test('TournamentDialog matches baseline', async ({ page }) => {
    // Similar for tournament
  });
});
```

### 5.3 Manual QA Checklist

- [ ] All dialogs open/close correctly
- [ ] Button interactions work (hover, press, disabled states)
- [ ] Timers count down correctly
- [ ] Currency amounts display correctly
- [ ] Reward boxes show correct icons/amounts
- [ ] Status badges show correct colors per status
- [ ] No visual regressions in any dialog

---

## Success Criteria

| Metric | Before | After |
|--------|--------|-------|
| Hardcoded hex colors | 100+ | 0 (outside tokens.css) |
| Custom button implementations | 5+ patterns | 0 (all use Button) |
| RewardBox duplications | 12+ | 1 (single component) |
| Timer implementations | 2-3 | 1 (single component) |
| Files requiring change for theme update | 20+ | 1 (tokens.css) |

---

## Component Export Structure

Update `src/playfame/components/ui/index.ts`:

```typescript
// Foundation (existing)
export * from './Button'
export * from './Text'
export * from './Icon'
export * from './Badge'
export * from './Divider'
export * from './Modal'
export * from './Input'
export * from './ProgressBar'

// Composite (new)
export * from './Timer'
export * from './CurrencyDisplay'
export * from './RewardBox'
export * from './StatBox'
export * from './SectionHeader'
export * from './StatusBadge'
```

Create `src/playfame/components/shared/index.ts`:

```typescript
// Domain-specific (new)
export * from './QuestCard'
export * from './QuestActionButton'
export * from './CloseButton'  // existing
```

---

## Implementation Notes

### Pattern: Variant Props
All components follow the established pattern from Button/Badge:
```tsx
const variantClasses: Record<Variant, string> = {
  primary: 'bg-... text-...',
  secondary: 'bg-... text-...',
}
```

### Pattern: Size Props
Consistent size naming: `'xs' | 'sm' | 'md' | 'lg' | 'xl'`

### Pattern: forwardRef
All components use forwardRef for ref forwarding:
```tsx
export const Component = forwardRef<HTMLDivElement, ComponentProps>(
  ({ variant = 'default', ...props }, ref) => { ... }
)
Component.displayName = 'Component'
```

### Pattern: cn() Utility
Use `cn()` from `@/playfame/utils/cn` for class merging:
```tsx
<div className={cn(baseClasses, variantClasses[variant], className)} />
```

### Pattern: Theme Tokens
Always use CSS variables, never hardcode:
```tsx
// Good
className="bg-base-10 text-text-primary"
style={{ backgroundColor: 'var(--color-base-10)' }}

// Bad
className="bg-[#4e187c]"
style={{ backgroundColor: '#4e187c' }}
```
