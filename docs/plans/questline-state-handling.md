# Questline State Handling - Implementation Plan

## Overview

Implement accurate three-phase lifecycle for questlines, matching real backend behavior with a claim window grace period.

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   ACTIVE PHASE  │────▶│   CLAIM PHASE   │────▶│  EXPIRED PHASE  │
│                 │     │                 │     │                 │
│ Progress: ✅    │     │ Progress: ❌    │     │ Progress: ❌    │
│ Claims: ✅      │     │ Claims: ✅      │     │ Claims: ❌      │
│ Unlocks: ✅     │     │ Unlocks: ❌     │     │ Unlocks: ❌     │
│                 │     │                 │     │                 │
│ Timer: "Time    │     │ Timer: "Claim   │     │ Status: EXPIRED │
│         left"   │     │         by"     │     │                 │
└─────────────────┘     └─────────────────┘     └─────────────────┘
      │                       ▲
      │  (all quests done)    │
      └───────────────────────┘
```

---

## Key Decisions

### Decision 1: Early Completion Timing

**When all quests complete before `expiresAt`:**
- Immediately transition to claim phase
- Claim window starts from completion time (not from original `expiresAt`)
- Timer switches to "Claim by: X" where X = `completedAt + claimWindowMinutes`

**Rationale:** Matches backend behavior. No reason to make user wait if they finished early.

### Decision 2: Simple Quest Flow

**Keep current two-step claim flow:**
1. Quest complete → `unclaimed` → Click "Claim" → `completed`
2. Bonus becomes claimable → Click "Claim Bonus"

**Rationale:** 
- Consistent state machine across all quest types
- Simple quests still have bonus rewards to claim
- The "Claim" button provides satisfying feedback even with empty per-quest rewards

### Decision 3: Sequential Unlock in Claim Phase

**Don't unlock next quest during claim phase:**
- If user claims Quest 1 during claim phase, Quest 2 stays `locked`
- User can only claim rewards for quests they completed during active phase

**Rationale:** 
- Can't earn progress in claim phase, so unlocking makes no sense
- Prevents confusing state where quest is "in_progress" but frozen

### Decision 4: Visual State for "Missed" Quests

**Add a new display status: `'missed'`**
- Applies to quests that were `in_progress` when active phase ended
- Shows progress bar (frozen at last value)
- No action button
- Visual indicator: "Time's Up" overlay

**Rationale:** Better UX than showing as "locked" - user sees their partial progress.

### Decision 5: Claim Window = 0

**No grace period means instant expiration:**
- Phase transitions directly from `active` to `expired` at `expiresAt`
- No claim phase at all
- Unclaimed rewards are immediately forfeited

---

## Phase 1: Data Model Updates

### 1.1 New Types (`types.ts`)

```typescript
/**
 * Questline lifecycle phase
 * - active: Can earn progress and claim rewards
 * - claim: Can only claim earned rewards (no new progress)
 * - expired: All actions blocked, unclaimed rewards forfeited
 */
export type QuestlinePhase = 'active' | 'claim' | 'expired'

/**
 * Display status for UI (extends QuestStatus with 'missed')
 * - missed: Was in_progress when time ran out (shows frozen progress)
 */
export type QuestDisplayStatus = QuestStatus | 'missed'
```

### 1.2 Updated Config (`QuestlineConfig`)

```typescript
export interface QuestlineConfig {
  visualStyle: VisualStyle
  quests: QuestConfig[]
  bonusReward: RewardConfig
  durationMinutes: number
  /** Grace period for claiming after completion. 0 = no grace. */
  claimWindowMinutes: number  // NEW
}
```

### 1.3 Updated Runtime State (`ActiveQuestline`)

```typescript
export interface ActiveQuestline {
  config: QuestlineConfig
  startedAt: number
  expiresAt: number
  /** When all quests completed (0 if not yet). Triggers early claim phase. */
  allQuestsCompletedAt: number  // NEW
  quests: ActiveQuest[]
  bonusReward: {
    claimed: boolean
    rewards: GeneratedReward[]
  }
}
```

### 1.4 Updated View Model (`QuestlineViewModel`)

```typescript
export interface QuestlineViewModel {
  // Existing
  isActive: boolean
  isExpired: boolean
  overallProgress: number
  expiresAt: number
  visualStyle: VisualStyle
  quests: QuestViewModel[]
  activeQuestIndex: number | null
  bonusClaimable: boolean
  bonusClaimed: boolean
  bonusRewards: GeneratedReward[]

