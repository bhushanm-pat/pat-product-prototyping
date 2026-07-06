# New Shop Implementation Plan — "Best of Class"

**Route:** `/shop-new`
**Date:** 2026-03-10
**Source:** `research-20260310-204451/synthesis.md` (58 evidence items, 84.5% HIGH confidence)

---

## 1. Architecture Overview

### 1.1 Domain Placement

```
src/playfame/
├── pages/
│   └── ShopNewPage.tsx              # Route-level page component
├── components/
│   └── shop-new/
│       ├── ShopNewHeroBanner/       # §2.1 — Featured deal banner
│       │   ├── ShopNewHeroBanner.tsx
│       │   └── ShopNewHeroBanner.css
│       ├── DailyReward/             # §7.6 — Free daily reward
│       │   ├── DailyReward.tsx
│       │   └── DailyReward.css
│       ├── PackageCard/             # §4.1 — Offer card component
│       │   ├── PackageCard.tsx
│       │   └── PackageCard.css
│       ├── PackageGrid/             # §2.1 — 3x2 grid section
│       │   ├── PackageGrid.tsx
│       │   └── PackageGrid.css
│       ├── BundleSection/           # §3.3 — Bundles with extras
│       │   ├── BundleSection.tsx
│       │   └── BundleSection.css
│       ├── BundleCard/              # Individual bundle card
│       │   ├── BundleCard.tsx
│       │   └── BundleCard.css
│       ├── CountdownTimer/          # §6.1 — Live countdown
│       │   ├── CountdownTimer.tsx
│       │   └── CountdownTimer.css
│       ├── BonusWheel/              # Random reward wheel overlay
│       │   ├── BonusWheel.tsx
│       │   └── BonusWheel.css
│       ├── CardPackReveal/          # Card pack reveal animation
│       │   ├── CardPackReveal.tsx
│       │   └── CardPackReveal.css
│       ├── PostPurchaseUpsell/      # §7.5 — Post-purchase bonus offer
│       │   ├── PostPurchaseUpsell.tsx
│       │   └── PostPurchaseUpsell.css
│       ├── PiggyBank/              # §1.8 — Piggy bank mechanic
│       │   ├── PiggyBank.tsx
│       │   └── PiggyBank.css
│       └── index.ts                 # Barrel exports
├── data/
│   └── shopNewData.ts               # Offer data + processing
├── stores/
│   └── shopNewStore.ts              # Zustand store for shop state
├── types/
│   └── shopNew.d.ts                 # TypeScript definitions
└── hooks/
    └── useCountdown.ts              # Countdown timer hook
```

### 1.2 Route Registration

Add to `src/router.tsx`:
```tsx
{ path: '/shop-new', element: <ShopNewPage /> }
```

### 1.3 Store Design (Zustand 5 + useShallow)

```ts
interface ShopNewState {
  // Daily reward
  dailyRewardClaimed: boolean
  dailyRewardClaimedAt: number | null

  // Piggy bank
  piggyBankBalance: number
  piggyBankBroken: boolean

  // Purchase history (for mock personalization)
  purchaseCount: number
  totalSpent: number
  lastPurchaseAt: number | null

  // Active offer timers
  heroBannerExpiresAt: number | null
  dailyDealExpiresAt: number | null

  // Actions
  claimDailyReward: () => void
  breakPiggyBank: () => void
  recordPurchase: (amount: number) => void
  setHeroBannerExpiry: (expiresAt: number) => void
  setDailyDealExpiry: (expiresAt: number) => void
}
```

---

## 2. Page Layout — Top to Bottom

The page follows the synthesis §2.1 **featured-plus-grid hybrid** pattern exactly.

### Section 1: Hero Banner (Full-Width)

**Source:** §2.1 item 1, §4.5, §6.1

- Full-width banner at the top of scroll
- Displays the current featured offer: **first-purchase bonus** for new users OR **daily deal** for returning users
- Contains: large background image, offer title, GC + SC amounts, countdown timer, CTA button
- Timer format: "Ends in 2h 34m" with live second-by-second update
- CTA button in bottom-right (thumb zone)
- Gradient overlay from bottom for text readability
- Height: ~200px on mobile

**First-Purchase Banner Content:**
- Title: "WELCOME BONUS"
- Subtitle: "3x Gold Coins — Only Available Once!"
- Amount: "60,000 Gold Coins + FREE 25 Sweepstake Coins"
- Price: "~~$24.99~~ $9.99"
- Timer: "Offer expires in 2d 23h"
- Background: Festive coin burst image

**Daily Deal Banner Content (for returning users):**
- Title: "TODAY'S DEAL"
- Subtitle: "40% Bonus — Today Only!"
- Amount: "35,000 Gold Coins + FREE 18 Sweepstake Coins"
- Price: "$9.99"
- Timer: "Refreshes in 14h 22m"
- Background: Rotating themed backgrounds

### Section 2: Free Daily Reward

**Source:** §2.1 item 2, §7.6

- Compact horizontal bar below the hero banner
- Gift icon on the left, "Claim Your Free Daily Gold Coins" text, green claim button on the right
- Awards 500 GC + 1 SC daily
- After claiming: shows "Claimed! Come back tomorrow" with a checkmark
- Purpose: drives daily shop visits (§7.6 — etermax case study), creates reciprocity before paid offers
- Notification dot on shop icon when unclaimed (controlled via store)

### Section 3: Gold Coin Packages — 3x2 Grid

**Source:** §2.1 item 3, §3.1, §1.2

The core product lineup. 6 packages in a 3-column, 2-row grid. All visible without scrolling. Each package is a `PackageCard` component.

#### 3.1 Tier Definitions

| Position | Tier | Price | GC | SC | Free Spins | Card Packs | Wheel | Role | Badge |
|-|-|-|-|-|-|-|-|-|-|
| Top-Left | Premium | $99.99 | 500,000 | 250 | 50 | 2× Legendary | Yes | Whale anchor | "PREMIUM" gold |
| Top-Center | Large | $49.99 | 200,000 | 100 | 25 | 1× Epic | Yes | High-value | — |
| Top-Right | Standard | $19.99 | 55,000 | 25 | 15 | 1× Rare | No | **Best Value** target | "BEST VALUE" green |
| Bottom-Left | Mid | $9.99 | 25,000 | 12 | 10 | — | No | First-timer target | "POPULAR" cyan |
| Bottom-Center | Small | $4.99 | 8,000 | 4 | — | — | No | Low-commitment | — |
| Bottom-Right | Micro | $0.99 | 1,500 | 1 | — | — | No | Trial/impulse | "STARTER" |

