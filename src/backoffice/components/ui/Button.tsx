import React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/backoffice/theme'
const buttonVariants = cva(
  'inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bo-primary focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-bo-bg-app',
  {
    variants: {
      variant: {
        primary: 'bg-bo-primary text-white hover:bg-bo-primary-hover shadow-sm',
        secondary: 'bg-white text-bo-text-primary border border-bo-border-default hover:bg-bo-bg-hover shadow-sm',
        success: 'bg-bo-success text-white hover:bg-bo-success-hover shadow-sm',
        danger: 'bg-bo-danger text-white hover:bg-bo-danger-hover shadow-sm',
        warning: 'bg-bo-amber-500 text-white hover:bg-bo-amber-500/90 shadow-sm',
        ghost: 'hover:bg-bo-bg-hover text-bo-text-secondary hover:text-bo-text-primary',
        link: 'text-bo-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-9 px-4 py-2',
        sm: 'h-8 px-3 text-xs',
        lg: 'h-10 px-8',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: {
      variant: 'secondary',
      size: 'default',
    },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {}

/**
 * Renders the Button mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const Button = ({
  ref,
  className,
  variant,
  size,
  ...props
}: ButtonProps & { ref?: React.RefObject<HTMLButtonElement | null> }) => {
  return <button className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
}
Button.displayName = 'Button'
