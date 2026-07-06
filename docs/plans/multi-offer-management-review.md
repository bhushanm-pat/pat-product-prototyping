# Multi-Offer Management System - Implementation Review

**Date**: 1 January 2026
**Status**: Architectural review feedback
**Plan Reference**: `multi-offer_management_system_55870c68.plan.md`

## Executive Summary

**Overall Score: 7/10** - Well-structured plan with good phasing, but requires architectural decisions before implementation.

The plan proposes transforming single-offer simulators into a multi-offer registry system. While the structure is solid, the gap between current single-instance stores and proposed multi-instance management needs careful architectural design.

---

## Strengths

### ✅ Well-Structured Phased Approach
Breaking down into 6 phases with clear dependencies is excellent:
- Registry Store → Presets → Auto-init → Dynamic UI → Dialog → Editor → Tests
- Clear dependency tracking in todo list

### ✅ Backward Compatibility Strategy
Keeping existing stores (`useActiveChainOfferStore`, `useActiveQuestlineStore`) is smart:
- Minimizes breaking changes
- Allows gradual migration
- Existing tests continue working

### ✅ Leverages Existing Patterns
The plan uses current ViewModel pattern and selector hooks effectively:
- `useChainOfferViewModel()` continues working
- Selector pattern already established
- Animation integration points identified

### ✅ Clear Architecture Visualization
Mermaid diagram clearly shows data flow and component relationships.

---

## Critical Issues

### 🔴 Issue 1: Store Architecture Conflict

**Problem**: Fundamental mismatch between current singleton pattern and proposed multi-instance management.

**Current Architecture**:
- `useActiveChainOfferStore` - single active offer
- `useActiveQuestlineStore` - single active offer
- Internal state transitions assume one offer

**Proposed Architecture**:
```typescript
interface OfferRegistryState {
  chainOffers: Map<string, ActiveChainOffer>
  questlines: Map<string, ActiveQuestline>
}
```

**The Issue**: You can't simply store multiple `ActiveChainOffer` objects in a Map and expect existing logic to work. The current stores:
1. Use internal timers/intervals
2. Have singleton state transitions
3. Selectors assume single active offer
4. ViewModels read from single store instance

**Recommended Solutions**:

#### Option A: Store Factory Pattern (Recommended)
```typescript
// Create isolated store instances
function createChainOfferInstance(id: string) {
  return create<ActiveChainOfferState>((set, get) => ({
    // Same logic as current store, but isolated per ID
    chainOffer: null,
    start: (config) => { /* existing logic */ },
    claimItem: (itemId) => { /* existing logic */ }
  }))
}

interface OfferRegistryState {
  chainOfferStores: Map<string, ReturnType<typeof createChainOfferInstance>>
  questlineStores: Map<string, ReturnType<typeof createQuestlineInstance>>
  selectedOfferId: string | null
}

// Usage
const store = registryStore.chainOfferStores.get('chainoffer-1')
store.getState().claimItem('item-1')
```

**Pros**:
- Full isolation between offers
- Reuses existing store logic completely
- Each offer has its own lifecycle

**Cons**:
- More complex store management
- Need to handle store cleanup

#### Option B: ID-Aware Refactor
Refactor existing stores to accept an ID parameter for all operations:
```typescript
interface ActiveChainOfferState {
  chainOffers: Map<string, ActiveChainOffer>
}

interface ActiveChainOfferActions {
  start: (id: string, config: ChainOfferConfig) => ValidationResult
  claimItem: (offerId: string, itemId: string) => ClaimResult
}
```

**Pros**:
- Simpler API
- Single source of truth

**Cons**:
- More breaking changes
- Requires refactoring all selectors
- State transitions become more complex

#### Option C: Hybrid Coordinator
Registry coordinates but delegates to existing stores:
```typescript
interface OfferRegistryState {
  offers: Map<string, OfferMetadata>
  activeOfferId: string | null
}

// When selecting an offer:
selectOffer(id) {
  const metadata = offers.get(id)
  if (metadata.type === 'chainOffer') {
    useActiveChainOfferStore.getState().start(metadata.config)
  }
}
```

**Pros**:
- Minimal changes to existing stores
- Simple selection mechanism

**Cons**:
- Only one offer truly "active" at a time
- Doesn't achieve true multi-offer goal

**Recommendation**: Start with **Option C** for MVP, then migrate to **Option A** as needed.

---

### 🔴 Issue 2: Dialog System Integration Missing Details

**Current State**:
[GlobalDialogs.tsx](../../src/playfame/components/dialogs/GlobalDialogs.tsx) uses `useUIStore` dialogs state:
```tsx
const dialogs = useUIStore(useShallow((state) => state.dialogs))
```

