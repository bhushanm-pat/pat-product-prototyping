# Frontend Guide for LLM Coding Agents

**Purpose**: React component, state, animation, styling, brand slot, and prototype patterns.
**Read This When**: Building app UI, dialogs, stores, brand-owned surfaces, or prototype features.
**Stack**: React 19.2 + TypeScript 6.0 + Tailwind CSS 4.3 + Motion 12 + Zustand 5.

## Component Decision Tree

1. Same UI across every brand? Put component in `src/app/components/`.
2. Permanent brand-specific structure? Put component in `src/app/brands/{brand}/slots/` and wire a brand slot.
3. Experiment/prototype feature? Put component in `src/app/components/{feature}/` with a brand gate from `src/app/data/prototypes/`.
4. Harness/editor control? Put component in `src/demo-ui/components/`.
5. Admin/backoffice UI? Put component in `src/backoffice/components/`.

## App Component Locations

| Type | Location |
|-|-|
| UI primitive | `src/app/components/ui/MyComponent/` |
| Dialog | `src/app/components/dialogs/MyDialog/` |
| Shared atom | `src/app/components/shared/` |
| Lobby component | `src/app/components/lobby/` |
| Page | `src/app/pages/` |
| Brand slot | `src/app/brands/{brand}/slots/` |
| Prototype feature | `src/app/components/{feature}/` |

## Component Template

```tsx
import { forwardRef, type HTMLAttributes, type ReactNode } from 'react'

export type MyComponentVariant = 'primary' | 'secondary'

export interface MyComponentProps extends HTMLAttributes<HTMLDivElement> {
  variant?: MyComponentVariant
  children?: ReactNode
}

const variantClasses: Record<MyComponentVariant, string> = {
  primary: 'bg-[image:var(--gradient-cta)] text-[var(--color-text-primary)]',
  secondary: 'bg-[var(--color-surface-raised)] text-[var(--color-text-primary)]',
}

/** Renders a themed app component. */
export const MyComponent = forwardRef<HTMLDivElement, MyComponentProps>(
  ({ variant = 'primary', className = '', children, ...props }, ref) => {
    const classes = [variantClasses[variant], className].filter(Boolean).join(' ')
    return <div ref={ref} className={classes} {...props}>{children}</div>
  },
)

MyComponent.displayName = 'MyComponent'
```

Export from a local `index.ts` only when the directory boundary needs it.

## Dialog Template

```tsx
import { Button, Modal, Text } from '@/app/components/ui'
import { m, type Variants } from 'motion/react'

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

interface MyDialogProps {
  isOpen: boolean
  onClose: () => void
  items: Array<{ id: string; label: string }>
}

/** Renders the feature dialog. */
export function MyDialog({ isOpen, onClose, items }: MyDialogProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} size='full' showCloseButton closeOnBackdropClick>
      <Modal.Content className='p-4'>
        <Modal.Header><Text variant='heading'>Title</Text></Modal.Header>
        {items.map((item, index) => (
          <m.div key={item.id} variants={itemVariants} initial='hidden' animate='visible' transition={{ delay: index * 0.1 }}>
            {item.label}
          </m.div>
        ))}
        <Modal.Footer><Button variant='cta' onClick={onClose} fullWidth>Close</Button></Modal.Footer>
      </Modal.Content>
    </Modal>
  )
}
```

## Zustand Template

```ts
import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'

interface MyState { value: number }
interface MyActions { setValue: (value: number) => void; reset: () => void }
type MyStore = MyState & MyActions

export const useMyStore = create<MyStore>((set) => ({
  value: 0,
  setValue: (value) => set({ value }),
  reset: () => set({ value: 0 }),
}))

export function useMyData() {
  return useMyStore(useShallow((state) => ({ value: state.value })))
}

export function useMyActions() {
  return useMyStore(useShallow((state) => ({ setValue: state.setValue, reset: state.reset })))
}
```

Import stores from owning modules such as `@/app/stores/core/useWalletStore`, not `@/app/stores`.

## Brand Slots

Use brand slots for permanent brand-owned UI differences.

```tsx
import { useBrandSlot } from '@/app/brands'

export function LobbyPage() {
  const Lobby = useBrandSlot('lobby')
  return Lobby ? <Lobby /> : null
}
```

Do not put `if (brand === 'megabonanza')` branches inside shared components when structure differs.

## Prototype Features

Experiments ship as standalone brand-gated surfaces — there is no variant layer. Each prototype exports `is<Feature>Supported(brandId)` from its data module (target brands: ace, spindoo, jackpota, megabonanza — never playfame), components fail closed on unsupported brands, and host layouts get a single mount point.

```tsx
import { isMyFeatureSupported } from '@/app/data/prototypes/myFeature'

export function MyFeatureCard() {
  const brandId = useBrandId()
  if (!isMyFeatureSupported(brandId)) return null
  // ...
}
```

## Motion

```tsx
import { m, type Variants } from 'motion/react'
```

Use `<m.div>`. The app root already provides Motion setup; add local `LazyMotion` only in isolated tests.

## Styling

```tsx
className='text-[var(--color-text-primary)]'
className='bg-[image:var(--gradient-cta)]'
className='text-[clamp(0.875rem,0.5rem+1vw,1.125rem)]'
```

Use tokens for visuals, logical utilities (`ms-*`, `me-*`, `ps-*`, `pe-*`), `clamp()` for fluid sizing, and container queries for mock phone responsiveness.

## Mobile Mock Viewport

The app renders inside an HTML phone container. Production viewport media queries do not automatically map to mock width. When porting production mobile UI, scope styles to the mock container or use container queries.

## Common Mistakes

- **Don't**: Use `framer-motion`. **Do**: import from `motion/react`.
- **Don't**: Subscribe to whole Zustand stores. **Do**: expose `useXData()` and `useXActions()`.
- **Don't**: Hardcode colors in TSX/CSS. **Do**: add or reuse tokens.
- **Don't**: Hide prototype surfaces while polishing UI. **Do**: preserve logged-in SC-mode feature entry points.
- **Don't**: Model MegaBonanza as a variant. **Do**: use brand slots for baseline MB UI.

## On-Demand References

| Detail | Serena Memory |
|-|-|
| Full component/dialog/store templates | `component_templates` |
| Brands, slots, token parity | `brand_architecture` |
| Prototype feature conventions | `prototype_layer_patterns` |
| MegaBonanza feature surface rules | `megabonanza_feature_contracts` |
| MegaBonanza questline visuals | `megabonanza_questline_dialog_contract` |
| Jackpota daily login slot | `jackpota_daily_login_contract` |
| Profile UX guardrails | `profile_gamification_ux_guardrails` |
| Modern CSS examples | `modern_css_standard` |
