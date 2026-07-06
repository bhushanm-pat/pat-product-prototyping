import { memo, type Key, type ReactNode } from 'react'

import { Button, type ButtonProps } from '@/demo-ui/components/ui/Button'

export interface BannerAction {
  ariaLabel?: string
  disabled?: boolean
  key?: Key
  label: ReactNode
  onClick: () => void
  size?: ButtonProps['size']
  testId?: string
  variant?: ButtonProps['variant']
}

export interface BannerProps {
  'data-testid'?: string
  actions?: readonly BannerAction[]
  children: ReactNode
  className?: string
  variant?: 'info' | 'warning' | 'danger' | 'success'
}

const variantClasses: Record<NonNullable<BannerProps['variant']>, string> = {
  danger: 'banner-danger',
  info: 'banner-info',
  success: 'banner-success',
  warning: 'banner-warning',
}

function getBannerActionKey(action: BannerAction): Key {
  if (action.key !== undefined) return action.key
  if (action.testId !== undefined) return action.testId
  if (action.ariaLabel !== undefined) return action.ariaLabel
  if (typeof action.label === 'string' || typeof action.label === 'number') return action.label
  return 'banner-action'
}

function BannerComponent({ actions, children, className = '', variant = 'info', 'data-testid': testId }: BannerProps) {
  const resolvedActions = actions ?? []
  const role = variant === 'danger' ? 'alert' : 'status'
  const live = variant === 'danger' ? 'assertive' : 'polite'

  return (
    <div aria-live={live} className={`banner ${variantClasses[variant]} ${className}`} data-testid={testId} role={role}>
      <div className='banner-text'>{children}</div>
      {resolvedActions.length > 0 ? (
        <div className='banner-actions'>
          {resolvedActions.map((action) => (
            <Button
              ariaLabel={action.ariaLabel}
              data-testid={action.testId}
              disabled={action.disabled}
              key={getBannerActionKey(action)}
              onClick={action.onClick}
              size={action.size ?? 'sm'}
              variant={action.variant ?? 'ghost'}
            >
              {action.label}
            </Button>
          ))}
        </div>
      ) : null}
    </div>
  )
}

export const Banner = memo(BannerComponent)