**Plan Shows**:
```typescript
const { selectedOfferId, selectedOffer } = useSelectedOffer()
```

**Missing Explanations**:
1. ❓ How does `selectedOfferId` get set when icons are clicked?
2. ❓ Relationship between `useUIStore.dialogs` and new registry
3. ❓ How to handle multiple dialogs (e.g., two questlines open simultaneously)?
4. ❓ Does clicking a second icon close the first dialog or stack them?

**Needs**:
- Dialog routing logic specification
- State management flow diagram
- Click → Dialog open sequence

**Example Flow Needed**:
```
User clicks QuestlineIcon
→ Icon calls onClick(questlineId)
→ Sets registry.selectedOfferId = questlineId
→ GlobalDialogs detects selectedOfferId change
→ Fetches offer from registry
→ Renders appropriate dialog component
→ User interacts (claim, etc.)
→ Actions dispatch to correct store instance
```

---

### 🔴 Issue 3: Icon Rendering Strategy Incomplete

**Current Implementation**:
[QuestLinesIcon.tsx](../../src/playfame/components/lobby/QuestLinesIcon.tsx):
```tsx
const liveData = useQuestlineProgress('questline')  // String param
```

**Plan Shows**:
```tsx
{questlines.map(q => (
  <QuestlineIconDynamic key={q.id} questline={q} />
))}
```

**Problems**:

1. **Selector Incompatibility**: Current selectors don't accept IDs
   - `useQuestlineProgress('questline')` is hardcoded
   - Need ID-aware selectors: `useQuestlineProgress(questlineId)`

2. **Icon Type Distinction**: Icons distinguish between types:
   - `'questline'` (2+ quests) → QuestLinesIcon
   - `'simple-quest'` (1 quest) → SimpleQuestIcon
   - `'figma'` (visual style) → Different rendering

   With multiple offers, this distinction becomes complex.

3. **Icon Slot Assignment**: Current [FeatureSwimlane.tsx](../../src/playfame/components/feature-swimlane/FeatureSwimlane.tsx) has **4 hardcoded slots**:
   ```tsx
   <SimpleQuestIcon />
   <QuestLinesIcon />
   <ChainOfferIcon />
   <HomeFeatureIcon /> {/* Figma quest */}
   ```

   If you have 3 questlines + 2 chain offers, which icons render where?

**Needs Specification**:
- Icon → Slot mapping rules
- Prioritization when more offers than slots exist
- Selector refactoring plan

**Suggested Approach**:
```tsx
// Fixed slots with dynamic content
<FeatureIconsRow>
  {/* Slot 1: First simple quest (1-quest questlines) */}
  {simpleQuests[0] && <SimpleQuestIcon questlineId={simpleQuests[0].id} />}

  {/* Slot 2: First full questline (2+ quests) */}
  {questlines[0] && <QuestLinesIcon questlineId={questlines[0].id} />}

  {/* Slot 3: First chain offer */}
  {chainOffers[0] && <ChainOfferIcon offerId={chainOffers[0].id} />}

  {/* Slot 4: Second questline or figma-style quest */}
  {(questlines[1] || figmaQuests[0]) && (
    <QuestLineIconDynamic questlineId={questlines[1]?.id || figmaQuests[0]?.id} />
  )}
</FeatureIconsRow>
```

---

### 🔴 Issue 4: Preset Auto-Initialization Logic

**Plan States**:
```typescript
useEffect(() => {
  if (chainOffers.size === 0 && questlines.size === 0) {
    initializeFromPresets()
  }
}, [])
```

**Problems**:

1. **Persistence Conflict**:
   - Plan uses `zustand/persist` for registry
   - User clears all offers → Refreshes page → Registry empty → Re-initializes all presets
   - Unexpected behavior: user thinks they cleared offers, but they reappear

2. **No User Control**:
   - No way to start with empty state
   - Always forces 4 preset offers
   - Can't test empty state scenarios

3. **Migration Path Unclear**:
   - What happens to existing `useActiveChainOfferStore` localStorage data?
   - Do old stores persist separately?
   - Data duplication or migration strategy?

**Recommendations**:

```typescript
interface OfferRegistryState {
  offers: Map<string, Offer>
  hasInitialized: boolean  // ← Add this flag
  userClearedAll: boolean  // ← Track user intent
}

useEffect(() => {
  const { hasInitialized, userClearedAll, offers } = registryStore.getState()

  // Only auto-init on first ever load
  if (!hasInitialized && !userClearedAll && offers.size === 0) {
    initializeFromPresets()
    registryStore.setState({ hasInitialized: true })
  }
}, [])

// When user clicks "Clear All":
clearAll() {
  set({
    offers: new Map(),
    userClearedAll: true  // Prevent re-init
  })
}
```

