# React Component Templates

Use these templates when creating app-domain components. Adjust paths for `demo-ui` or `backoffice` ownership.

## Foundation UI Component

Location: `src/app/components/ui/MyComponent/`
Files: `MyComponent.tsx` and `index.ts`

````tsx
import { forwardRef, type HTMLAttributes, type ReactNode } from 'react'

export type MyComponentVariant = 'primary' | 'secondary'
export type MyComponentSize = 'sm' | 'md' | 'lg'

export interface MyComponentProps extends HTMLAttributes<HTMLDivElement> {
  variant?: MyComponentVariant
  size?: MyComponentSize
  children?: ReactNode
}

const baseClasses = 'inline-flex items-center justify-center'

const variantClasses: Record<MyComponentVariant, string> = {
  primary: 'bg-[image:var(--gradient-cta)] text-[var(--color-text-primary)]',
  secondary: 'bg-[var(--color-surface-raised)] text-[var(--color-text-primary)]',
}

const sizeClasses: Record<MyComponentSize, string> = {
  sm: 'h-8 px-3 text-sm',
  md: 'h-10 px-4 text-base',
  lg: 'h-12 px-6 text-lg',
}

/**
 * Renders a themed app UI component.
 *
 * @param props - Component props.
 * @returns The themed component wrapper.
 *
 * @example
 * ```tsx
 * <MyComponent variant='primary'>Content</MyComponent>
 * ```
 */
export const MyComponent = forwardRef<HTMLDivElement, MyComponentProps>(
  ({ variant = 'primary', size = 'md', className = '', children, ...props }, ref) => {
    const classes = [baseClasses, variantClasses[variant], sizeClasses[size], className].filter(Boolean).join(' ')

    return (
      <div ref={ref} className={classes} {...props}>
        {children}
      </div>
    )
  },
)

MyComponent.displayName = 'MyComponent'
````

`index.ts`:

```ts
export { MyComponent } from './MyComponent'
export type { MyComponentProps } from './MyComponent'
```

## Dialog Component

Location: `src/app/components/dialogs/MyDialog/`

```tsx
import { Button, Modal, Text } from '@/app/components/ui'
import { m, type Variants } from 'motion/react'

interface MyDialogProps {
  isOpen: boolean
  onClose: () => void
  data?: { items: Array<{ id: string; label: string }> }
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

/**
 * Renders the feature dialog.
 *
 * @param props - Dialog props.
 * @returns Modal content when open and data is available.
 */
export function MyDialog({ isOpen, onClose, data }: MyDialogProps) {
  if (!data) return null

  return (
    <Modal isOpen={isOpen} onClose={onClose} size='full' showCloseButton closeOnBackdropClick>
      <Modal.Content className='p-4'>
        <Modal.Header>
          <Text variant='heading'>Dialog Title</Text>
        </Modal.Header>
        <div className='space-y-4'>
          {data.items.map((item, index) => (
            <m.div
              key={item.id}
              variants={itemVariants}
              initial='hidden'
              animate='visible'
              transition={{ delay: index * 0.1 }}
            >
              {item.label}
            </m.div>
          ))}
        </div>
        <Modal.Footer>
          <Button variant='cta' onClick={onClose} fullWidth>
            Close
          </Button>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  )
}
```

## Zustand Store

Location: choose owner, e.g. `src/app/stores/features/useMyFeatureStore.ts`.

```ts
import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'

const INITIAL_VALUE = 0

interface MyFeatureState {
  value: number
}

interface MyFeatureActions {
  setValue: (value: number) => void
  reset: () => void
}

type MyFeatureStore = MyFeatureState & MyFeatureActions

export const useMyFeatureStore = create<MyFeatureStore>((set) => ({
  value: INITIAL_VALUE,
  setValue: (value) => set({ value }),
  reset: () => set({ value: INITIAL_VALUE }),
}))

export function useMyFeatureData() {
  return useMyFeatureStore(useShallow((state) => ({ value: state.value })))
}

export function useMyFeatureActions() {
  return useMyFeatureStore(useShallow((state) => ({ setValue: state.setValue, reset: state.reset })))
}
```

Import from the owning module, not `@/app/stores`.

## Prototype Feature

Location: `src/app/components/{prototype-feature}/` for UI and `src/app/data/prototypes/` for support predicates/catalogs.

```tsx
import { useBrandId } from '@/app/brands'
import { isMyFeatureSupported } from '@/app/data/prototypes/myFeature'

export function MyFeatureCard() {
  const brandId = useBrandId()
  if (!isMyFeatureSupported(brandId)) return null

  return <section>...</section>
}
```

Prototype surfaces mount directly from host layouts and fail closed for unsupported brands. There is no variant registry or runtime feature toggle.
