# Tournament Swimlane Feature Plan

## Overview

Add a mock tournament swimlane to the lobby that allows testing the full user journey from seeing a tournament in the lobby, clicking through to view details, joining, playing eligible games, and seeing leaderboard updates.

**Focus**: Main use case testing (UI, click paths, user journey) - NOT a fully configurable tournament system.

---

## User Journey to Test

1. **Lobby View**: User sees tournament swimlane with active tournaments
2. **Tournament Tile**: Shows timer, prize pool, current position, join/open button
3. **Tournament Dialog**: View overview, prizes/leaderboard, and eligible games
4. **Join Tournament**: Click join button to participate
5. **Play Game**: Navigate to slot machine that's connected to tournament
6. **Score Updates**: Spins contribute to tournament score
7. **Leaderboard**: See position change after playing
8. **End State**: Tournament ends, see final position and rewards

---

## Files to Create

### 1. Types Definition
**File**: `src/playfame/types/tournament.d.ts`

```typescript
export type TournamentStatus = 'RUNNING' | 'UPCOMING' | 'ENDED'

export interface TournamentConfig {
  minBetAmount: number
  maxAmountOfRounds: number | null  // null = unlimited
  currency: 'SC' | 'GC'
}

export interface TournamentPrize {
  startPosition: number
  endPosition: number
  scAmount: number
  gcAmount: number
}

export interface PrizePool {
  sc: number
  gc: number
  freeSpins: number
}

export interface LeaderboardEntry {
  rank: number
  displayName: string
  score: number
  isYou: boolean
}

export interface Tournament {
  code: string
  title: string
  icon: string
  startDate: string
  endDate: string
  status: TournamentStatus
  joined: boolean
  totalJoins: number
  currentPlace: number | null
  currentScore: number
  config: TournamentConfig
  prizes: TournamentPrize[]
  prizePool: PrizePool
  eligibleGameCodes: string[]
}
```

### 2. Mock Data
**File**: `src/playfame/data/tournaments.json`

```json
{
  "tournaments": [
    {
      "code": "weekly-slots-showdown",
      "title": "Weekly Slots Showdown",
      "icon": "/assets/images/tournaments/weekly-showdown.png",
      "startDate": "2025-01-01T00:00:00Z",
      "endDate": "2025-01-07T23:59:59Z",
      "status": "RUNNING",
      "joined": false,
      "totalJoins": 1247,
      "currentPlace": null,
      "currentScore": 0,
      "config": {
        "minBetAmount": 0.10,
        "maxAmountOfRounds": null,
        "currency": "SC"
      },
      "prizes": [
        { "startPosition": 1, "endPosition": 1, "scAmount": 500, "gcAmount": 0 },
        { "startPosition": 2, "endPosition": 2, "scAmount": 250, "gcAmount": 0 },
        { "startPosition": 3, "endPosition": 3, "scAmount": 100, "gcAmount": 0 },
        { "startPosition": 4, "endPosition": 10, "scAmount": 50, "gcAmount": 0 }
      ],
      "prizePool": { "sc": 2000, "gc": 0, "freeSpins": 0 },
      "eligibleGameCodes": ["fruit-frenzy"]
    },
    {
      "code": "high-roller-challenge",
      "title": "High Roller Challenge",
      "icon": "/assets/images/tournaments/high-roller.png",
      "startDate": "2025-01-03T00:00:00Z",
      "endDate": "2025-01-10T23:59:59Z",
      "status": "RUNNING",
      "joined": true,
      "totalJoins": 523,
      "currentPlace": 15,
      "currentScore": 2450,
      "config": {
        "minBetAmount": 1.00,
        "maxAmountOfRounds": 100,
        "currency": "SC"
      },
      "prizes": [
        { "startPosition": 1, "endPosition": 1, "scAmount": 1000, "gcAmount": 5000 },
        { "startPosition": 2, "endPosition": 5, "scAmount": 500, "gcAmount": 2500 },
        { "startPosition": 6, "endPosition": 20, "scAmount": 100, "gcAmount": 500 }
      ],
      "prizePool": { "sc": 5000, "gc": 25000, "freeSpins": 50 },
      "eligibleGameCodes": ["fruit-frenzy"]
    }
  ],
  "leaderboard": [
    { "rank": 1, "displayName": "SlotKing99", "score": 15420, "isYou": false },
    { "rank": 2, "displayName": "LuckySpinner", "score": 12350, "isYou": false },
    { "rank": 3, "displayName": "JackpotJenny", "score": 9870, "isYou": false },
    { "rank": 4, "displayName": "CasinoMaster", "score": 8100, "isYou": false },
    { "rank": 5, "displayName": "SpinToWin", "score": 7500, "isYou": false }
  ]
}
```