  // NEW
  phase: QuestlinePhase
  canEarnProgress: boolean    // true only in 'active' phase
  canClaim: boolean           // true in 'active' or 'claim' phase
  timerLabel: string          // "Time left" or "Claim by"
  timerTarget: number         // deadline timestamp for timer display
}

export interface QuestViewModel {
  // Existing
  index: number
  title: string
  description: string
  progressPercent: number
  progressLabel: string
  status: QuestStatus         // Internal status
  claimable: boolean
  rewards: GeneratedReward[]

  // NEW
  displayStatus: QuestDisplayStatus  // UI status (includes 'missed')
}
```

### 1.5 New Constants (`constants.ts`)

```typescript
export const CLAIM_WINDOW_OPTIONS = [0, 5, 15, 30] as const
export const DEFAULT_CLAIM_WINDOW_MINUTES = 5

export const DEFAULT_QUESTLINE_CONFIG: QuestlineConfig = {
  visualStyle: 'normal',
  quests: [DEFAULT_QUEST_CONFIG],
  bonusReward: { gc: true, sc: false, freeSpins: false },
  durationMinutes: 15,
  claimWindowMinutes: DEFAULT_CLAIM_WINDOW_MINUTES,  // NEW
}
```

---

## Phase 2: Core Logic

### 2.1 New Utility: `calculatePhase.ts`

```typescript
/**
 * Determines the current questline phase based on timestamps.
 * 
 * Phase transitions:
 * 1. active → claim: When expiresAt reached OR all quests completed
 * 2. claim → expired: When claim deadline reached (expiresAt + claimWindow OR completedAt + claimWindow)
 * 
 * @param expiresAt - Original completion deadline
 * @param allQuestsCompletedAt - When all quests finished (0 if not yet)
 * @param claimWindowMinutes - Grace period duration
 * @param now - Current timestamp (injectable for testing)
 */
export function calculatePhase(
  expiresAt: number,
  allQuestsCompletedAt: number,
  claimWindowMinutes: number,
  now: number = Date.now()
): QuestlinePhase {
  // If all quests completed early, use that as the claim phase start
  const claimPhaseStart = allQuestsCompletedAt > 0 
    ? Math.min(allQuestsCompletedAt, expiresAt)  // Earlier of completion or expiry
    : expiresAt

  // Still in active phase?
  if (now < claimPhaseStart) {
    return 'active'
  }

  // No claim window = skip directly to expired
  if (claimWindowMinutes <= 0) {
    return 'expired'
  }

  // Calculate claim deadline
  const claimDeadline = claimPhaseStart + claimWindowMinutes * 60 * 1000

  // In claim phase?
  if (now <= claimDeadline) {
    return 'claim'
  }

  // Past all deadlines
  return 'expired'
}

/**
 * Gets the appropriate timer target based on current phase.
 */
export function getTimerTarget(
  expiresAt: number,
  allQuestsCompletedAt: number,
  claimWindowMinutes: number,
  phase: QuestlinePhase
): number {
  if (phase === 'active') {
    return expiresAt
  }

  if (phase === 'claim') {
    const claimPhaseStart = allQuestsCompletedAt > 0
      ? Math.min(allQuestsCompletedAt, expiresAt)
      : expiresAt
    return claimPhaseStart + claimWindowMinutes * 60 * 1000
  }

  // Expired - return 0
  return 0
}

