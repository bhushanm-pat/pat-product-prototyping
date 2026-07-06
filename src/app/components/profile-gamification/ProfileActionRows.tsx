import { type ReactNode } from 'react'

import { Button } from '@/app/components/ui'

interface ProfileActionRowProps {
  actionLabel: string
  actionTestId: string
  className?: string
  icon: ReactNode
  meta: string
  onAction: () => void
  title: string
  tone?: 'primary' | 'standard'
  value: string
}

interface ProfileInfoRowProps {
  icon: ReactNode
  meta: string
  title: string
  value: string
}

/**
 * Shared profile row with icon, summary copy, and a compact trailing action.
 */
export function ProfileActionRow({
  actionLabel,
  actionTestId,
  className,
  icon,
  meta,
  onAction,
  title,
  tone = 'standard',
  value,
}: ProfileActionRowProps) {
  const rowClassName = className ? `profile-gamification__action-row ${className}` : 'profile-gamification__action-row'

  return (
    <article className={rowClassName} data-tone={tone}>
      <span className='profile-gamification__action-icon' aria-hidden='true'>
        {icon}
      </span>
      <span className='profile-gamification__action-copy'>
        <span className='profile-gamification__action-title'>{title}</span>
        <strong>{value}</strong>
        <span>{meta}</span>
      </span>
      <Button
        type='button'
        size='xs'
        variant={tone === 'primary' ? 'cta' : 'outline-muted'}
        className='profile-gamification__action-cta'
        data-testid={actionTestId}
        onClick={onAction}
      >
        {actionLabel}
      </Button>
    </article>
  )
}

/**
 * Read-only profile signal row using the same copy hierarchy as actionable rows.
 */
export function ProfileInfoRow({ icon, meta, title, value }: ProfileInfoRowProps) {
  return (
    <article className='profile-gamification__info-row'>
      <span className='profile-gamification__action-icon' aria-hidden='true'>
        {icon}
      </span>
      <span className='profile-gamification__action-copy'>
        <span className='profile-gamification__action-title'>{title}</span>
        <strong>{value}</strong>
        <span>{meta}</span>
      </span>
    </article>
  )
}