### 3. Tournament Store
**File**: `src/playfame/stores/useTournamentStore.ts`

State to manage:
- `tournaments: Map<string, Tournament>` - All tournaments
- `activeTournamentCode: string | null` - Currently active tournament for gameplay
- `leaderboard: LeaderboardEntry[]` - Mock leaderboard

Actions:
- `joinTournament(code: string)` - Join a tournament
- `recordSpin(bet: number, win: number)` - Add score from slot machine spin
- `setActiveTournament(code: string | null)` - Set which tournament user is playing
- `updateLeaderboard()` - Simulate leaderboard changes
- `reset()` - Reset all tournament state

Selectors with useShallow:
- `useTournamentData()` - Get tournaments list
- `useTournamentActions()` - Get actions
- `useActiveTournament()` - Get currently active tournament
- `useTournamentByCode(code: string)` - Get specific tournament

### 4. Swimlane Component
**File**: `src/playfame/components/lobby/TournamentSwimlane/TournamentSwimlane.tsx`

Structure (following native TournamentsSwimlane):
```tsx
<div className="tournament-swimlane">
  <div className="tournament-swimlane__header">
    <h3>Tournaments</h3>
    <button className="info-button">ℹ️</button>
  </div>
  <div className="tournament-swimlane__list">
    {tournaments.map(t => <TournamentCard key={t.code} tournament={t} />)}
  </div>
</div>
```

### 5. Tournament Card Component
**File**: `src/playfame/components/lobby/TournamentSwimlane/TournamentCard.tsx`