/**
 * Gets the timer label based on current phase.
 */
export function getTimerLabel(phase: QuestlinePhase): string {
  switch (phase) {
    case 'active':
      return 'Time left'
    case 'claim':
      return 'Claim by'
    case 'expired':
      return 'Expired'
  }
}
```

### 2.2 New Utility: `getDisplayStatus.ts`

```typescript
/**
 * Maps internal quest status to display status based on phase.
 * 
 * During claim phase:
 * - in_progress → 'missed' (can't continue, show frozen progress)
 * - unclaimed → 'unclaimed' (can still claim)
 * 
 * During expired phase:
 * - in_progress → 'missed' (forfeited)
 * - unclaimed → 'missed' (forfeited - reward lost)
 */
export function getDisplayStatus(
  status: QuestStatus,
  phase: QuestlinePhase
): QuestDisplayStatus {
  if (phase === 'active') {
    return status
  }

  if (phase === 'claim') {
    if (status === 'in_progress') {
      return 'missed'  // Time's up - can't continue
    }
    return status  // locked, unclaimed, completed stay as-is
  }

  // Expired phase
  if (status === 'in_progress' || status === 'unclaimed') {
    return 'missed'  // All incomplete quests are forfeited
  }
  return status  // locked, completed stay as-is
}

/**
 * Checks if a quest can be claimed based on status and phase.
 */
export function isQuestClaimable(
  status: QuestStatus,
  phase: QuestlinePhase
): boolean {
  return status === 'unclaimed' && phase !== 'expired'
}
```

### 2.3 Update Store: `useActiveQuestlineStore.ts`

```typescript
// ─────────────────────────────────────────────────────────────
// Updated start() action
// ─────────────────────────────────────────────────────────────
start: (config: QuestlineConfig, rng: RngFunction = Math.random): ValidationResult => {
  const validation = validateConfig(config)
  if (!validation.success) return validation

  const now = Date.now()
  const expiresAt = now + config.durationMinutes * 60 * 1000

  const activeQuestline: ActiveQuestline = {
    config,
    startedAt: now,
    expiresAt,
    allQuestsCompletedAt: 0,  // NEW: Not completed yet
    quests: /* ... create quests ... */,
    bonusReward: /* ... */,
  }

  set({ questline: activeQuestline })
  return { success: true, errors: [] }
}

// ─────────────────────────────────────────────────────────────
// Updated recordSpin() action
// ─────────────────────────────────────────────────────────────
recordSpin: (spinResult: SpinResult): { applied: boolean; reason?: string } => {
  const { questline } = get()
  if (!questline) return { applied: false, reason: 'no_questline' }

  // Check phase
  const phase = calculatePhase(
    questline.expiresAt,
    questline.allQuestsCompletedAt,
    questline.config.claimWindowMinutes
  )

  if (phase !== 'active') {
    return { applied: false, reason: phase === 'claim' ? 'claim_phase' : 'expired' }
  }

  // ... existing progress logic ...

  // After updating quest status, check if all quests are now completed
  const allNowCompleted = updatedQuests.every(q => 
    q.status === 'unclaimed' || q.status === 'completed'
  )

  set((state) => {
    if (!state.questline) return state
    return {
      questline: {
        ...state.questline,
        quests: updatedQuests,
        // NEW: Track when all quests completed
        allQuestsCompletedAt: allNowCompleted && state.questline.allQuestsCompletedAt === 0
          ? Date.now()
          : state.questline.allQuestsCompletedAt,
      },
    }
  })

  return { applied: true }
}

