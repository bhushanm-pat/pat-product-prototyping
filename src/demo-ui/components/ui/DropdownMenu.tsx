import React, { useState, useRef, useEffect, useId, useMemo } from 'react'
import { m, AnimatePresence } from 'motion/react'
import { useShallow } from 'zustand/react/shallow'
import { soundManager } from '@/demo-ui/lib/audio/SoundManager'
import { useDropdownStore } from '@/demo-ui/stores/dropdownStore'
import { renderDropdownMenuTrigger } from '@/demo-ui/components/ui/dropdownMenuTrigger'
import { focusMenuItem, focusTrigger, type MenuFocusTarget } from '@/demo-ui/components/ui/dropdownMenuKeyboard'
import { Input } from '@/demo-ui/components/ui/forms/Input'
import { Icon } from '@/demo-ui/components/ui/Icon'
import { MenuItems } from '@/demo-ui/components/ui/DropdownMenuItems'
import { SubmenuPortalContext } from '@/demo-ui/components/ui/DropdownMenuContext'
import { useDropdownPosition } from '@/demo-ui/components/ui/useDropdownPosition'
import { sx } from '@/shared/utils/sx'

export interface DropdownMenuItem {
  description?: string
  label: string
  onClick?: () => void
  checked?: boolean
  disabled?: boolean
  shortcut?: string
  'data-testid'?: string
  items?: DropdownMenuItem[] // Submenu support
}

export interface DropdownMenuSearchConfig {
  ariaLabel: string
  autoFocus?: boolean
  noResultsLabel?: string
  placeholder?: string
  testId?: string
}

export interface DropdownMenuProps {
  trigger: React.ReactNode
  items: DropdownMenuItem[]
  className?: string
  align?: 'left' | 'right'
  maxHeight?: number
  onClose?: () => void
  id?: string
  search?: DropdownMenuSearchConfig
}

/**
 * A dropdown menu component with global state coordination.
 * Uses the native HTML popover API for light-dismiss behavior.
 * Only one dropdown can be open at a time across the entire app.
 * Supports submenus, keyboard navigation, and click-outside closing.
 */
