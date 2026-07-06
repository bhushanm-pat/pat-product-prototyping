import React from 'react'
import { cn } from '@/backoffice/theme'

type CardProps = React.HTMLAttributes<HTMLDivElement>

/**
 * Renders the Card mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const Card = ({ ref, className, ...props }: CardProps & { ref?: React.RefObject<HTMLDivElement | null> }) => (
  <div
    ref={ref}
    className={cn(
      'rounded-lg border border-bo-border-default bg-bo-bg-panel text-bo-text-primary shadow-bo-sm',
      className,
    )}
    {...props}
  />
)
Card.displayName = 'Card'

interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'plain' | 'blue' | 'gray' | 'gradient-blue' | 'gradient-gray'
}

/**
 * Renders the Card Header mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const CardHeader = ({
  ref,
  className,
  variant = 'plain',
  ...props
}: CardHeaderProps & { ref?: React.RefObject<HTMLDivElement | null> }) => {
  // Map legacy variants
  const normalizedVariant = variant === 'blue' ? 'gradient-blue' : variant === 'gray' ? 'gradient-gray' : variant

  return (
    <div
      ref={ref}
      className={cn(
        'flex flex-col space-y-1.5 p-6 border-b border-bo-border-default',
        normalizedVariant === 'gradient-blue' && 'bg-gradient-to-r from-bo-blue-100 to-white',
        normalizedVariant === 'gradient-gray' && 'bg-gradient-to-r from-bo-gray-100 to-white',
        className,
      )}
      {...props}
    />
  )
}
CardHeader.displayName = 'CardHeader'

/**
 * Renders the Card Title mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const CardTitle = ({
  ref,
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement> & { ref?: React.RefObject<HTMLParagraphElement | null> }) => (
  <h3 ref={ref} className={cn('text-lg font-semibold leading-none tracking-tight', className)} {...props} />
)
CardTitle.displayName = 'CardTitle'

/**
 * Renders the Card Description mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const CardDescription = ({
  ref,
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement> & { ref?: React.RefObject<HTMLParagraphElement | null> }) => (
  <p ref={ref} className={cn('text-sm text-bo-text-muted', className)} {...props} />
)
CardDescription.displayName = 'CardDescription'

/**
 * Renders the Card Content mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const CardContent = ({
  ref,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { ref?: React.RefObject<HTMLDivElement | null> }) => (
  <div ref={ref} className={cn('p-6', className)} {...props} />
)
CardContent.displayName = 'CardContent'

/**
 * Renders the Card Footer mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const CardFooter = ({
  ref,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { ref?: React.RefObject<HTMLDivElement | null> }) => (
  <div ref={ref} className={cn('flex items-center p-6 pt-0', className)} {...props} />
)
CardFooter.displayName = 'CardFooter'

// Legacy compatibility wrapper
/**
 * Renders the Card Body mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const CardBody: React.FC<CardProps> = ({ children, className = '', ...props }) => {
  return (
    <div className={cn('p-6', className)} {...props}>
      {children}
    </div>
  )
}