// ─────────────────────────────────────────────────────────────
// Updated claimQuestReward() action
// ─────────────────────────────────────────────────────────────
claimQuestReward: (questIndex: number): ClaimResult => {
  const { questline } = get()
  if (!questline) return { success: false, reason: 'not_ready' }

  // Check phase
  const phase = calculatePhase(
    questline.expiresAt,
    questline.allQuestsCompletedAt,
    questline.config.claimWindowMinutes
  )

  if (phase === 'expired') {
    return { success: false, reason: 'expired' }
  }

  // ... existing validation ...

  // Perform claim
  set((state) => {
    if (!state.questline) return state

    const updatedQuests = [...state.questline.quests]
    updatedQuests[questIndex] = {
      ...updatedQuests[questIndex],
      status: 'completed',
    }

    // NEW: Only unlock next quest during ACTIVE phase
    if (phase === 'active' && shouldUnlockNextQuest(state.questline.quests, questIndex)) {
      updatedQuests[questIndex + 1] = {
        ...updatedQuests[questIndex + 1],
        status: 'in_progress',
      }
    }

    return {
      questline: {
        ...state.questline,
        quests: updatedQuests,
      },
    }
  })

  return { success: true }
}

// ─────────────────────────────────────────────────────────────
// Updated claimBonusReward() action
// ─────────────────────────────────────────────────────────────
claimBonusReward: (): ClaimResult => {
  const { questline } = get()
  if (!questline) return { success: false, reason: 'not_ready' }

  // Check phase
  const phase = calculatePhase(
    questline.expiresAt,
    questline.allQuestsCompletedAt,
    questline.config.claimWindowMinutes
  )

  if (phase === 'expired') {
    return { success: false, reason: 'expired' }
  }

  // ... existing validation ...

  return { success: true }
}
```

### 2.4 Update Selectors: `useQuestlineSelectors.ts`

```typescript
export function useQuestlineViewModel(): QuestlineViewModel {
  const questline = useActiveQuestlineStore((state) => state.questline)

  return useMemo<QuestlineViewModel>(() => {
    if (!questline) {
      return {
        isActive: false,
        isExpired: false,
        phase: 'expired',  // NEW
        canEarnProgress: false,  // NEW
        canClaim: false,  // NEW
        timerLabel: '',  // NEW
        timerTarget: 0,  // NEW
        overallProgress: 0,
        expiresAt: 0,
        visualStyle: 'normal',
        quests: [],
        activeQuestIndex: null,
        bonusClaimable: false,
        bonusClaimed: false,
        bonusRewards: [],
      }
    }

    // NEW: Calculate phase
    const phase = calculatePhase(
      questline.expiresAt,
      questline.allQuestsCompletedAt,
      questline.config.claimWindowMinutes
    )

    const isExpired = phase === 'expired'
    const canEarnProgress = phase === 'active'
    const canClaim = phase !== 'expired'

    // NEW: Timer info
    const timerLabel = getTimerLabel(phase)
    const timerTarget = getTimerTarget(
      questline.expiresAt,
      questline.allQuestsCompletedAt,
      questline.config.claimWindowMinutes,
      phase
    )

    // Create quest view models with display status
    const quests = questline.quests.map((quest, index) => ({
      index,
      title: quest.title,
      description: quest.description,
      progressPercent: calculateProgressPercent(quest.progressCurrent, quest.progressTarget),
      progressLabel: generateProgressLabel(quest.progressCurrent, quest.progressTarget, quest.progressEvent),
      status: quest.status,
      displayStatus: getDisplayStatus(quest.status, phase),  // NEW
      claimable: isQuestClaimable(quest.status, phase),  // NEW: Use helper
      rewards: quest.rewards,
    }))

    // ... rest of view model ...

    return {
      isActive: true,
      isExpired,
      phase,  // NEW
      canEarnProgress,  // NEW
      canClaim,  // NEW
      timerLabel,  // NEW
      timerTarget,  // NEW
      overallProgress,
      expiresAt: questline.expiresAt,
      visualStyle: questline.config.visualStyle,
      quests,
      activeQuestIndex,
      bonusClaimable: allCompleted && !questline.bonusReward.claimed && canClaim,  // UPDATED
      bonusClaimed: questline.bonusReward.claimed,
      bonusRewards: questline.bonusReward.rewards,
    }
  }, [questline])
}
```

---

## Phase 3: UI Updates

### 3.1 Editor: New `ClaimWindowSelector.tsx`

```tsx
interface ClaimWindowSelectorProps {
  value: number
  onChange: (minutes: number) => void
  disabled?: boolean
}

