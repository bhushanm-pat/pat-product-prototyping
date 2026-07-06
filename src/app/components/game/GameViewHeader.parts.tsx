import { Menu, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { ReactNode, RefObject } from 'react'
import { m as MotionEl } from 'motion/react'
import { sx } from '@/shared/utils/sx'
import { LoyaltyInGameIcon } from './LoyaltyInGameIcon'

/**
 * Menu item passed from the game header shell into the expandable menu renderer.
 */
export interface ExpandableGameMenuItem {
  /** Display label for the menu item. */
  title: string
  /** Icon element rendered above the label. */
  icon: ReactNode
  /** Click handler owned by the game header shell. */
  onClick: () => void
}

interface ExpandableGameMenuProps {
  isOpen: boolean
  items: ExpandableGameMenuItem[]
  onToggle: () => void
}

interface BrandLogoLinkProps {
  logo: string
  label: string
}

interface InPlayIconsLaneProps {
  dragScrollRef: RefObject<HTMLDivElement | null>
  onLoyaltyClick?: () => void
  children: ReactNode
}

interface GetCoinsButtonProps {
  'data-testid': string
  onClick: () => void
}

interface MenuCloseOverlayProps {
  onClose: () => void
}

interface MenuButtonProps {
  isOpen: boolean
  onToggle: () => void
}

interface MenuPanelProps {
  items: ExpandableGameMenuItem[]
}

interface MenuItemButtonProps {
  item: ExpandableGameMenuItem
}

function MenuButton({ isOpen, onToggle }: MenuButtonProps) {
  return (
    <MotionEl.button
      data-testid='game-view-header-toggle-menu'
      type='button'
      onClick={onToggle}
      className='flex items-center justify-center cursor-pointer transition-all z-[4]'
      style={sx({
        width: '40px',
        height: '40px',
        backgroundColor: 'var(--color-base-20)',
        border: '1px solid var(--color-text-secondary)',
        borderRadius: isOpen ? '100px 100px 0 0' : '100px',
        borderBottomWidth: isOpen ? 0 : '1px',
        color: 'var(--color-base-100)',
      })}
      aria-label={isOpen ? 'Close menu' : 'Open menu'}
      aria-expanded={isOpen}
    >
      {isOpen ? <X size={16} /> : <Menu size={16} />}
    </MotionEl.button>
  )
}

function MenuPanel({ items }: MenuPanelProps) {
  return (
    <>
      <div
        className='absolute z-[4]'
        style={sx({
          width: '40px',
          height: '20px',
          top: '20px',
          left: 0,
          backgroundColor: 'var(--color-base-20)',
          borderLeft: '1px solid var(--color-text-secondary)',
          borderRight: '1px solid var(--color-text-secondary)',
        })}
      />
      <div
        className='absolute z-[4]'
        style={sx({
          backgroundColor: 'var(--color-base-20)',
          border: '1px solid var(--color-text-secondary)',
          borderRadius: '8px',
          borderTopLeftRadius: 0,
          top: '40px',
          left: 0,
          width: '150px',
          padding: '8px 4px',
          overflow: 'visible',
        })}
      >
        <div className='grid grid-cols-2' style={sx({ gap: '8px' })}>
          {items.map((item) => (
            <MenuItemButton key={item.title} item={item} />
          ))}
        </div>
      </div>
    </>
  )
}

function MenuItemButton({ item }: MenuItemButtonProps) {
  return (
    <MotionEl.button
      data-testid='game-view-header-menu-item'
      type='button'
      onClick={item.onClick}
      className='flex flex-col items-center justify-center cursor-pointer transition-opacity hover:opacity-80'
      style={sx({
        marginLeft: '4px',
        marginRight: '4px',
        aspectRatio: '1',
        flex: 1,
        backgroundColor: 'var(--color-base-10)',
        borderRadius: '8px',
        gap: '4px',
        padding: '6px',
        paddingTop: '12px',
        paddingBottom: '12px',
      })}
    >
      <div
        className='flex items-center justify-center'
        style={sx({
          height: '20px',
          aspectRatio: '1',
        })}
      >
        {item.icon}
      </div>
      <span
        className='text-center'
        style={sx({
          fontSize: '10px',
          fontWeight: 500,
          color: 'var(--color-base-60)',
        })}
      >
        {item.title}
      </span>
    </MotionEl.button>
  )
}

/**
 * Renders the expandable game menu button and open menu panel.
 *
 * @param props - Expandable game menu props.
 * @param props.isOpen - Whether the menu panel is currently visible.
 * @param props.items - Menu item models with caller-owned click handlers.
 * @param props.onToggle - Callback for toggling the menu open state.
 * @returns The menu trigger and, when open, the menu panel.
 */
export function ExpandableGameMenu({ isOpen, items, onToggle }: ExpandableGameMenuProps) {
  return (
    <div className='relative'>
      <MenuButton isOpen={isOpen} onToggle={onToggle} />

      {isOpen && <MenuPanel items={items} />}
    </div>
  )
}

/**
 * Renders the brand logo link used by the game header.
 *
 * @param props - Brand logo link props.
 * @param props.logo - Public image source for the active brand logo.
 * @param props.label - Accessible label and image alt text for the active brand.
 * @returns A home link containing the active brand logo image.
 */
export function BrandLogoLink({ logo, label }: BrandLogoLinkProps) {
  return (
    <Link data-testid='game-view-header-home-link' to='/' className='flex items-center'>
      <img src={logo} alt={label} className='w-12 h-12 object-contain' />
    </Link>
  )
}

/**
 * Renders the horizontally scrollable in-play icon lane.
 *
 * @param props - In-play icons lane props.
 * @param props.dragScrollRef - Ref connected to the drag-scroll hook owned by the header shell.
 * @param props.onLoyaltyClick - Optional callback for opening loyalty UI from the static loyalty icon.
 * @param props.children - Dynamic in-play icon elements built by the header shell.
 * @returns The loyalty icon followed by caller-provided dynamic icon elements.
 */
export function InPlayIconsLane({ dragScrollRef, onLoyaltyClick, children }: InPlayIconsLaneProps) {
  return (
    <div
      ref={dragScrollRef}
      className='in-play-header-icons flex items-center flex-1 min-w-0 justify-start gap-2 pe-2 h-full overflow-x-auto overscroll-x-contain overflow-y-hidden scrollbar-hide'
    >
      <LoyaltyInGameIcon data-testid='game-view-header-loyalty-click' onClick={onLoyaltyClick} />

      {children}
    </div>
  )
}

/**
 * Renders the game header get-coins call to action.
 *
 * @param props - Get-coins button props.
 * @param props.data-testid - Stable test id for the get-coins button.
 * @param props.onClick - Callback owned by the header shell for opening the shop.
 * @returns A Motion button matching the native get-coins header action.
 */
export function GetCoinsButton({ 'data-testid': testId, onClick }: GetCoinsButtonProps) {
  return (
    <MotionEl.button
      data-testid={testId}
      type='button'
      onClick={onClick}
      className='flex items-center justify-center rounded-lg text-white uppercase transition-transform active:scale-95 shrink-0'
      style={sx({
        background:
          'linear-gradient(180deg, var(--color-get-coins-gradient-1) 0%, var(--color-get-coins-gradient-2) 100%)',
        color: 'var(--color-action-text)',
        textShadow: 'var(--get-coins-text-shadow)',
        height: '32px',
        fontSize: '12px',
        fontWeight: 600,
        paddingLeft: '8px',
        paddingRight: '8px',
        borderRadius: '8px',
      })}
    >
      Get Coins
    </MotionEl.button>
  )
}

/**
 * Renders the click-outside overlay used to close the open game menu.
 *
 * @param props - Menu close overlay props.
 * @param props.onClose - Callback for closing the menu.
 * @returns A fixed invisible overlay covering the viewport behind the open menu.
 */
export function MenuCloseOverlay({ onClose }: MenuCloseOverlayProps) {
  return (
    <div
      data-testid='game-view-header-menu-open'
      className='fixed inset-0 z-[3]'
      onClick={onClose}
      aria-hidden='true'
    />
  )
}
