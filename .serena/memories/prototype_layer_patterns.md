# Prototype Layer Patterns

Conventions for player-facing prototype features layered on the mock without touching production-mirror baselines.

## Placement

- Data: `src/app/data/prototypes/<feature>.ts` (+ `__tests__/`)
- Stores: `src/app/stores/features/prototypes/use<Feature>Store.ts` (+ `__tests__/`)
- Components: `src/app/components/<feature>/`
- CSS: `src/app/styles/prototypes/<feature>.css`, BEM `[data-app] .<feature>__*`, imported from `src/app/styles/index.css`
- The `prototypes/` subfolders exist to satisfy the structure lint (max 20 files/folder).

## Brand gating (no features.ts entry)

Direct-mount pattern: each feature exports `is<Feature>Supported(brandId)` from its data module (target brands: ace, spindoo, jackpota, megabonanza — never playfame/b2). Components fail closed (`return null`) on unsupported brands. Shared-host insertion points (lobby layouts, GamePage, DailyBonusDialog, LegacyStoreDialogs) get a single prototype component/hook call; the prototype owns all gating internally.

## Honest demo clock

Time-dependent features keep a persisted `dayOffsetMs` added to `Date.now()` (never fake counters — HC-8). Prototype Lab (demo-ui FeaturesTab section) drives day-advance/reset per feature. demo-ui panels mount OUTSIDE BrandProvider — use `useBrandSelection()` from `@/app/brands/brandStore`, never `useBrand`.

## Brain-store pattern (wrapping a dateless host)

When a host store is dateless/unpersisted (e.g. `useDailyBonusStore`), the prototype "brain" store owns the durable record (persist middleware) and _reconciles the host idempotently_ through the host's public API on gate-hook mount + a host subscription (needed to defeat host-internal setTimeout re-arms). One documented `setState` sync is acceptable when the host lacks a restore API — never modify the production-mirror host file itself. Settlement/reconcile logic decomposed into helpers (lint complexity caps).

## Inbox integration

Event-based notification kinds extend the `InboxNotification` union (`inbox.d.ts`), get a content renderer in `InboxNotificationItem`, a deep-link branch in `InboxDialog` (close-then-open idiom — never stack modals), and MUST be added to the event-preservation filter in `useInboxStore.syncFromRegistries` or sync wipes them.

## E2E Caveats

- `page.evaluate(() => import('/src/app/stores/...'))` resolves the SAME module instance as the app bundle under Vite dev — store seeding/asserting works.
- Unpersisted stores are wiped by hard `page.goto` — seed/activate AFTER landing on the final page (real app routes via SPA).
- `addInitScript` re-runs on every navigation — guard localStorage seeding with a seed-once marker key.
- Modal entrance/exit animations race screenshots — wait `expect(getByTestId('modal-backdrop-click').last()).toHaveCSS('opacity', '1')` before capture; assert the old dialog gone before capturing a successor.
- `Modal` is `absolute inset-0` in the mock container: full-size dialogs cover the wallet header, so in-dialog grant feedback must be self-contained.

## Prototype Product Guardrails

- Game view gets no new UI unless the task explicitly asks for it.
- Use "spin" or "play"; do not use "bet" in player-facing copy.
- Buttons must use brand tokens such as `--color-accent-primary` and `--radius-button`, not `--gradient-cta`.
- Avoid rebuilding lobby launchers, recommendation decks, or claim loops unless the task explicitly targets them.
- Cadence-sensitive prototypes must not nag low-activity players. Use activity qualification or invitations, not daily pressure.