---

### 🟡 Issue 5: FeatureSwimlane Hardcoded Structure

**Current Reality**: [FeatureSwimlane.tsx](../../src/playfame/components/feature-swimlane/FeatureSwimlane.tsx) has specific layout:
```tsx
<FeatureSwimlane>
  <LoyaltyProgressWidget /> {/* Static, stays */}

  <FeatureIconsRow>
    <SimpleQuestIcon />     {/* Slot 1 */}
    <QuestLinesIcon />      {/* Slot 2 */}
    <ChainOfferIcon />      {/* Slot 3 */}
    <HomeFeatureIcon />     {/* Slot 4 - Figma */}
  </FeatureIconsRow>
</FeatureSwimlane>
```

**Plan Suggests**: Fully dynamic rendering from registry

**Considerations**:
- **UX Consistency**: Native apps often have fixed icon positions for familiarity
- **Visual Balance**: Layout designed for specific icon arrangement
- **Figma Quest**: Is this a separate offer type or just `visualStyle: 'figma'`?

**Current Code Shows**: `visualStyle: 'figma'` is a questline variant, not separate type.

**Recommendation**:
Keep structure, make content dynamic:
- Loyalty widget: Always static ✓
- 4 icon slots: Fixed positions, dynamic content
- Define clear rules for slot assignment

---

### 🟡 Issue 6: Editor UI Design Gap

**Plan Shows**:
```tsx
<CollapsibleOfferItem
  offer={offer}
  expanded={expandedId === offer.id}
  onDelete={() => removeOffer(offer.id)}
/>
```

Each item embeds existing `ChainOfferSimulatorSection` or `QuestlineSimulatorSection`.

**Concerns**:

1. **Scalability**: With 4+ offers, accordion becomes very tall
2. **No Mockup**: Hard to visualize the UX
3. **Nested Complexity**: Simulator sections are already complex
4. **Editor Panel Size**: Right panel may not have enough height

**Alternative Suggestion**:
```
┌─────────────────────────────────┐
│ Offers Tab                      │
├─────────────────────────────────┤
│ List View          │ Detail     │
│ ────────────────── │ Panel      │
│ ▶ Questline 1      │            │
│ ▼ Chain Offer 1    │  [Full     │
│   └─ [Edit] [Del]  │   editor   │
│ ▶ Simple Quest 1   │   for      │
│ ▶ Figma Quest 1    │   selected]│
│                    │            │
│ [+ Add Offer ▼]    │            │
└─────────────────────────────────┘
```

Split view allows:
- Compact list with all offers visible
- Full editing space in detail panel
- Better navigation

---

## Missing Considerations

### 1. Testing Strategy

**Plan States**: "Update/add tests for registry store and dynamic components"

**Too Vague**: With this level of architectural change, you need:
- Unit tests for registry store
- Integration tests for multi-offer scenarios:
  - Two questlines active simultaneously
  - Claim item in one while another is expiring
  - Multiple timers updating correctly
- E2E tests for full user flows
- Migration tests for localStorage data

**Recommendation**: Dedicate Phase 6 to comprehensive test plan document.

---

### 2. Animation System Integration

Your codebase has extensive animation infrastructure:
- [docs/animation-integration.md](../animation-integration.md)
- [docs/animations.md](../animations.md)
- Animation stores and parameters

**Questions**:
- What happens when two quests complete simultaneously?
- Can animations queue or do they conflict?
- How does `selectedAnimation` work with multiple offers?

**Needs**: Animation interaction specification for multi-offer scenarios.

---

### 3. Performance Considerations

**Potential Issues**:
- 4+ icons with timers updating every second
- Multiple `useCountdownTimer` hooks
- Frequent re-renders across swimlane
- Map iterations on every render

**Recommendations**:
- Memoize icon components
- Batch timer updates
- Consider virtual scrolling if >6 offers
- Profile performance with 10+ active offers

---

### 4. Error States & Limits

**Unaddressed**:
- What if preset initialization fails?
- What if user creates 20 questlines?
- Maximum number of offers?
- How to handle conflicting timers?
- What if user has 5 expired offers?

**Needs**: Error handling and limits specification.

---

### 5. Migration Path

**Current Users**:
- May have existing simulator data in localStorage
- Keys: `chainoffer-store`, `questline-store`

**Questions**:
- Do you migrate old data to new registry?
- Do old stores persist separately (data duplication)?
- Clear migration strategy needed