export function ClaimWindowSelector({ value, onChange, disabled }: ClaimWindowSelectorProps) {
  return (
    <div className='mb-4'>
      <label className='block text-sm font-medium text-[var(--text-secondary)] mb-2'>
        Claim Window
      </label>
      <div className='flex gap-2'>
        {CLAIM_WINDOW_OPTIONS.map((minutes) => (
          <button
            key={minutes}
            type='button'
            onClick={() => onChange(minutes)}
            disabled={disabled}
            className={`px-3 py-1.5 text-sm rounded ${
              value === minutes
                ? 'bg-[var(--accent-primary)] text-white'
                : 'bg-[var(--bg-secondary)] text-[var(--text-primary)]'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {minutes === 0 ? 'None' : `${minutes} min`}
          </button>
        ))}
      </div>
      <p className='text-xs text-[var(--text-secondary)] mt-1'>
        Grace period to claim rewards after time expires
      </p>
    </div>
  )
}
```

### 3.2 Update `QuestlineSimulatorSection.tsx`

```tsx
// Add claim window state
const [claimWindowMinutes, setClaimWindowMinutes] = useState(DEFAULT_CLAIM_WINDOW_MINUTES)

// Include in config creation
const createQuestlineConfig = (): QuestlineConfig => ({
  visualStyle,
  quests,
  bonusReward,
  durationMinutes,
  claimWindowMinutes,  // NEW
})

// Add to UI
<ClaimWindowSelector
  value={claimWindowMinutes}
  onChange={setClaimWindowMinutes}
  disabled={isActive}
/>
```

### 3.3 Update `LiveStatusDisplay.tsx`

```tsx
export function LiveStatusDisplay() {
  const viewModel = useQuestlineViewModel()

  if (!viewModel.isActive) return null

  return (
    <div className='mt-4 p-3 rounded bg-[var(--bg-secondary)]'>
      {/* Phase indicator */}
      <div className='flex items-center gap-2 mb-2'>
        <span className='text-xs text-[var(--text-secondary)]'>Phase:</span>
        <span className={`text-sm font-bold ${getPhaseColor(viewModel.phase)}`}>
          {viewModel.phase.toUpperCase()}
        </span>
      </div>

      {/* Timer with dynamic label */}
      <div className='flex items-center gap-2 mb-2'>
        <span className='text-xs text-[var(--text-secondary)]'>{viewModel.timerLabel}:</span>
        <CountdownTimer targetTime={viewModel.timerTarget} />
      </div>

      {/* Progress */}
      <div className='flex items-center gap-2 mb-2'>
        <span className='text-xs text-[var(--text-secondary)]'>Progress:</span>
        <span className='text-sm'>{viewModel.overallProgress}%</span>
        {!viewModel.canEarnProgress && (
          <span className='text-xs text-yellow-500'>(frozen)</span>
        )}
      </div>

      {/* Quest statuses */}
      {viewModel.quests.map((quest) => (
        <div key={quest.index} className='flex items-center gap-2 text-xs'>
          <span>Quest {quest.index + 1}:</span>
          <span className={getStatusColor(quest.displayStatus)}>
            {quest.displayStatus}
          </span>
          {quest.displayStatus === 'missed' && (
            <span className='text-gray-500'>({quest.progressPercent}%)</span>
          )}
        </div>
      ))}

      {/* Bonus status */}
      {viewModel.bonusClaimable && (
        <div className='mt-2 text-sm text-green-400 font-bold'>
          🎁 Bonus reward ready to claim!
        </div>
      )}
    </div>
  )
}

function getPhaseColor(phase: QuestlinePhase): string {
  switch (phase) {
    case 'active': return 'text-green-400'
    case 'claim': return 'text-yellow-400'
    case 'expired': return 'text-red-400'
  }
}

function getStatusColor(status: QuestDisplayStatus): string {
  switch (status) {
    case 'locked': return 'text-gray-500'
    case 'in_progress': return 'text-blue-400'
    case 'unclaimed': return 'text-cyan-400'
    case 'completed': return 'text-green-400'
    case 'missed': return 'text-orange-400'
  }
}
```

### 3.4 Update `GlobalDialogs.tsx`

Replace `getDisplayStatus` with import from utility:

```tsx
import { getDisplayStatus, isQuestClaimable } from '@/playfame/questline-simulator'

function useLiveQuestlineDialogProps(): QuestLineDialogProps | null {
  const viewModel = useQuestlineViewModel()

  return useMemo(() => {
    if (!viewModel.isActive) return null

    return {
      // ... existing props ...
      quests: viewModel.quests.map((q) => ({
        questCode: `quest-${String(q.index)}`,
        title: q.title,
        description: q.description,
        status: q.displayStatus === 'missed' ? 'locked' : q.displayStatus,  // Map 'missed' to 'locked' for existing UI
        progress: q.progressPercent,
        ranking: q.index + 1,
        rewards: /* ... */,
        // NEW: Pass missed state for custom UI handling
        isMissed: q.displayStatus === 'missed',
      })),
      bonusReward: {
        rewards: /* ... */,
        claimed: viewModel.bonusClaimed || !viewModel.canClaim,  // Use canClaim instead of isExpired
        progressRequired: viewModel.quests.length,
      },
    }
  }, [viewModel])
}
```

### 3.5 Update `QuestCard.tsx` (Optional Enhancement)

Add visual indicator for missed quests:

```tsx
const isMissed = status === 'locked' && progress > 0  // Infer from props

{isMissed && (
  <div className='absolute inset-0 flex items-center justify-center bg-black/50 rounded-lg'>
    <Text variant='body' weight='bold' className='text-orange-400'>
      Time's Up
    </Text>
  </div>
)}
```

### 3.6 Update Home Icons for Claim Phase

```tsx
// QuestLinesIcon.tsx
export const QuestLinesIcon = ({ onClick }: QuestLinesIconProps) => {
  const viewModel = useQuestlineViewModel()
  const timerText = useCountdownTimer(viewModel.timerTarget)

  // Visual indicator for claim phase
  const isClaimPhase = viewModel.phase === 'claim'

  return (
    <HomeFeatureIcon
      imageSrc='/assets/images/questlines/icon.png'
      imageAlt='Quest Lines'
      onClick={onClick}
      progress={viewModel.overallProgress}
      timerText={isClaimPhase ? 'CLAIM NOW!' : timerText.replace('Ends in ', '')}
      isTimerActive={viewModel.phase !== 'expired'}
      isUrgent={isClaimPhase}  // NEW: Add pulsing/highlight effect
    />
  )
}
```

---

## Phase 4: Figma Integration

### 4.1 Update `statusToAssetKey()`

```typescript
/**
 * Maps display status to Figma asset key.
 * Note: 'missed' maps to 'locked' asset (no separate asset exists)
 */
export function statusToAssetKey(displayStatus: QuestDisplayStatus): AssetKey {
  switch (displayStatus) {
    case 'locked':
    case 'missed':  // Use locked asset for missed quests
      return 'locked'
    case 'in_progress':
      return 'active'
    case 'unclaimed':
      return 'unclaimed'
    case 'completed':
      return 'completed'
    default:
      return 'locked'
  }
}
```

---

## Phase 5: Files to Modify/Create

| File | Action | Description |
|------|--------|-------------|
| `types.ts` | Modify | Add `QuestlinePhase`, `QuestDisplayStatus`, update interfaces |
| `constants.ts` | Modify | Add `CLAIM_WINDOW_OPTIONS`, update default config |
| `utils/calculatePhase.ts` | **Create** | Phase calculation logic |
| `utils/getDisplayStatus.ts` | **Create** | Display status mapping |
| `stores/useActiveQuestlineStore.ts` | Modify | Phase-aware actions, early completion tracking |
| `stores/useQuestlineSelectors.ts` | Modify | Add phase-aware selectors |
| `ClaimWindowSelector.tsx` | **Create** | Editor component |
| `QuestlineSimulatorSection.tsx` | Modify | Add claim window config |
| `LiveStatusDisplay.tsx` | Modify | Phase-aware display |
| `GlobalDialogs.tsx` | Modify | Use display status utilities |
| `QuestCard.tsx` | Modify | Optional: missed quest overlay |
| `QuestLinesIcon.tsx` | Modify | Claim phase urgency indicator |
| `SimpleQuestIcon.tsx` | Modify | Claim phase urgency indicator |

---

## Phase 6: Test Coverage

### 6.1 Unit Tests: `calculatePhase.test.ts`

```typescript
describe('calculatePhase', () => {
  const baseTime = 1000000000000
  const claimWindow = 5  // 5 minutes

  it('returns active when before expiresAt', () => {
    const phase = calculatePhase(baseTime + 10000, 0, claimWindow, baseTime)
    expect(phase).toBe('active')
  })

  it('returns claim when after expiresAt but within claim window', () => {
    const expiresAt = baseTime - 1000  // 1 second ago
    const phase = calculatePhase(expiresAt, 0, claimWindow, baseTime)
    expect(phase).toBe('claim')
  })

  it('returns expired when past claim window', () => {
    const expiresAt = baseTime - 10 * 60 * 1000  // 10 minutes ago
    const phase = calculatePhase(expiresAt, 0, claimWindow, baseTime)
    expect(phase).toBe('expired')
  })

  it('returns claim immediately when all quests completed early', () => {
    const expiresAt = baseTime + 10 * 60 * 1000  // 10 minutes in future
    const completedAt = baseTime - 1000  // 1 second ago
    const phase = calculatePhase(expiresAt, completedAt, claimWindow, baseTime)
    expect(phase).toBe('claim')
  })

  it('returns expired when claimWindowMinutes is 0', () => {
    const expiresAt = baseTime - 1000  // 1 second ago
    const phase = calculatePhase(expiresAt, 0, 0, baseTime)
    expect(phase).toBe('expired')
  })

  // Edge cases
  it('handles exact boundary: now === expiresAt returns active', () => {
    const phase = calculatePhase(baseTime, 0, claimWindow, baseTime)
    expect(phase).toBe('active')
  })

  it('handles exact boundary: now === claimDeadline returns claim', () => {
    const expiresAt = baseTime - claimWindow * 60 * 1000
    const phase = calculatePhase(expiresAt, 0, claimWindow, baseTime)
    expect(phase).toBe('claim')
  })
})
```

### 6.2 Unit Tests: `getDisplayStatus.test.ts`

```typescript
describe('getDisplayStatus', () => {
  it('returns status unchanged during active phase', () => {
    expect(getDisplayStatus('in_progress', 'active')).toBe('in_progress')
    expect(getDisplayStatus('unclaimed', 'active')).toBe('unclaimed')
  })

  it('returns missed for in_progress during claim phase', () => {
    expect(getDisplayStatus('in_progress', 'claim')).toBe('missed')
  })

  it('returns unclaimed unchanged during claim phase', () => {
    expect(getDisplayStatus('unclaimed', 'claim')).toBe('unclaimed')
  })

  it('returns missed for in_progress during expired phase', () => {
    expect(getDisplayStatus('in_progress', 'expired')).toBe('missed')
  })

  it('returns missed for unclaimed during expired phase', () => {
    expect(getDisplayStatus('unclaimed', 'expired')).toBe('missed')
  })
})
```

### 6.3 Integration Tests: `store.integration.test.ts`

```typescript
describe('phase-aware behavior', () => {
  it('blocks recordSpin during claim phase', () => {
    // Setup: Start questline, fast-forward past expiresAt
    const result = store.recordSpin({ bet: 10, win: 0 })
    expect(result.applied).toBe(false)
    expect(result.reason).toBe('claim_phase')
  })

  it('allows claimQuestReward during claim phase', () => {
    // Setup: Complete quest, fast-forward past expiresAt
    const result = store.claimQuestReward(0)
    expect(result.success).toBe(true)
  })

  it('blocks claimQuestReward during expired phase', () => {
    // Setup: Fast-forward past claim window
    const result = store.claimQuestReward(0)
    expect(result.success).toBe(false)
    expect(result.reason).toBe('expired')
  })

  it('does not unlock next quest during claim phase', () => {
    // Setup: Complete quest 0, fast-forward, then claim
    store.claimQuestReward(0)
    expect(store.getState().questline.quests[1].status).toBe('locked')
  })

  it('sets allQuestsCompletedAt when all quests reach unclaimed', () => {
    // Setup: Complete all quests
    expect(store.getState().questline.allQuestsCompletedAt).toBeGreaterThan(0)
  })
})
```

### 6.4 Selector Tests: `selectors.test.ts`

```typescript
describe('useQuestlineViewModel', () => {
  it('includes phase in view model', () => {
    // Active questline
    expect(viewModel.phase).toBe('active')
  })

  it('calculates correct timerTarget for claim phase', () => {
    // Fast-forward to claim phase
    expect(viewModel.timerTarget).toBe(expiresAt + claimWindow * 60 * 1000)
  })

  it('maps quest displayStatus correctly', () => {
    // Quest in_progress during claim phase
    expect(viewModel.quests[0].displayStatus).toBe('missed')
  })
})
```

---

## Implementation Order

1. **Types & Constants** (30 min)
   - Add new types to `types.ts`
   - Add claim window options to `constants.ts`

2. **Phase Utilities** (45 min)
   - Create `calculatePhase.ts` with tests
   - Create `getDisplayStatus.ts` with tests

3. **Store Updates** (1 hr)
   - Add `allQuestsCompletedAt` tracking
   - Update `recordSpin` with phase check
   - Update `claimQuestReward` with phase-aware unlock
   - Update `claimBonusReward` with phase check

4. **Selector Updates** (30 min)
   - Add phase-derived values to view model
   - Update quest view models with displayStatus

5. **Editor UI** (30 min)
   - Create `ClaimWindowSelector.tsx`
   - Update `QuestlineSimulatorSection.tsx`
   - Update `LiveStatusDisplay.tsx`

6. **Dialog UI** (30 min)
   - Update `GlobalDialogs.tsx`
   - Optional: Update `QuestCard.tsx` with missed overlay

7. **Home Icons** (15 min)
   - Add claim phase urgency indicator

8. **Integration Tests** (30 min)
   - Full lifecycle tests

**Total estimated time: ~4 hours**

---

## Validation Checklist

- [ ] Phase calculates correctly at all boundaries
- [ ] Early completion triggers claim phase immediately
- [ ] Claims work in claim phase, blocked in expired
- [ ] Progress blocked in claim and expired phases
- [ ] Sequential unlock disabled during claim phase
- [ ] Timer shows correct label and target for each phase
- [ ] Display status maps correctly for all phase/status combinations
- [ ] Figma assets map correctly for all display statuses
- [ ] Editor allows setting claim window
- [ ] Live status shows phase indicator
- [ ] Home icons show urgency during claim phase