#### 3.2 Bonus Escalation (Non-Linear)

| Tier | Price | GC | GC/$ | Premium vs Base | Recommended Range |
|-|-|-|-|-|-|
| Micro | $0.99 | 1,500 | 1,515 | Base (0%) | 0% |
| Small | $4.99 | 8,000 | 1,603 | +5.8% | +20% target |
| Mid | $9.99 | 25,000 | 2,503 | +65% | +50% target |
| Standard | $19.99 | 55,000 | 2,751 | +81% | +80% target |
| Large | $49.99 | 200,000 | 4,001 | +164% | +120% target |
| Premium | $99.99 | 500,000 | 5,001 | +230% | +150% target |

The escalation exceeds playbook minimums at every tier, creating a clear "spend more = get more per dollar" incentive.

#### 3.3 Decoy Effect

The $9.99 Mid tier at 2,503 GC/$ and the $19.99 Standard at 2,751 GC/$ create a clear value jump (+81% vs +65%). But the real decoy is the absence of a $14.99 tier — the jump from $9.99 to $19.99 with a dramatic GC increase (25K → 55K, more than 2x) plus the "BEST VALUE" badge makes $19.99 the obvious choice for anyone considering spending more than $9.99.

#### 3.4 Offer Composition Types

Every offer follows one of these composition patterns:

**Type A: GC Only** (Micro $0.99)
- Gold Coins only, no SC, no extras
- Lowest friction entry point
- "STARTER" badge

**Type B: GC + SC** (Small $4.99, Mid $9.99)
- Gold Coins + Free Sweepstake Coins
- Standard dual-currency package
- SC shown as green "BONUS" pill

**Type C: GC + SC + Free Spins** (Standard $19.99, Large $49.99)
- Gold Coins + Free Sweepstake Coins + Free Spins
- Three-component value stack
- Free Spins shown as cyan pill

**Type D: GC + SC + Free Spins + Wheel + Card Packs** (Premium $99.99, Large $49.99)
- Full value stack with bonus wheel and card packs
- Card pack count: 1 or 2 based on tier
- Wheel shown as golden "BONUS WHEEL" badge overlay
- Card packs shown as a small icon row at bottom of card

#### 3.5 Card Pack Tiers

- **Rare Pack** (Standard $19.99): 3 cards, guaranteed 1 Rare
- **Epic Pack** (Large $49.99): 5 cards, guaranteed 1 Epic
- **Legendary Pack** (Premium $99.99): 5 cards, guaranteed 1 Legendary — 2 packs included

#### 3.6 Random Reward Wheel

Offers with a wheel include a post-purchase bonus wheel spin that awards one of:
- Extra GC (10-50% of package value)
- Extra SC (5-25% of package SC value)
- Extra Free Spins (5-15)
- Exclusive avatar frame (rare drop)

The wheel is presented after the purchase success screen, before returning to the shop.

### Section 4: Bundles Section

**Source:** §3.3, §3.4

Below the grid, accessible via scroll. 2-3 horizontal full-width bundle cards.

#### Bundle 1: "Slot Starter Kit" — $14.99

- 30,000 GC + 15 SC + 20 Free Spins + 1 Rare Card Pack
- Shows component breakdown: "30,000 GC ($9.99 value) + 15 SC + 20 Spins ($4.99 value) + Rare Pack ($2.99 value) = $17.97 value for $14.99"
- Purple gradient border to differentiate from standard packages

#### Bundle 2: "VIP Power Pack" — $29.99

- 80,000 GC + 40 SC + 30 Free Spins + 1 Epic Card Pack + Bonus Wheel
- "BEST BUNDLE" badge
- Gold gradient border
- Component breakdown shown

#### Bundle 3: "Ultimate Collector's Bundle" — $79.99

- 350,000 GC + 175 SC + 50 Free Spins + 2 Legendary Card Packs + Bonus Wheel
- "LIMITED" badge with countdown timer (24h rotation)
- Premium gold/purple gradient border
- Most extras, most visual weight

### Section 5: Piggy Bank

**Source:** §1.8

- Compact card showing a piggy bank illustration with accumulated GC
- Fills with 50-100 GC per gameplay session (simulated)
- "Break Open" button for $1.99 — unlocks accumulated coins
- Shows current balance: "Your piggy bank: 2,340 GC"
- Pulsing animation when balance > 1000 GC

### Section 6: Footer

- Legal disclaimer: "Gold Coins are for entertainment purposes only. Free Sweepstake Coins can be redeemed for prizes."
- "No Purchase Necessary" link (AMOE compliance, §10.4)
- Terms and Sweepstake Rules links

---

## 3. PackageCard Component — Detailed Anatomy

**Source:** §4.1, §4.2, §2.4

Each card in the 3x2 grid is a `PackageCard` with this visual structure:

```
┌─────────────────────────────┐
│ [BEST VALUE]  badge (opt.)  │ ← Tier 2: Badge overlay
│                             │
│     ╔═══════════════╗       │
│     ║  🪙🪙🪙🪙🪙  ║       │ ← Tier 1: Coin pile hero image
│     ║  🪙🪙🪙🪙🪙  ║       │    (scaled by tier — bigger pile = more coins)
│     ╚═══════════════╝       │
│                             │
│    500,000                  │ ← Tier 1: GC amount (large, bold, white)
│    Gold Coins               │
│                             │
│  ┌─FREE SC 250──┐           │ ← Tier 2: SC bonus pill (green gradient)
│  └──────────────┘           │
│  ┌─+50 FREE SPINS─┐        │ ← Tier 2: Free Spins pill (cyan gradient)
│  └─────────────────┘        │
│  🃏🃏  ⚡ BONUS WHEEL       │ ← Card pack icons + wheel badge (if applicable)
│                             │
│  ┌───────────────────────┐  │
│  │    ~~$149.99~~        │  │ ← Tier 3: Reference price (strikethrough)
│  │      $99.99           │  │ ← Tier 1: Price button (pink gradient CTA)
│  └───────────────────────┘  │
│                             │
│     +230% value             │ ← Tier 2: Value indicator
└─────────────────────────────┘
```