**Recommendation**:
```typescript
// On first registry load
function migrateOldStores() {
  const oldChainOffer = localStorage.getItem('chainoffer-store')
  const oldQuestline = localStorage.getItem('questline-store')

  if (oldChainOffer) {
    const data = JSON.parse(oldChainOffer)
    if (data.state.chainOffer) {
      registry.addChainOffer('migrated-chainoffer-1', data.state.chainOffer.config)
    }
    localStorage.removeItem('chainoffer-store')  // Clean up
  }

  // Same for questline
}
```

---

## Recommendations

### Priority 1: Resolve Store Architecture ⭐⭐⭐

**Before implementing Phase 1**, make an architectural decision:
1. Document chosen store pattern (Factory/ID-Aware/Hybrid)
2. Create proof-of-concept:
   - Two questlines in registry
   - Both updating simultaneously
   - Selectors work with IDs
3. Validate ViewModels and hooks work correctly

**Deliverable**: Architecture decision record (ADR) document

---

### Priority 2: Icon Mapping Strategy ⭐⭐⭐

**Define explicitly**:
1. Offer type → Icon slot mapping
2. Prioritization rules (if 3 questlines, which 2 render?)
3. Selector refactoring plan (ID-aware)

**Update Plan With**:
- Icon placement specification table
- Slot assignment algorithm
- Selector migration checklist

---

### Priority 3: Dialog Flow Diagram ⭐⭐

**Add sequence diagram**:
```mermaid
sequenceDiagram
    User->>QuestlineIcon: Click
    QuestlineIcon->>OfferRegistry: selectOffer(questlineId)
    OfferRegistry->>OfferRegistry: Set selectedOfferId
    GlobalDialogs->>OfferRegistry: Read selectedOfferId
    GlobalDialogs->>OfferRegistry: Get offer data
    GlobalDialogs->>User: Render QuestlineDialog
    User->>Dialog: Click Claim
    Dialog->>OfferRegistry: claimQuestReward(offerId, questId)
    OfferRegistry->>QuestlineStore: Forward action
```

**Clarify**:
- How `useUIStore.dialogs` integrates
- Multi-dialog handling strategy

---

### Suggested Phase Reordering

**Current Order**: Registry → Presets → Auto-init → Dynamic UI → Dialog → Editor → Tests

**Recommended Order**:
1. **Phase 0**: Architecture decision & POC (new)
2. **Phase 1**: Registry store (minimal, with chosen pattern)
3. **Phase 2a**: Make ONE icon dynamic (validation)
4. **Phase 2b**: Presets + auto-init (once pattern validated)
5. **Phase 3**: Remaining dynamic icons
6. **Phase 4**: Dialog integration
7. **Phase 5**: Editor UI
8. **Phase 6**: Comprehensive tests

**Rationale**: Validate architecture with minimal changes before committing to full implementation.

---

## Risk Assessment

| Risk | Severity | Mitigation |
|------|----------|------------|
| Store pattern doesn't scale | 🔴 High | Phase 0 POC validates before full build |
| Breaking existing features | 🟡 Medium | Comprehensive tests + gradual rollout |
| Performance degradation | 🟡 Medium | Profile early, optimize as needed |
| Complex debugging | 🟡 Medium | Strong logging + dev tools |
| User confusion | 🟡 Medium | Clear UX design + documentation |

---

## Next Steps

### Immediate Actions

1. **Create Architecture RFC**:
   - Evaluate Options A, B, C for store pattern
   - Build minimal POC for each
   - Document decision

2. **Build Proof-of-Concept**:
   - Registry managing 2 questlines
   - 2 dynamic icons rendering
   - Both update independently
   - Verify no state collisions

3. **Refine Plan**:
   - Add missing specifications
   - Update based on POC learnings
   - Document edge cases

### Would You Like Help With:

- [ ] Drafting the architecture RFC?
- [ ] Building the POC implementation?
- [ ] Creating icon mapping specification?
- [ ] Designing the dialog flow?
- [ ] Refactoring the implementation plan?

---

## Conclusion

The multi-offer management plan is **ambitious and well-intentioned**, but the architectural gap between single-instance stores and multi-instance registry is significant. The current stores weren't designed for this use case.

**Key Insight**: This isn't just adding a registry on top—it's fundamentally changing the state management paradigm.

**Recommendation**: **Do not proceed with implementation until architectural decisions are resolved.** A failed refactor mid-implementation will be costly.

**Estimated Effort**:
- With current plan: 2-3 weeks (high risk of rework)
- With POC + refined plan: 1 week POC + 2-3 weeks implementation (lower risk)

**Next Milestone**: Architecture decision + working POC with 2 simultaneous offers.
