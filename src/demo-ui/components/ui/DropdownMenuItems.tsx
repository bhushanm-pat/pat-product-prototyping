import React, { use, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { m, AnimatePresence } from 'motion/react'
import { soundManager } from '@/demo-ui/lib/audio/SoundManager'
import { useIsMobile } from '@/demo-ui/hooks/useMediaQuery'
import { DropdownMenuItemContent } from '@/demo-ui/components/ui/DropdownMenuItemContent'
import { SubmenuPortalContext } from '@/demo-ui/components/ui/DropdownMenuContext'
import { useDropdownSubmenuPosition } from '@/demo-ui/components/ui/useDropdownSubmenuPosition'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'
import { sx } from '@/shared/utils/sx'
import type { DropdownMenuItem } from './DropdownMenu'

const PortaledSubmenu: React.FC<{
  depth: number
  items: DropdownMenuItem[]
  menuId: string
  onClose: () => void
  onMouseEnter: () => void
  onMouseLeave: () => void
  triggerRect: DOMRect
}> = ({ items, menuId, triggerRect, onClose, depth, onMouseEnter, onMouseLeave }) => {
  const { coords, menuRef, ready } = useDropdownSubmenuPosition(triggerRect)

  const portalContainerRef = use(SubmenuPortalContext)
  const portalTarget = portalContainerRef?.current ?? document.body

  const submenuContent = (
    <m.div
      ref={menuRef}
      data-dropdown-content='true'
      data-testid='dropdown-submenu'
      id={menuId}
      role='menu'
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: ready ? 1 : 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.12 }}
      className='glass-panel min-w-[180px] max-w-[280px] rounded-lg py-1 shadow-xl border border-border-default'
      style={sx({
        position: 'fixed',
        top: coords.top,
        left: coords.left,
        zIndex: 200 + depth * 10,
        maxHeight: '60vh',
        overflowY: 'auto',
        backdropFilter: 'blur(16px)',
        visibility: ready ? 'visible' : 'hidden',
      })}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <MenuItems items={items} menuId={menuId} onClose={onClose} depth={depth + 1} />
    </m.div>
  )

  return createPortal(submenuContent, portalTarget)
}

/**
 * Renders dropdown menu rows, section headers, separators, and nested submenus.
 *
 * @returns JSX for the dropdown menu item list.
 */
export const MenuItems: React.FC<{
  depth?: number
  items: DropdownMenuItem[]
  menuId: string
  onClose: () => void
}> = ({ items, menuId, onClose, depth = 0 }) => {
  const isMobile = useIsMobile()
  const [activeSubmenuIndex, setActiveSubmenuIndex] = useState<number | null>(null)
  const [submenuTriggerRect, setSubmenuTriggerRect] = useState<DOMRect | null>(null)
  const itemsRef = useRef<(HTMLButtonElement | null)[]>([])
  const { clearTimeouts: clearCloseTimeout, scheduleTimeout: scheduleCloseTimeout } = useTimeoutRegistry()

  const [mountTime] = useState(() => Date.now())
  const MOUNT_GRACE_PERIOD_MS = 150

  const isWithinGracePeriod = () => Date.now() - mountTime < MOUNT_GRACE_PERIOD_MS

  const scheduleClose = () => {
    clearCloseTimeout()
    scheduleCloseTimeout(() => {
      setActiveSubmenuIndex(null)
      setSubmenuTriggerRect(null)
    }, 100)
  }

  const openSubmenu = (index: number) => {
    clearCloseTimeout()
    const button = itemsRef.current[index]
    if (button) {
      setSubmenuTriggerRect(button.getBoundingClientRect())
      setActiveSubmenuIndex(index)
    }
  }

  return (
    <>
      {items.map((item, index) => {
        const itemKey = item['data-testid'] ?? `${item.label}-${String(index)}`

        if (item.label === '---') {
          return (
            <div key={`sep-${String(index)}`} className='h-px bg-[var(--border-subtle)] my-1.5 mx-2' role='separator' />
          )
        }

        if (!item.onClick && !item.items && !item.disabled) {
          return (
            <div
              key={`header-${itemKey}`}
              className='px-3 py-1.5 text-xs font-bold text-accent uppercase tracking-wider opacity-70'
              role='presentation'
            >
              {item.label}
            </div>
          )
        }

        const hasSubmenu = !!item.items
        const isSubmenuOpen = activeSubmenuIndex === index
        const hasCheckedState = item.checked !== undefined
        const hasDescription = item.description !== undefined && item.description.trim().length > 0

        return (
          <React.Fragment key={itemKey}>
            <m.button
              aria-controls={hasSubmenu && isSubmenuOpen ? `${menuId}-submenu-${String(index)}` : undefined}
              aria-checked={hasCheckedState ? item.checked : undefined}
              aria-expanded={hasSubmenu ? isSubmenuOpen : undefined}
              aria-haspopup={hasSubmenu ? 'menu' : undefined}
              type='button'
              ref={(el) => {
                itemsRef.current[index] = el
              }}
              onClick={() => {
                if (item.disabled) return
                if (hasSubmenu) {
                  if (isSubmenuOpen) {
                    setActiveSubmenuIndex(null)
                    setSubmenuTriggerRect(null)
                  } else {
                    openSubmenu(index)
                  }
                } else if (item.onClick) {
                  soundManager.playClick()
                  item.onClick()
                  onClose()
                }
              }}
              onMouseEnter={() => {
                if (item.disabled) {
                  scheduleClose()
                  return
                }
                soundManager.playHover()
                if (isWithinGracePeriod()) return
                if (hasSubmenu) {
                  openSubmenu(index)
                } else {
                  scheduleClose()
                }
              }}
              disabled={item.disabled}
              role={hasCheckedState ? 'menuitemcheckbox' : 'menuitem'}
              className={`
                w-full text-left px-3 text-sm flex items-center justify-between gap-3 group
                ${hasDescription ? 'py-2' : 'py-1.5'}
                ${item.disabled ? 'text-[var(--text-tertiary)] cursor-not-allowed' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer'}
                ${isSubmenuOpen ? 'bg-[var(--bg-hover)] text-[var(--text-primary)]' : ''}
              `}
              data-testid={item['data-testid']}
            >
              <DropdownMenuItemContent
                hasCheckedState={hasCheckedState}
                hasDescription={hasDescription}
                hasSubmenu={hasSubmenu}
                isMobile={isMobile}
                item={item}
              />
            </m.button>

            <AnimatePresence>
              {hasSubmenu && isSubmenuOpen && submenuTriggerRect && item.items && (
                <PortaledSubmenu
                  items={item.items}
                  menuId={`${menuId}-submenu-${String(index)}`}
                  triggerRect={submenuTriggerRect}
                  onClose={onClose}
                  depth={depth}
                  onMouseEnter={clearCloseTimeout}
                  onMouseLeave={scheduleClose}
                />
              )}
            </AnimatePresence>
          </React.Fragment>
        )
      })}
    </>
  )
}
