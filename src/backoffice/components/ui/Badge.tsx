import React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/backoffice/theme'

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-bo-primary focus:ring-offset-2',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-bo-primary text-white hover:bg-bo-primary/80',
        secondary: 'border-transparent bg-bo-gray-100 text-bo-text-secondary hover:bg-bo-gray-200',
        destructive: 'border-transparent bg-bo-danger text-white hover:bg-bo-danger/80',
        success: 'border-transparent bg-bo-success text-white hover:bg-bo-success/80',
        outline: 'text-bo-text-primary',
        info: 'border-transparent bg-bo-blue-100 text-bo-blue-700 hover:bg-bo-blue-200',
        warning: 'border-transparent bg-bo-amber-500 text-white hover:bg-bo-amber-600',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

export type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>['variant']>

export interface BadgeModel<Variant extends BadgeVariant = BadgeVariant> {
  variant: Variant
  label: string
  icon?: React.ReactNode
}

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

export interface ModelBadgeProps extends Omit<BadgeProps, 'children' | 'variant'> {
  badge: BadgeModel
}

export interface OptionalModelBadgeProps extends Omit<ModelBadgeProps, 'badge'> {
  badge: BadgeModel | null
  emptyLabel?: React.ReactNode
}

/**
 * Renders the Badge mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const Badge: React.FC<BadgeProps> = ({ className, variant, ...props }) => {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}

/**
 * Renders a display-ready badge model from a page view-model.
 */
export const ModelBadge: React.FC<ModelBadgeProps> = ({ badge, className, ...props }) => {
  if (badge.icon === undefined || badge.icon === null) {
    return (
      <Badge variant={badge.variant} className={className} {...props}>
        {badge.label}
      </Badge>
    )
  }

  return (
    <Badge variant={badge.variant} className={cn('gap-1', className)} {...props}>
      <span>{badge.icon}</span>
      <span>{badge.label}</span>
    </Badge>
  )
}

/**
 * Renders a badge model when present, otherwise a muted placeholder.
 */
export const OptionalModelBadge: React.FC<OptionalModelBadgeProps> = ({
  badge,
  emptyLabel = '-',
  className,
  ...props
}) => {
  if (badge === null) {
    return <span className={cn('text-bo-text-secondary', className)}>{emptyLabel}</span>
  }

  return <ModelBadge badge={badge} className={className} {...props} />
}
