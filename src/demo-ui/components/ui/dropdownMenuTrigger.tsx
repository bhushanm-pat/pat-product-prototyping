import React from 'react'

import { Button } from '@/demo-ui/components/ui/Button'
import { cloneElementWithProps } from '@/demo-ui/components/ui/cloneElementWithProps'
import type { DropdownTriggerElementProps } from '@/demo-ui/components/ui/dropdownMenuKeyboard'

interface DropdownMenuTriggerArgs {
  dropdownId: string
  handleToggle: (event: React.MouseEvent<HTMLElement>) => void
  handleTriggerKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void
  isOpen: boolean
  menuId: string
  trigger: React.ReactNode
  triggerId: string
}

/** Renders a dropdown trigger with menu ARIA on the real interactive control. */
export function renderDropdownMenuTrigger({
  dropdownId,
  handleToggle,
  handleTriggerKeyDown,
  isOpen,
  menuId,
  trigger,
  triggerId,
}: DropdownMenuTriggerArgs) {
  if (React.isValidElement<DropdownTriggerElementProps>(trigger)) {
    return cloneElementWithProps(trigger, {
      'aria-controls': isOpen ? menuId : undefined,
      'aria-expanded': isOpen,
      'aria-haspopup': 'menu',
      id: trigger.props.id ?? triggerId,
      onClick: (event: React.MouseEvent<HTMLElement>) => {
        trigger.props.onClick?.(event)
        if (!event.defaultPrevented) handleToggle(event)
      },
      onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
        trigger.props.onKeyDown?.(event)
        if (!event.defaultPrevented) handleTriggerKeyDown(event)
      },
    })
  }

  return (
    <Button
      aria-controls={isOpen ? menuId : undefined}
      aria-expanded={isOpen}
      aria-haspopup='menu'
      className='bg-transparent'
      data-testid={`${dropdownId}-fallback-trigger`}
      id={triggerId}
      onClick={handleToggle}
      onKeyDown={handleTriggerKeyDown}
      size='sm'
      variant='ghost'
    >
      {trigger}
    </Button>
  )
}
