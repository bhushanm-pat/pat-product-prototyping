import type { ReactNode } from 'react'

import { Button, type ButtonProps } from '@/demo-ui/components/ui/Button'

export interface IconButtonProps extends Omit<ButtonProps, 'ariaLabel' | 'children' | 'size'> {
  ariaLabel: string
  children: ReactNode
  tooltip?: ReactNode
}

/** Renders an icon-only demo-ui button with a required accessible label and tooltip. */
export function IconButton({
  ariaLabel,
  children,
  className = '',
  tooltip = ariaLabel,
  variant = 'ghost',
  ...props
}: IconButtonProps) {
  return (
    <Button
      {...props}
      ariaLabel={ariaLabel}
      className={`p-1.5 ${className}`}
      size='icon'
      tooltip={tooltip}
      variant={variant}
    >
      {children}
    </Button>
  )
}