### Card Visual Hierarchy Rules

1. **Coin pile image**: Proportional to package value. 6 distinct images:
   - Level 1: few coins (Micro)
   - Level 2: small stack (Small)
   - Level 3: medium pile (Mid)
   - Level 4: large pile (Standard)
   - Level 5: treasure chest half-open (Large)
   - Level 6: overflowing treasure chest (Premium)

2. **"Best Value" card**: 10% wider than siblings, green glow border, "BEST VALUE" badge top-center, subtle shimmer animation

3. **Premium card**: Gold border, "PREMIUM" badge, darker background gradient, larger coin image

4. **Standard cards**: Purple border (#7a468e), standard background (var(--color-base-10))

5. **Price button**: Full-width, pink gradient (`--gradient-shop-button`), 50px height, charm pricing

6. **Value indicator**: Small text below price button showing "X% more value" compared to base tier

### Card Sizing

- Grid gap: 8px
- Card width: `calc((100% - 16px) / 3)` (3 columns with 8px gap × 2)
- Card height: auto, min ~280px
- "Best Value" card: `calc((100% - 16px) / 3 * 1.1)` — 10% wider via negative margin trick
- Padding: 12px internal
- Border-radius: 20px (slightly less than current 30px for tighter grid)

---

## 4. BundleCard Component

Full-width horizontal cards below the grid.

```
┌──────────────────────────────────────────────┐
│ [BEST BUNDLE]                     ⏱ 23:45:12 │
│                                               │
│  🪙🪙🪙     80,000 Gold Coins                │
│             + FREE SC 40                      │
│             + 30 Free Spins                   │
│             + 1× Epic Card Pack               │
│             + Bonus Wheel Spin                 │
│                                               │
│  ┌─ Value Breakdown ─────────────────────┐   │
│  │ 80K GC ($19.99) + 40 SC + 30 Spins   │   │
│  │ ($7.99) + Epic Pack ($4.99) = $32.97  │   │
│  └───────────────────────────────────────┘   │
│                                               │
│        ┌────── ~~$49.99~~ $29.99 ──────┐      │
│        └───────────────────────────────┘      │
└──────────────────────────────────────────────┘
```

---

## 5. Countdown Timer Component

**Source:** §6.1

- Live updating every second
- Format: "2h 34m 12s" (hours > 0) or "34m 12s" (< 1 hour) or "12s" (< 1 minute)
- Color transitions: white → yellow (< 1 hour) → red (< 5 minutes)
- Pulse animation when < 5 minutes
- After expiration: offer genuinely disappears (authentic scarcity per §6.5)

### Timer Hook: `useCountdown(expiresAt: number)`

```ts
interface CountdownResult {
  timeLeft: number         // milliseconds remaining
  formatted: string        // "2h 34m 12s"
  isExpired: boolean
  isUrgent: boolean        // < 5 minutes
  isWarning: boolean       // < 1 hour
}
```

---

## 6. Post-Purchase Flow

**Source:** §7.5

### 6.1 Standard Flow (No Wheel)

1. Tap Buy → CheckoutDialog opens
2. Confirm payment → Processing spinner (1.5s)
3. Success screen with celebration animation
4. "Continue Shopping" or "Back to Games"

### 6.2 Flow With Bonus Wheel

1. Tap Buy → CheckoutDialog opens
2. Confirm payment → Processing spinner (1.5s)
3. Success screen (brief, 1s)
4. Auto-transition to BonusWheel overlay
5. User taps "SPIN" → wheel spins (3s)
6. Wheel lands → bonus reward revealed with celebration
7. Total purchase summary shown
8. "Continue Shopping" or "Back to Games"

### 6.3 Flow With Card Packs

1. After success (and wheel if applicable)
2. CardPackReveal overlay shows card pack(s)
3. User taps to flip cards one by one
4. Each card flip has a reveal animation
5. Summary of all cards received
6. "Continue Shopping" or "Back to Games"

### 6.4 Post-Purchase Upsell

**Source:** §7.5

After the entire purchase flow (success + wheel + cards), show a compact upsell bar:
- "Add 20% more Gold Coins for just $2.99!"
- Small CTA button
- Auto-dismisses after 10 seconds if not tapped
- Shows only once per purchase

---

## 7. Piggy Bank Mechanic

**Source:** §1.8

- Visual: 3D-style piggy bank illustration with a fill level indicator
- Fills with 50-100 GC per mock "gameplay session" (simulated via a button in the demo UI harness)
- When balance > 500 GC: subtle bounce animation every 10 seconds
- "Break Open for $1.99" button appears when balance > 500 GC
- Breaking triggers a coin burst celebration animation
- Coins are added to wallet immediately
- Piggy bank resets to 0 after breaking
- Max accumulation: 10,000 GC

---

## 8. Visual Design Specifications

### 8.1 Color Palette (Within PlayFame Theme)

| Element | Token | Value |
|-|-|-|
| Card background | `--color-base-10` | `oklch(35.4% 0.157 303.6)` |
| Card border (standard) | `--color-base-20` | `oklch(48.6% 0.124 315.9)` |
| Card border (Best Value) | `--color-green-500` | `oklch(80.2% 0.192 130.7)` |
| Card border (Premium) | `--color-gold` | `oklch(91.3% 0.172 99)` |
| Best Value glow | `--color-green-400` | `oklch(93.3% 0.176 128.3)` |
| GC amount text | `--color-base-100` | white |
| SC pill background | `--gradient-shop-sc` | green gradient |
| FS pill background | `--gradient-shop-fs` | cyan gradient |
| Buy button | `--gradient-shop-button` | pink gradient |
| Timer text (normal) | `--color-base-100` | white |
| Timer text (warning) | `--color-warning` | yellow |
| Timer text (urgent) | `--color-error` | red |
| Badge (Best Value) | `--color-green-400` | bright green |
| Badge (Premium) | `--color-gold` | gold |
| Badge (Popular) | `--color-cyan-bright` | cyan |
| Badge (Starter) | `--color-base-40` | light purple |
| Daily reward bar | `--color-accent-secondary` | green |
| Piggy bank | `--color-pink-400` | pink |
| Bundle border | `--color-base-30` | purple |
| Hero banner overlay | `oklch(0% 0 0 / 0.6)` | semi-black |

### 8.2 Typography

| Element | Font | Size | Weight |
|-|-|-|-|
| GC amount | Lato | 28px (grid) / 36px (Premium) | 900 |
| GC sublabel | Lato | 12px | 700 |
| SC pill | Lato | 12px | 900 |
| FS pill | Lato | 12px | 900 |
| Price button | Lato | 16px | 900 |
| Old price | Lato | 11px | 700 |
| Value indicator | Lato | 10px | 600 |
| Badge text | DaysOne | 10px | 400 |
| Section title | Lato | 20px | 600 |
| Hero banner title | DaysOne | 24px | 400 |
| Hero banner subtitle | Lato | 14px | 600 |
| Timer | DaysOne | 14px | 400 |
| Bundle title | DaysOne | 16px | 400 |
| Bundle breakdown | Lato | 11px | 400 |

### 8.3 Card Dimensions

| Element | Value |
|-|-|
| Grid columns | 3 |
| Grid gap | 8px |
| Card min-height | 280px |
| Card border-radius | 20px |
| Card border-width | 2px (standard) / 3px (Best Value) / 3px (Premium) |
| Coin image height | 60-80px (scaled by tier) |
| Buy button height | 44px |
| SC pill height | 22px |
| FS pill height | 22px |
| Badge height | 20px |
| Badge border-radius | 10px |

---

## 9. Data Model

### 9.1 ShopNewOffer Type

```ts
interface ShopNewOffer {
  id: string
  tier: 'micro' | 'small' | 'mid' | 'standard' | 'large' | 'premium'
  title: string
  price: number
  oldPrice?: number
  currency: string

  // Currency amounts
  goldCoins: number
  sweepstakeCoins: number
  freeSpins: number

  // Extras
  cardPacks: CardPackConfig[]
  hasWheel: boolean

  // Display
  badge?: 'best_value' | 'premium' | 'popular' | 'starter' | 'limited' | 'best_bundle'
  coinImageLevel: 1 | 2 | 3 | 4 | 5 | 6
  bonusPercentage: number        // e.g., 81 for "+81% value"
  valuePerDollar: number         // GC per dollar

  // Timing
  expiresAt?: number             // Unix timestamp for limited offers
  isRotating?: boolean           // Daily/weekly rotation flag

  // Composition type
  compositionType: 'gc_only' | 'gc_sc' | 'gc_sc_fs' | 'gc_sc_fs_wheel_cards'

  // Grid position (1-6 for main grid, 0 for bundles)
  gridPosition: number
}

interface CardPackConfig {
  rarity: 'common' | 'rare' | 'epic' | 'legendary'
  cardCount: number
  guaranteedRarity: 'common' | 'rare' | 'epic' | 'legendary'
}

interface BundleOffer extends ShopNewOffer {
  componentBreakdown: ComponentValue[]
  totalComponentValue: number
}

interface ComponentValue {
  label: string
  estimatedValue: number
}

interface WheelReward {
  type: 'gc' | 'sc' | 'spins' | 'avatar_frame'
  amount: number
  label: string
  probability: number  // 0-1
  color: string
}

interface DailyRewardConfig {
  gcAmount: number
  scAmount: number
  resetHour: number  // UTC hour for daily reset
}
```

### 9.2 Offer Data (Static JSON)

All 6 grid packages + 3 bundles + hero banner + piggy bank config defined in `shopNewData.ts`.

---

## 10. Interaction Specifications

### 10.1 Card Tap → Purchase

1. User taps a PackageCard buy button
2. Card scales down 3% (whileTap)
3. CheckoutDialog opens with offer details
4. CheckoutDialog shows GC amount in buy button text: "Buy 55,000 Gold Coins — $19.99"
5. Purchase flow proceeds per §6

### 10.2 Hero Banner → Purchase

1. User taps hero banner CTA
2. Banner CTA scales down
3. CheckoutDialog opens with featured offer
4. Same purchase flow

### 10.3 Daily Reward Claim

1. User taps "Claim" button
2. Button transforms to loading spinner (0.5s)
3. Coin burst animation plays
4. +500 GC and +1 SC added to wallet
5. Button text changes to "Claimed! ✓"
6. Bar background shifts to muted
7. State persisted in store (resets at UTC midnight)

### 10.4 Piggy Bank Break

1. User taps "Break Open — $1.99"
2. CheckoutDialog opens with piggy bank offer
3. On success: piggy bank shatter animation
4. Coins cascade into wallet
5. Piggy bank resets to 0

### 10.5 Bundle Purchase

Same as card purchase but with component breakdown visible in checkout.

---

## 11. Accessibility

- All images have descriptive alt text
- Color contrast ratios: WCAG AA minimum (4.5:1 for text, 3:1 for UI)
- Buy buttons are focusable and keyboard-accessible
- Countdown timers use `aria-live="polite"` for screen reader updates
- Card grid uses semantic `<article>` elements
- Section headers use proper `<h2>` / `<h3>` hierarchy
- Focus trap in modals (CheckoutDialog, BonusWheel)

---

## 12. Performance

- Coin pile images: WebP format, lazy-loaded below fold
- All images preloaded in hero banner for instant display
- PackageCard: `memo()` wrapped, re-renders only on prop change
- Grid layout: CSS Grid (not flex-wrap) for precise 3-column control
- Countdown timer: single `requestAnimationFrame` loop shared across all timers
- Store subscriptions: `useShallow` for all Zustand selectors
- CSS animations preferred over JS-driven animations where possible

---

## 13. Image Assets Required

### Hero Banner
1. `hero-welcome-bg.webp` — Festive coin burst background (1200×400, no transparency)
2. `hero-daily-deal-bg.webp` — Rotating deal background (1200×400, no transparency)

### Coin Piles (6 levels, need transparency for card overlay)
3. `coins-level-1.png` — Few scattered coins (200×150, transparent)
4. `coins-level-2.png` — Small coin stack (200×150, transparent)
5. `coins-level-3.png` — Medium coin pile (200×150, transparent)
6. `coins-level-4.png` — Large coin pile (200×150, transparent)
7. `coins-level-5.png` — Half-open treasure chest with coins (200×150, transparent)
8. `coins-level-6.png` — Overflowing treasure chest (200×150, transparent)

### UI Elements (need transparency)
9. `badge-best-value.png` — Green "BEST VALUE" ribbon badge (120×40, transparent)
10. `badge-premium.png` — Gold "PREMIUM" ribbon badge (120×40, transparent)
11. `badge-popular.png` — Cyan "POPULAR" ribbon badge (120×40, transparent)
12. `daily-reward-gift.png` — Gift box icon (80×80, transparent)
13. `piggy-bank.png` — 3D piggy bank illustration (200×200, transparent)
14. `piggy-bank-broken.png` — Shattered piggy bank (200×200, transparent)
15. `bonus-wheel-badge.png` — Golden "BONUS WHEEL" badge (100×30, transparent)
16. `card-pack-rare.png` — Rare card pack (60×80, transparent)
17. `card-pack-epic.png` — Epic card pack (60×80, transparent)
18. `card-pack-legendary.png` — Legendary card pack (60×80, transparent)

### Bundle Backgrounds
19. `bundle-bg-starter.webp` — Slot machine themed (800×200, no transparency)
20. `bundle-bg-vip.webp` — VIP purple/gold themed (800×200, no transparency)
21. `bundle-bg-collector.webp` — Collector treasure themed (800×200, no transparency)

**Total: 21 images**

---

## 14. CSS Architecture

All styles scoped under `[data-playfame]` per project convention. New tokens added to `tokens.css` for shop-new specific values:

```css
/* Shop New Tokens */
--shop-new-grid-cols: 3;
--shop-new-grid-gap: 8px;
--shop-new-card-radius: 20px;
--shop-new-card-min-height: 280px;
--shop-new-card-border: 2px;
--shop-new-card-best-value-border: 3px;
--shop-new-card-premium-border: 3px;
--shop-new-hero-height: 200px;
--shop-new-daily-reward-height: 56px;
--shop-new-bundle-height: 180px;
--shop-new-piggy-height: 120px;
--gradient-shop-new-best-value-glow: 0 0 20px oklch(93.3% 0.176 128.3 / 0.4);
--gradient-shop-new-premium-glow: 0 0 20px oklch(91.3% 0.172 99 / 0.4);
```

---

## 15. Animation System

**Stack:** Motion 12 (`motion/react`) + CSS @keyframes
**Constraint:** All animations must be RN-portable — no pseudo-elements, no box-shadows, no radial gradients, no blur/backdrop-filter, no clip-path. Only transforms, opacity, color, linear gradients, and layout animations.
**Accessibility:** All animations respect `prefers-reduced-motion` — reduced to opacity-only fades.

### 15.1 Visual Narrative — The Emotional Arc

| Act | Time | Feel | Key Animations |
|-|-|-|-|
| Arrival | 0–1.7s | "Welcome to something special" | Hero fade, card stagger, section cascade |
| Exploration | Ongoing | "Look at all these opportunities" | Shimmer, coin float, badge bob, button pulse |
| Decision | User-driven | "This feels responsive" | Card press, button press, piggy tap |
| Purchase | Triggered | "I made a great choice" | Success burst, wallet roll, upsell slide |
| Return | Next visit | "What's new?" | Daily reward glow, piggy fill, new offers |

### 15.2 Animation Inventory — 24 Animations (8 P1, 10 P2, 6 P3)

| # | Animation | Category | Priority | Implementation |
|-|-|-|-|-|
| 1 | Hero banner entrance | Entrance | P1 | Motion variants |
| 2 | Package card stagger | Entrance | P1 | Motion staggerChildren |
| 3 | Best Value shimmer | Ambient | P1 | Shimmer overlay element |
| 4 | Card press/release | Interaction | P1 | Motion whileTap |
| 5 | Buy button press | Interaction | P1 | Motion whileTap |
| 6 | Piggy bank shatter | Celebration | P1 | Motion useAnimate |
| 7 | Purchase success burst | Celebration | P1 | Motion useAnimate |
| 8 | Upsell slide-in | Celebration | P1 | Motion spring |
| 9 | Daily reward slide-in | Entrance | P2 | Motion variants |
| 10 | Bundle section slide-up | Entrance | P2 | Motion variants |
| 11 | Piggy bank bounce | Entrance | P2 | Motion spring |
| 12 | Timer pulse | Ambient | P2 | Motion animate |
| 13 | Daily reward glow | Ambient | P2 | Motion animate |
| 14 | Buy button idle pulse | Ambient | P2 | Motion animate |
| 15 | Piggy bank tap wobble | Interaction | P2 | Motion animate |
| 16 | Daily reward shake | Interaction | P2 | Motion animate |
| 17 | Timer expiry flash | State | P2 | Motion animate |
| 18 | Piggy bank fill | State | P2 | Motion animate |
| 19 | Coin pile float | Ambient | P3 | Motion animate repeat |
| 20 | Hero parallax drift | Ambient | P3 | Motion animate repeat |
| 21 | Badge float | Ambient | P3 | Motion animate repeat |
| 22 | Card pack flip | Interaction | P3 | Motion animate rotateY |
| 23 | Wallet digit roll | Celebration | P3 | Motion useAnimate |
| 24 | Daily reward claim | Celebration | P3 | Motion sequence |

---

### 15.3 P1 Animation Specifications

All code uses `motion/react` with `<m.div>` syntax. Reduced-motion users get opacity-only transitions.

#### Animation 1: Hero Banner Entrance

**Trigger:** Page mount, 0ms delay
**Duration:** 600ms, easeOut

```tsx
// In ShopNewHeroBanner.tsx
import { m } from 'motion/react'

const heroBannerVariants = {
  hidden: { opacity: 0, scale: 1.02 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.6, ease: 'easeOut' },
  },
}

// Usage:
<m.section
  className="shop-new-hero"
  variants={heroBannerVariants}
  initial="hidden"
  animate="visible"
>
  {/* hero content */}
</m.section>
```

#### Animation 2: Package Card Stagger

**Trigger:** Page mount, 400ms base delay, +80ms per card
**Duration:** 500ms per card, easeOut
**Sequence:** Reading order — top-left → top-center → top-right → bottom-left → bottom-center → bottom-right

```tsx
// In PackageGrid.tsx
import { m } from 'motion/react'

const gridVariants = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: 0.4,
      staggerChildren: 0.08,
    },
  },
}

const cardVariants = {
  hidden: { opacity: 0, y: 24, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.5, ease: 'easeOut' },
  },
}

// Usage:
<m.div
  className="shop-new-grid"
  variants={gridVariants}
  initial="hidden"
  animate="visible"
>
  {packages.map((pkg) => (
    <m.div key={pkg.id} variants={cardVariants}>
      <PackageCard offer={pkg} onBuy={onBuy} />
    </m.div>
  ))}
</m.div>
```

**Anticipation note:** Cards scale from 0.95 (slightly small) to 1.0 — the 5% undershoot creates a subtle "growing into place" feel per Principle 1 (squash/stretch).

#### Animation 3: Best Value Shimmer

**Trigger:** Continuous after entrance, 4s cycle
**Constraint:** No pseudo-elements allowed (RN). Uses a positioned overlay `<m.div>` instead.

```tsx
// In PackageCard.tsx — only rendered for isBestValue cards
import { m } from 'motion/react'

function ShimmerOverlay() {
  return (
    <m.div
      className="shop-new-card__shimmer"
      initial={{ x: '-100%' }}
      animate={{ x: '200%' }}
      transition={{
        duration: 1.2,
        ease: 'easeInOut',
        repeat: Infinity,
        repeatDelay: 2.8, // 1.2s animation + 2.8s pause = 4s cycle
      }}
      aria-hidden="true"
    />
  )
}
```

```css
/* In PackageCard.css */
.shop-new-card__shimmer {
  position: absolute;
  inset: 0;
  width: 50%;
  background: linear-gradient(
    105deg,
    transparent 0%,
    transparent 35%,
    oklch(100% 0 0 / 0.12) 50%,
    transparent 65%,
    transparent 100%
  );
  pointer-events: none;
  z-index: 2;
  border-radius: inherit;
}

/* RN-safe: uses only linear-gradient + transform (translateX via motion) */
```

**Follow-through note (Principle 5):** The shimmer eases in and out rather than linear sweep, giving it a more natural light reflection feel.

#### Animation 4: Card Press/Release

**Trigger:** Touch/mouse press (whileTap)
**Spring config:** stiffness 400, damping 20 (snappy with slight overshoot)

```tsx
// In PackageCard.tsx — wrapping the card article
import { m } from 'motion/react'

<m.article
  className="shop-new-card"
  whileTap={{ scale: 0.97 }}
  transition={{
    type: 'spring',
    stiffness: 400,
    damping: 20,
  }}
>
  {/* card content */}
</m.article>
```

**Squash/stretch (Principle 1):** The 3% scale-down simulates the card being pressed into the surface. The spring overshoot on release creates an elastic "bounce back" — the card briefly scales to ~1.005 before settling at 1.0.

#### Animation 5: Buy Button Press

**Trigger:** Touch/mouse press on buy button
**Best Value button:** Additional idle pulse animation

```tsx
// In PackageCard.tsx — buy button
import { m } from 'motion/react'

// Standard buy button
<m.button
  className="shop-new-card__buy"
  whileTap={{ scale: 0.95 }}
  transition={{
    type: 'spring',
    stiffness: 400,
    damping: 20,
  }}
  onClick={() => onBuy(offer)}
>
  {formattedPrice}
</m.button>

// Best Value buy button — has idle pulse
<m.button
  className="shop-new-card__buy shop-new-card__buy--best-value"
  whileTap={{ scale: 0.95 }}
  animate={{
    scale: [1, 1.03, 1],
  }}
  transition={{
    scale: {
      duration: 2,
      ease: 'easeInOut',
      repeat: Infinity,
    },
  }}
  onClick={() => onBuy(offer)}
>
  {formattedPrice}
</m.button>
```

**Anticipation (Principle 2):** The idle pulse on the Best Value button subtly grows to 1.03 then returns — this creates an "I'm ready to be pressed" anticipation signal that draws the thumb toward it.

#### Animation 6: Piggy Bank Shatter

**Trigger:** User confirms piggy bank break purchase
**Duration:** ~2s total sequence
**Implementation:** `useAnimate` for imperative multi-element control

```tsx
// In PiggyBank.tsx
import { m, useAnimate, AnimatePresence } from 'motion/react'
import { useCallback, useMemo, useState } from 'react'

/** Generate coin particle initial positions and trajectories */
function generateCoinParticles(count: number) {
  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2
    const distance = 80 + Math.random() * 60 // 80-140px
    return {
      id: i,
      targetX: Math.cos(angle) * distance,
      targetY: Math.sin(angle) * distance - 40, // bias upward initially
      rotation: Math.random() * 360,
    }
  })
}

interface PiggyBankShatterProps {
  balance: number
  onBreak: () => void
}

function PiggyBankShatter({ balance, onBreak }: PiggyBankShatterProps) {
  const [isBroken, setIsBroken] = useState(false)
  const [showParticles, setShowParticles] = useState(false)
  const [countUpValue, setCountUpValue] = useState(0)
  const particles = useMemo(() => generateCoinParticles(12), [])

  const handleBreak = useCallback(() => {
    setIsBroken(true)
    setShowParticles(true)

    // Count up animation (1.2s)
    const startTime = performance.now()
    const duration = 1200
    function tick(now: number) {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3)
      setCountUpValue(Math.round(eased * balance))
      if (progress < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)

    // Fade out particles after 800ms
    setTimeout(() => setShowParticles(false), 800)
    // Complete after full animation
    setTimeout(() => onBreak(), 2000)
  }, [balance, onBreak])

  return (
    <div className="shop-new-piggy">
      {/* Piggy bank image crossfade */}
      <AnimatePresence mode="wait">
        <m.img
          key={isBroken ? 'broken' : 'whole'}
          src={
            isBroken
              ? '/assets/images/shop-new/piggy-bank-broken.png'
              : '/assets/images/shop-new/piggy-bank.png'
          }
          alt={isBroken ? 'Broken piggy bank' : 'Piggy bank'}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="shop-new-piggy__image"
        />
      </AnimatePresence>

      {/* Coin particles */}
      {showParticles &&
        particles.map((p) => (
          <m.div
            key={p.id}
            className="shop-new-piggy__coin"
            initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 1 }}
            animate={{
              x: p.targetX,
              y: p.targetY + 60, // gravity pull down
              opacity: 0,
              rotate: p.rotation,
              scale: 0.6,
            }}
            transition={{
              duration: 0.8,
              ease: 'easeOut',
              x: { type: 'spring', stiffness: 100, damping: 12 },
              y: { type: 'spring', stiffness: 80, damping: 10 },
            }}
            aria-hidden="true"
          />
        ))}

      {/* Reward counter */}
      {isBroken && (
        <m.div
          className="shop-new-piggy__reward"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, type: 'spring', stiffness: 300, damping: 25 }}
        >
          +{countUpValue.toLocaleString()} GC
        </m.div>
      )}
    </div>
  )
}
```

```css
/* In PiggyBank.css */
.shop-new-piggy {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.shop-new-piggy__image {
  width: 120px;
  height: 120px;
  object-fit: contain;
}

.shop-new-piggy__coin {
  position: absolute;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: linear-gradient(135deg, oklch(91.3% 0.172 99), oklch(78% 0.15 80));
  top: 50%;
  left: 50%;
}

.shop-new-piggy__reward {
  font-family: var(--font-display);
  font-size: 24px;
  color: oklch(91.3% 0.172 99);
  margin-top: 8px;
}
```

**Follow-through (Principle 5):** Coin particles overshoot their targets via spring physics before settling, creating natural-feeling explosion trajectories. The gravity bias (y target +60) makes coins arc upward then fall.
**Secondary action (Principle 7):** The reward counter fading in is a secondary action that doesn't compete with the particle burst primary action.

#### Animation 7: Purchase Success Burst

**Trigger:** Payment confirmation success
**Duration:** ~3s total
**Implementation:** Declarative Motion variants + count-up logic

```tsx
// In PurchaseSuccessOverlay.tsx (rendered inside CheckoutDialog)
import { m, AnimatePresence } from 'motion/react'
import { useCallback, useEffect, useMemo, useState } from 'react'

function generateBurstParticles(count: number) {
  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.3
    const distance = 60 + Math.random() * 80
    return {
      id: i,
      targetX: Math.cos(angle) * distance,
      targetY: Math.sin(angle) * distance - 30,
      rotation: Math.random() * 720 - 360,
      scale: 0.4 + Math.random() * 0.6,
    }
  })
}

interface PurchaseSuccessProps {
  gcAmount: number
  onComplete: () => void
}

function PurchaseSuccess({ gcAmount, onComplete }: PurchaseSuccessProps) {
  const [showParticles, setShowParticles] = useState(true)
  const [countValue, setCountValue] = useState(0)
  const particles = useMemo(() => generateBurstParticles(20), [])

  useEffect(() => {
    // Count up animation (1.5s, starts after 0.6s)
    const timeout = setTimeout(() => {
      const startTime = performance.now()
      const duration = 1500
      function tick(now: number) {
        const elapsed = now - startTime
        const progress = Math.min(elapsed / duration, 1)
        const eased = 1 - Math.pow(1 - progress, 3)
        setCountValue(Math.round(eased * gcAmount))
        if (progress < 1) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    }, 600)

    // Fade particles
    const particleTimeout = setTimeout(() => setShowParticles(false), 1000)

    return () => {
      clearTimeout(timeout)
      clearTimeout(particleTimeout)
    }
  }, [gcAmount])

  return (
    <m.div
      className="shop-new-success"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
    >
      {/* Checkmark SVG with draw animation */}
      <m.svg
        className="shop-new-success__check"
        viewBox="0 0 50 50"
        width="64"
        height="64"
      >
        <m.circle
          cx="25"
          cy="25"
          r="22"
          fill="none"
          stroke="oklch(80.2% 0.192 130.7)"
          strokeWidth="2"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
        />
        <m.path
          d="M14 26 L22 34 L36 18"
          fill="none"
          stroke="oklch(80.2% 0.192 130.7)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.4, delay: 0.3, ease: 'easeOut' }}
        />
      </m.svg>

      {/* Gold particles */}
      {showParticles &&
        particles.map((p) => (
          <m.div
            key={p.id}
            className="shop-new-success__particle"
            initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 0 }}
            animate={{
              x: p.targetX,
              y: p.targetY + 50,
              opacity: 0,
              rotate: p.rotation,
              scale: p.scale,
            }}
            transition={{
              duration: 1,
              ease: 'easeOut',
              scale: { duration: 0.3, ease: 'easeOut' },
            }}
            aria-hidden="true"
          />
        ))}

      {/* Amount counter */}
      <m.div
        className="shop-new-success__amount"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.4 }}
      >
        +{countValue.toLocaleString()} Gold Coins
      </m.div>

      <m.div
        className="shop-new-success__label"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.2, duration: 0.3 }}
      >
        Added to your wallet!
      </m.div>
    </m.div>
  )
}
```

```css
/* In PostPurchase.css */
.shop-new-success {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 32px 24px;
  position: relative;
  min-height: 280px;
}

.shop-new-success__check {
  margin-bottom: 16px;
}

.shop-new-success__particle {
  position: absolute;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: linear-gradient(135deg, oklch(91.3% 0.172 99), oklch(85% 0.15 85));
  top: 40%;
  left: 50%;
}

.shop-new-success__amount {
  font-family: var(--font-display);
  font-size: 28px;
  color: oklch(91.3% 0.172 99);
  margin-top: 8px;
}

.shop-new-success__label {
  font-size: 14px;
  color: var(--color-base-60);
  margin-top: 4px;
}
```

**Staging (Principle 3):** The sequence is staged: checkmark draws first (proof of success), then particles burst (celebration), then counter rolls (what you got), then label fades (confirmation). Each stage has clear visual priority.
**Arcs (Principle 6):** Particles follow curved paths due to the gravity offset on Y, creating natural arcs rather than straight-line explosions.

#### Animation 8: Upsell Slide-In

**Trigger:** 3 seconds after purchase success
**Auto-dismiss:** 10 seconds after appearing
**Spring:** stiffness 300, damping 28

```tsx
// In PostPurchaseUpsell.tsx
import { m, AnimatePresence } from 'motion/react'
import { useEffect, useState } from 'react'

interface UpsellProps {
  bonusPercent: number
  bonusPrice: number
  onAccept: () => void
  onDismiss: () => void
}

function PostPurchaseUpsell({ bonusPercent, bonusPrice, onAccept, onDismiss }: UpsellProps) {
  const [isVisible, setIsVisible] = useState(false)
  const [isDismissing, setIsDismissing] = useState(false)

  useEffect(() => {
    // Slide in after 3s
    const showTimer = setTimeout(() => setIsVisible(true), 3000)
    // Auto-dismiss after 13s total (3s wait + 10s visible)
    const dismissTimer = setTimeout(() => {
      setIsDismissing(true)
      setTimeout(onDismiss, 500)
    }, 13000)

    return () => {
      clearTimeout(showTimer)
      clearTimeout(dismissTimer)
    }
  }, [onDismiss])

  return (
    <AnimatePresence>
      {isVisible && !isDismissing && (
        <m.div
          className="shop-new-upsell"
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '100%', opacity: 0 }}
          transition={{
            type: 'spring',
            stiffness: 300,
            damping: 28,
          }}
        >
          <span className="shop-new-upsell__text">
            Add <strong>{bonusPercent}% more</strong> Gold Coins for just
          </span>
          <m.button
            className="shop-new-upsell__cta"
            whileTap={{ scale: 0.95 }}
            onClick={onAccept}
          >
            ${bonusPrice.toFixed(2)}
          </m.button>
        </m.div>
      )}
    </AnimatePresence>
  )
}
```

```css
/* In PostPurchaseUpsell.css */
.shop-new-upsell {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: linear-gradient(90deg, oklch(35.4% 0.157 303.6), oklch(40% 0.14 310));
  border-top: 2px solid oklch(91.3% 0.172 99 / 0.3);
  z-index: 100;
}

.shop-new-upsell__text {
  font-size: 14px;
  color: var(--color-base-90);
}

.shop-new-upsell__text strong {
  color: oklch(91.3% 0.172 99);
}

.shop-new-upsell__cta {
  padding: 8px 20px;
  border-radius: 20px;
  background: var(--gradient-shop-button);
  color: white;
  font-weight: 900;
  font-size: 16px;
  border: none;
  cursor: pointer;
}
```

**Anticipation (Principle 2):** The 3-second delay after purchase success creates anticipation — the user has time to absorb the success celebration before the upsell appears, preventing it from feeling intrusive.
**Follow-through (Principle 5):** The spring transition causes the upsell bar to slightly overshoot its final position (bounce past y:0 then settle), making the entrance feel natural rather than mechanical.

---

### 15.4 P2 Animation Specifications (Summary)

These are implemented during the main build pass but are simpler than P1.

| # | Animation | Code Pattern |
|-|-|-|
| 9 | Daily reward slide-in | `<m.div initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.2, type: 'spring' }}>` |
| 10 | Bundle section slide-up | `<m.section initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.9 }}>` |
| 11 | Piggy bank bounce | `<m.div initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1.1, type: 'spring', stiffness: 200, damping: 18 }}>` |
| 12 | Timer pulse | `<m.span animate={{ scale: isUrgent ? [1, 1.1, 1] : 1 }} transition={{ duration: 0.5, repeat: Infinity }}>` |
| 13 | Daily reward glow | `<m.div animate={{ opacity: isClaimable ? [0.6, 1, 0.6] : 1 }} transition={{ duration: 2, repeat: Infinity }}>` on a gold-colored overlay |
| 14 | Buy button idle pulse | `animate={{ scale: [1, 1.03, 1] }} transition={{ duration: 2, ease: 'easeInOut', repeat: Infinity }}` on all buy buttons |
| 15 | Piggy bank tap wobble | `animate` triggered by tap: `{ rotate: [0, -5, 5, -3, 3, 0] }` over 400ms |
| 16 | Daily reward shake | `animate` triggered by tap: `{ x: [0, -4, 4, -4, 4, -2, 2, 0] }` over 300ms |
| 17 | Timer expiry flash | `<m.div animate={{ opacity: [0, 0.6, 0] }} transition={{ duration: 0.4 }}>` white overlay |
| 18 | Piggy bank fill | `<m.div animate={{ scaleY: fillPercent }} style={{ originY: 1 }} transition={{ duration: 0.8 }}>` |

### 15.5 P3 Animation Specifications (Step 10 Delighters)

| # | Animation | Code Pattern |
|-|-|-|
| 19 | Coin pile float | `animate={{ y: [0, -3, 0] }} transition={{ duration: 3, repeat: Infinity, repeatType: 'mirror' }}` per-card with random delay offset |
| 20 | Hero parallax drift | `animate={{ x: [0, -20, 0] }} transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}` on background image |
| 21 | Badge float | `animate={{ y: [0, -2, 0] }} transition={{ duration: 2.5, repeat: Infinity, repeatType: 'mirror' }}` |
| 22 | Card pack flip | `animate={{ rotateY: [0, 90] }}` then swap content, then `animate={{ rotateY: [90, 0] }}` — 150ms each half |
| 23 | Wallet digit roll | Per-digit `animate={{ y: [prevDigit * -24, newDigit * -24] }}` with 50ms stagger from right to left |
| 24 | Daily reward claim | Sequence: shake (300ms) → scale lid up (400ms) → reveal content rise (500ms, spring) → count up |

### 15.6 Reduced Motion Strategy

```tsx
// In a shared hook: useReducedMotion.ts
import { useReducedMotion as useMotionReducedMotion } from 'motion/react'

/**
 * All animated components check this. When true:
 * - Entrance animations: instant opacity 0→1, no transforms
 * - Ambient animations: disabled entirely
 * - Interaction feedback: opacity-only (no scale/spring)
 * - Celebrations: instant state change, no particles
 */
export function useShopReducedMotion() {
  return useMotionReducedMotion()
}
```

### 15.7 Performance Budget

| Constraint | Limit |
|-|-|
| Simultaneous GPU layers (`will-change: transform`) | Max 3 |
| Particle elements in DOM | Max 20 per effect |
| Repeating JS-driven animations | CSS @keyframes preferred; Motion repeat only when transform values vary |
| Entrance animations | `once: true` — never replay on re-render |
| Timer intervals | Single `requestAnimationFrame` loop shared across all countdown timers |
