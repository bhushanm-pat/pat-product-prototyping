import { Icon } from '@/demo-ui/components/ui/Icon'
import type { DropdownMenuItem } from '@/demo-ui/components/ui/DropdownMenu'

interface DropdownMenuItemContentProps {
  hasCheckedState: boolean
  hasDescription: boolean
  hasSubmenu: boolean
  isMobile: boolean
  item: DropdownMenuItem
}

/** Renders label, description, checkmark, submenu, and shortcut content for a dropdown item. */
export function DropdownMenuItemContent({
  hasCheckedState,
  hasDescription,
  hasSubmenu,
  isMobile,
  item,
}: DropdownMenuItemContentProps) {
  return (
    <>
      <span className='flex min-w-0 items-start gap-2'>
        {hasCheckedState ? (
          <span className='mt-0.5 grid h-3 w-3 place-items-center text-accent'>
            {item.checked === true ? <Icon aria-hidden='true' name='check' size={12} /> : null}
          </span>
        ) : null}
        <span className='min-w-0 flex-1'>
          <span className='block truncate'>{item.label}</span>
          {hasDescription ? (
            <span className='mt-0.5 block whitespace-normal text-[11px] leading-snug text-[var(--text-tertiary)] group-hover:text-[var(--text-secondary)]'>
              {item.description}
            </span>
          ) : null}
        </span>
      </span>
      {hasSubmenu ? (
        <span className='ms-2 shrink-0 opacity-50 text-xs'>›</span>
      ) : !isMobile && item.shortcut ? (
        <span className='text-xs text-[var(--text-tertiary)] group-hover:text-[var(--text-secondary)] font-mono ms-4 shrink-0'>
          {item.shortcut}
        </span>
      ) : null}
    </>
  )
}