export const DropdownMenu: React.FC<DropdownMenuProps> = ({
  trigger,
  items,
  className = '',
  align = 'left',
  maxHeight,
  onClose,
  id: providedId,
  search,
}) => {
  const autoId = useId()
  const dropdownId = providedId || `dropdown-${autoId}`
  const triggerId = `${dropdownId}-trigger`
  const menuId = `${dropdownId}-menu`
  const popoverRef = useRef<HTMLDivElement>(null)
  const pendingFocusRef = useRef<MenuFocusTarget | null>(null)
  const searchInputRef = useRef<HTMLInputElement | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  const { isOpen, toggleDropdown, closeDropdown, openDropdown } = useDropdownStore(
    useShallow((state) => ({
      isOpen: state.openDropdownId === dropdownId,
      toggleDropdown: state.toggleDropdown,
      closeDropdown: state.closeDropdown,
      openDropdown: state.openDropdown,
    })),
  )

  const triggerRef = useRef<HTMLDivElement>(null)
  const coords = useDropdownPosition({ align, isOpen, popoverRef, triggerRef })

  const prevIsOpenRef = useRef(isOpen)
  useEffect(() => {
    if (prevIsOpenRef.current && !isOpen && onClose) {
      onClose()
    }
    prevIsOpenRef.current = isOpen
  }, [isOpen, onClose])

  useEffect(() => {
    if (!isOpen || pendingFocusRef.current === null) return
    const target = pendingFocusRef.current
    queueMicrotask(() => {
      focusMenuItem(popoverRef.current, target)
      pendingFocusRef.current = null
    })
  }, [isOpen])

  useEffect(() => {
    return () => {
      closeDropdown(dropdownId)
    }
  }, [dropdownId, closeDropdown])

  useEffect(() => {
    if (!isOpen && searchQuery.length > 0) {
      setSearchQuery('')
    }
  }, [isOpen, searchQuery])

  useEffect(() => {
    if (!isOpen || search?.autoFocus !== true) return
    queueMicrotask(() => {
      searchInputRef.current?.focus()
    })
  }, [isOpen, search?.autoFocus])

  // Sync popover visibility with store state
  useEffect(() => {
    const popover = popoverRef.current
    if (!popover) return
    syncPopoverVisibility(popover, isOpen)
  }, [isOpen])

  // Handle toggle event to sync store when popover closes via light-dismiss
  useEffect(() => {
    const popover = popoverRef.current
    if (!popover) return

    const handleToggle = (e: Event) => {
      const toggleEvent = e as ToggleEvent
      if (toggleEvent.newState === 'closed') {
        closeDropdown(dropdownId)
      } else if (toggleEvent.newState === 'open') {
        openDropdown(dropdownId)
      }
    }

    popover.addEventListener('toggle', handleToggle)
    return () => {
      popover.removeEventListener('toggle', handleToggle)
    }
  }, [dropdownId, closeDropdown, openDropdown])

  const handleToggle = (e: React.MouseEvent<HTMLElement>) => {
    if (!isOpen) {
      soundManager.playSwish()
    } else {
      soundManager.playClick()
    }
    toggleDropdown(dropdownId)
    e.stopPropagation()
  }

  const openWithFocus = (target: MenuFocusTarget) => {
    pendingFocusRef.current = target
    if (isOpen) {
      focusMenuItem(popoverRef.current, target)
      pendingFocusRef.current = null
      return
    }
    soundManager.playSwish()
    openDropdown(dropdownId)
  }

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      openWithFocus('first')
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      openWithFocus('last')
    }
  }

  const handleMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      closeMenu()
      focusTrigger(triggerRef.current)
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      focusMenuItem(event.currentTarget, 'next')
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      focusMenuItem(event.currentTarget, 'previous')
      return
    }
    if (event.key === 'Home') {
      event.preventDefault()
      focusMenuItem(event.currentTarget, 'first')
      return
    }
    if (event.key === 'End') {
      event.preventDefault()
      focusMenuItem(event.currentTarget, 'last')
    }
  }

  const closeMenu = () => {
    closeDropdown(dropdownId)
  }

  const menuVariants = {
    closed: { opacity: 0, y: -8, scale: 0.95, transition: { duration: 0.1 } },
    open: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { type: 'spring' as const, damping: 25, stiffness: 400, mass: 0.5 },
    },
  }

  const triggerNode = renderDropdownMenuTrigger({
    dropdownId,
    handleToggle,
    handleTriggerKeyDown,
    isOpen,
    menuId,
    trigger,
    triggerId,
  })
  const displayedItems = useMemo(
    () => (search === undefined ? items : getSearchableDropdownItems(items, searchQuery)),
    [items, search, searchQuery],
  )
  const searchTestId = search?.testId ?? `${dropdownId}-search`

  return (
    <>
      <div
        data-testid='dropdown-menu-toggle'
        ref={triggerRef}
        data-dropdown-trigger={dropdownId}
        className={`inline-flex ${className}`}
      >
        {triggerNode}
      </div>

      <div
        ref={popoverRef}
        popover='auto'
        id={dropdownId}
        data-dropdown-content='true'
        data-dropdown-id={dropdownId}
        data-testid={`${dropdownId}-popover`}
        className='m-0 p-0 border-none bg-transparent'
        style={sx({
          position: 'fixed',
          top: coords.top,
          left: coords.left,
        })}
      >
        <SubmenuPortalContext value={popoverRef}>
          <AnimatePresence>
            {isOpen && (
              <m.div
                aria-labelledby={triggerId}
                data-testid='dropdown-menu-stop-propagation'
                id={menuId}
                initial='closed'
                animate='open'
                exit='closed'
                role='menu'
                variants={menuVariants}
                className='glass-panel min-w-[180px] max-w-[320px] rounded-lg py-1 shadow-xl border border-border-default'
                style={sx({
                  maxHeight: maxHeight != null ? maxHeight : '80vh',
                  overflowY: 'auto',
                  backdropFilter: 'blur(16px)',
                })}
                onClick={(e) => {
                  e.stopPropagation()
                }}
                onKeyDown={handleMenuKeyDown}
              >
                {search !== undefined ? (
                  <div className='sticky top-0 z-10 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-2'>
                    <Input
                      aria-label={search.ariaLabel}
                      className='h-8 rounded-md py-1 text-xs'
                      clearable
                      containerClassName='gap-0'
                      data-testid={searchTestId}
                      leftIcon={<Icon name='search' size={14} />}
                      onChange={(event) => {
                        setSearchQuery(event.target.value)
                      }}
                      onKeyDown={(event) => {
                        if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
                          event.stopPropagation()
                        }
                      }}
                      placeholder={search.placeholder ?? 'Search'}
                      ref={searchInputRef}
                      type='search'
                      value={searchQuery}
                    />
                  </div>
                ) : null}
                {displayedItems.length > 0 ? (
                  <MenuItems items={displayedItems} menuId={menuId} onClose={closeMenu} />
                ) : (
                  <div className='px-3 py-3 text-xs text-[var(--text-tertiary)]' data-testid={`${searchTestId}-empty`}>
                    {search?.noResultsLabel ?? 'No matching items.'}
                  </div>
                )}
              </m.div>
            )}
          </AnimatePresence>
        </SubmenuPortalContext>
      </div>
    </>
  )
}