Following native TournamentCard structure:
- Background image with gradient overlay
- Status label (RUNNING, UPCOMING, ENDED)
- Position label if joined (#15)
- Timer countdown
- Title
- Limits (Min Bet, Spin Limit)
- Stats (Total Joins, Prize Pool)
- Join/Open button

### 6. Tournament Dialog
**File**: `src/playfame/components/dialogs/TournamentDialog/TournamentDialog.tsx`

Simplified version with 3 tabs:
1. **Overview**:
   - Tournament image + timer
   - Your current position card
   - Top 3 leaders display
   - Join button

2. **Prizes/Leaderboard**:
   - List of prize cards with positions and rewards
   - Your position highlighted

3. **Games**:
   - Grid of eligible game tiles
   - Click to navigate to game with tournament active

### 7. In-Game Widget
**File**: `src/playfame/components/game/TournamentWidget.tsx`

Small widget shown during gameplay when tournament is active:
- Current position (#15)
- Current score (2450 pts)
- Time remaining
- Prize for current position (SC 100)
- Click to open tournament dialog

### 8. Editor Section
**File**: `src/demo-ui/components/sections/tournament-simulator/TournamentSimulatorSection.tsx`

Following RandomRewardSimulatorSection pattern:

**Section: Active Tournaments**
- StatusTable showing active tournaments
- Columns: Name, Status, Position, Score
- Select tournament to view details

**Section: Selected Tournament Status**
- Live display of selected tournament
- Current position, score, time remaining
- Quick actions: Add Score, Update Position

**Section: Simulation Controls**
- Simulate score update (+100, +500, +1000)
- Simulate position change
- End tournament early
- Reset all tournaments

---

## Images to Download

Use production PlayFame CDN images where available, placeholder for others:

| Image | Source | Dimensions | Location |
|-------|--------|------------|----------|
| Tournament default bg | `https://prod-pf.b2cdn.net/images/tournaments/bulls_bg.png` | 377x1382 | `public/assets/images/tournaments/` |
| Widget cup | `https://prod-pf.b2cdn.net/images/tournaments/widget_cup.png` | 47x68 | `public/assets/images/tournaments/` |
| 1st place badge | `https://prod-pf.b2cdn.net/images/tournaments/leader1.png` | 48x48 | `public/assets/images/tournaments/` |
| 2nd place badge | `https://prod-pf.b2cdn.net/images/tournaments/leader2.png` | 48x48 | `public/assets/images/tournaments/` |
| 3rd place badge | `https://prod-pf.b2cdn.net/images/tournaments/leader3.png` | 48x48 | `public/assets/images/tournaments/` |
| Money stack 1 | `https://prod-pf.b2cdn.net/images/tournaments/money_1.png` | 48x48 | `public/assets/images/tournaments/` |
| Money stack 2 | `https://prod-pf.b2cdn.net/images/tournaments/money_2.png` | 48x48 | `public/assets/images/tournaments/` |
| Money stack 3 | `https://prod-pf.b2cdn.net/images/tournaments/money_3.png` | 48x48 | `public/assets/images/tournaments/` |
| Weekly showdown | Placeholder | 377x200 | `public/assets/images/tournaments/weekly-showdown.png` |
| High roller | Placeholder | 377x200 | `public/assets/images/tournaments/high-roller.png` |

---

## Integration Points

### 1. LobbyLayout.tsx
Add TournamentSwimlane after CreatorsSwimlane:
```tsx
<CreatorsSwimlane />
<TournamentSwimlane />  {/* NEW */}
<CategoryNavigation />
```

### 2. EditorRightPanel.tsx
Add Tournaments tab:
```tsx
const tabs: Tab[] = [
  { id: 'loyalty', label: 'Loyalty', content: <LoyaltySection /> },
  { id: 'chainoffer', label: 'Chain Offers', content: <ChainOfferSimulatorSection /> },
  { id: 'questline', label: 'Questlines', content: <QuestlineSimulatorSection /> },
  { id: 'randomreward', label: 'Random Rewards', content: <RandomRewardSimulatorSection /> },
  { id: 'tournaments', label: 'Tournaments', content: <TournamentSimulatorSection /> },  // NEW
]
```

### 3. SlotMachine - useSlotSpinEffects.ts
Add tournament score recording:
```tsx
// In recordSpinEffects function
const { activeTournamentCode, recordSpin } = useTournamentStore.getState()
if (activeTournamentCode) {
  recordSpin(totalBet, winAmount)
}
```

### 4. GlobalDialogs.tsx
Add TournamentDialog:
```tsx
{dialogType === 'tournament' && (
  <TournamentDialog
    isOpen={true}
    onClose={closeOffer}
    tournamentCode={selectedOfferId}
  />
)}
```

### 5. GamePage.tsx
Show TournamentWidget when tournament is active:
```tsx
const activeTournament = useActiveTournament()

// In render:
{activeTournament && (
  <TournamentWidget tournament={activeTournament} />
)}
```

---

## Simplified Scoring Logic

For the mock, use simple scoring:
- Each spin adds: `bet amount × 10` base points
- Winning spin bonus: `win amount × 5` extra points
- Example: Bet 1.00 SC, win 5.00 SC = 10 + 25 = 35 points

This is simplified from production which has complex scoring rules.

---

## Implementation Order

1. **Types + Mock Data** - Foundation
2. **Tournament Store** - State management
3. **TournamentCard** - Card component (reusable)
4. **TournamentSwimlane** - Lobby integration
5. **TournamentDialog** - Full tournament view
6. **TournamentSimulatorSection** - Editor controls
7. **SlotMachine Integration** - Score recording
8. **TournamentWidget** - In-game display
9. **Download Images** - Visual polish
10. **Testing + Polish** - User journey verification

---

## Key Simplifications from Production

| Production | Mock |
|------------|------|
| WebSocket for real-time leaderboard | Static leaderboard with manual updates |
| Complex scoring rules from backend | Simple bet × multiplier |
| Multiple game eligibility checks | All games eligible by default |
| Full tournament lifecycle (scheduled, registration, etc.) | Just RUNNING/ENDED states |
| Backend-driven prizes | Static prize structure |
| Real player data | Mock player names |

---

## Success Criteria

The feature is complete when:

1. ✅ Tournament swimlane appears in lobby with 2+ tournaments
2. ✅ Tournament cards show all required info (timer, prizes, position)
3. ✅ Clicking card opens tournament dialog
4. ✅ Can join tournament from dialog
5. ✅ Playing slot machine updates tournament score
6. ✅ In-game widget shows tournament status
7. ✅ Editor tab allows controlling tournament state
8. ✅ Full user journey is testable end-to-end
