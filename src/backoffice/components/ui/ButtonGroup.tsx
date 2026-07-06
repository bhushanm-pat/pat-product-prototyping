import React from 'react'
import { RefreshCw, Search, Plus, Trash2, Save, Download, Upload, Check, Eye, Send, X } from 'lucide-react'
import { Button, type ButtonProps as BaseButtonProps } from './Button'
import { cn } from '@/backoffice/theme'

type IconType =
  'refresh' | 'search' | 'plus' | 'trash' | 'save' | 'download' | 'upload' | 'check' | 'eye' | 'send' | 'close' | 'none'

type LegacyVariant = 'solid' | 'outline' | 'error'

interface ButtonConfig extends Omit<BaseButtonProps, 'children' | 'size' | 'variant'> {
  text: string
  icon?: IconType
  variant?: BaseButtonProps['variant'] | LegacyVariant
}

interface ButtonGroupProps {
  buttons: ButtonConfig[]
  alignment?: 'left' | 'center' | 'right'
  className?: string
}

const IconComponent: Record<IconType, React.FC<{ size: number }> | null> = {
  refresh: RefreshCw,
  search: Search,
  plus: Plus,
  trash: Trash2,
  save: Save,
  download: Download,
  upload: Upload,
  check: Check,
  eye: Eye,
  send: Send,
  close: X,
  none: null,
}

/**
 * Renders the Button Group mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const ButtonGroup: React.FC<ButtonGroupProps> = ({ buttons, alignment = 'right', className }) => {
  return (
    <div
      className={cn(
        'flex items-center gap-2',
        alignment === 'center' && 'justify-center',
        alignment === 'right' && 'justify-end',
        className,
      )}
    >
      {buttons.map((button) => {
        const Icon = button.icon ? IconComponent[button.icon] : null
        const { text, variant: rawVariant, className: buttonClassName, ...props } = button

        // Map legacy variants to new Button variants
        let variant = rawVariant
        if (variant === 'solid') variant = 'primary'
        if (variant === 'outline') variant = 'secondary'
        if (variant === 'error') variant = 'danger'

        return (
          <Button key={text} variant={variant} {...props} className={cn('gap-2', buttonClassName)}>
            {Icon && <Icon size={14} />}
            <span>{text}</span>
          </Button>
        )
      })}
    </div>
  )
}
