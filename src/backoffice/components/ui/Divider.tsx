import React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/backoffice/theme'

const dividerVariants = cva('shrink-0 bg-bo-border-default', {
  variants: {
    orientation: {
      horizontal: 'h-[1px] w-full',
      vertical: 'h-full w-[1px]',
    },
    variant: {
      default: 'bg-bo-border-default',
      primary: 'bg-bo-primary',
      info: 'bg-bo-blue-500',
      subtle: 'bg-bo-border-default/50',
    },
  },
  defaultVariants: {
    orientation: 'horizontal',
    variant: 'default',
  },
})

export interface DividerProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof dividerVariants> {
  /** Icon to display before the label (e.g., emoji or icon component) */
  icon?: React.ReactNode
  /** Label text to display in the divider */
  label?: string
}

/**
 * Renders the Divider mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const Divider: React.FC<DividerProps> = ({
  className,
  orientation = 'horizontal',
  variant,
  icon,
  label,
  ...props
}) => {
  // If icon or label is provided, render a labeled divider
  if (icon != null || label != null) {
    return (
      <div className={cn('flex items-center gap-2', className)} {...props}>
        <div className={cn(dividerVariants({ orientation: 'horizontal', variant }), 'flex-shrink-0 w-4')} />
        <span className='flex items-center gap-1.5 text-sm font-medium text-bo-text-secondary whitespace-nowrap'>
          {Boolean(icon) && <span>{icon}</span>}
          {label}
        </span>
        <div className={cn(dividerVariants({ orientation: 'horizontal', variant }), 'flex-1')} />
      </div>
    )
  }

  return <div className={cn(dividerVariants({ orientation, variant }), className)} {...props} />
}
