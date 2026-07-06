import type { AriaRole, ReactNode } from 'react'

export type EmptyStateAlign = 'center' | 'start'
export type EmptyStateSize = 'sm' | 'md'
export type EmptyStateVariant = 'plain' | 'panel' | 'dashed'

export interface EmptyStateProps {
  'data-testid'?: string
  action?: ReactNode
  align?: EmptyStateAlign
  children?: ReactNode
  className?: string
  description?: ReactNode
  icon?: ReactNode
  role?: AriaRole
  size?: EmptyStateSize
  title: ReactNode
  titleTestId?: string
  variant?: EmptyStateVariant
}

/** Renders a compact semantic empty state for inactive demo-ui panels and lists. */
export function EmptyState({
  action,
  align = 'center',
  children,
  className = '',
  description,
  icon,
  role = 'status',
  size = 'md',
  title,
  titleTestId,
  variant = 'panel',
  'data-testid': testId,
}: EmptyStateProps) {
  return (
    <div className={emptyStateClassName({ align, className, size, variant })} data-testid={testId} role={role}>
      {hasRenderableNode(icon) ? (
        <div aria-hidden='true' className='text-text-tertiary' data-testid={testId ? `${testId}-icon` : undefined}>
          {icon}
        </div>
      ) : null}
      <div className='grid gap-1'>
        <p className={emptyStateTitleClassName(size)} data-testid={titleTestId}>
          {title}
        </p>
        {hasRenderableNode(description) ? <p className='text-text-tertiary'>{description}</p> : null}
      </div>
      {hasRenderableNode(children) ? <div className='min-w-0 text-text-tertiary'>{children}</div> : null}
      {hasRenderableNode(action) ? <div>{action}</div> : null}
    </div>
  )
}

function emptyStateClassName({
  align,
  className,
  size,
  variant,
}: {
  align: EmptyStateAlign
  className: string
  size: EmptyStateSize
  variant: EmptyStateVariant
}): string {
  return [
    'demo-empty-state grid min-w-0 gap-2 text-text-secondary',
    align === 'center' ? 'place-items-center text-center' : 'justify-items-start text-left',
    size === 'sm' ? 'p-3 text-xs' : 'p-4 text-sm',
    emptyStateVariantClassName(variant),
    className,
  ]
    .filter(Boolean)
    .join(' ')
}

function emptyStateVariantClassName(variant: EmptyStateVariant): string {
  if (variant === 'plain') return ''
  if (variant === 'dashed') {
    return 'rounded-[var(--radius-sm)] border border-dashed border-[var(--border-subtle)] bg-[var(--bg-panel)]/35'
  }
  return 'rounded-[var(--radius-sm)] border border-[var(--panel-border)] bg-[var(--bg-panel)]'
}

function emptyStateTitleClassName(size: EmptyStateSize): string {
  return ['text-text-secondary', size === 'sm' ? 'text-xs font-medium' : 'text-sm font-semibold'].join(' ')
}

function hasRenderableNode(node: ReactNode): boolean {
  return node !== null && node !== undefined && node !== false
}