function getSearchableDropdownItems(items: DropdownMenuItem[], query: string): DropdownMenuItem[] {
  const normalizedQuery = query.trim().toLowerCase()
  if (normalizedQuery.length === 0) return items

  return flattenDropdownSearchMatches(items, normalizedQuery)
}

function flattenDropdownSearchMatches(items: DropdownMenuItem[], normalizedQuery: string): DropdownMenuItem[] {
  return items.flatMap((item) => {
    if (item.label === '---') return []

    const itemMatches = dropdownItemMatchesQuery(item, normalizedQuery)
    if (item.items !== undefined) {
      const childMatches = flattenDropdownSearchMatches(item.items, normalizedQuery)
      if (childMatches.length > 0) return childMatches

      return itemMatches ? collectActionableDropdownItems(item.items) : []
    }

    return itemMatches && isActionableDropdownItem(item) ? [item] : []
  })
}

function collectActionableDropdownItems(items: DropdownMenuItem[]): DropdownMenuItem[] {
  return items.flatMap((item) => {
    if (item.label === '---') return []
    if (item.items !== undefined) return collectActionableDropdownItems(item.items)

    return isActionableDropdownItem(item) ? [item] : []
  })
}

function isActionableDropdownItem(item: DropdownMenuItem): boolean {
  return item.onClick !== undefined || item.disabled === true
}

function dropdownItemMatchesQuery(item: DropdownMenuItem, normalizedQuery: string): boolean {
  const searchableText = [item.label, item.description, item.shortcut].filter(isSearchableText).join(' ')
  return searchableText.toLowerCase().includes(normalizedQuery)
}

function isSearchableText(value: string | undefined): value is string {
  return value !== undefined && value.trim().length > 0
}

function syncPopoverVisibility(popover: HTMLDivElement, isOpen: boolean): void {
  if (!popover.isConnected) return

  try {
    if (isOpen && !popover.matches(':popover-open')) {
      popover.showPopover()
    } else if (!isOpen && popover.matches(':popover-open')) {
      popover.hidePopover()
    }
  } catch (error) {
    if (!(error instanceof DOMException && error.name === 'InvalidStateError')) {
      throw error
    }
  }
}
