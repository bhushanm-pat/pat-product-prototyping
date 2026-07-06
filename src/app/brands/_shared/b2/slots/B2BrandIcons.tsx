import {
  Bell,
  CircleUserRound,
  Club,
  Dice5,
  Gift,
  Grid3X3,
  Heart,
  Home,
  Menu,
  Rocket,
  Search,
  ShieldCheck,
  Sparkles,
  Spade,
  Star,
  Store,
  Ticket,
  Trophy,
  Zap,
  type LucideIcon,
} from 'lucide-react'

import type { B2BrandIconName } from './B2BrandLayoutData'

const ICONS: Record<B2BrandIconName, LucideIcon> = {
  bell: Bell,
  cards: Club,
  dice: Dice5,
  gift: Gift,
  grid: Grid3X3,
  heart: Heart,
  home: Home,
  menu: Menu,
  rocket: Rocket,
  search: Search,
  shield: ShieldCheck,
  spade: Spade,
  sparkles: Sparkles,
  star: Star,
  store: Store,
  ticket: Ticket,
  trophy: Trophy,
  user: CircleUserRound,
  zap: Zap,
}

/** Props for rendering a configured B2 brand icon. */
export interface B2IconProps {
  /** Icon key from the B2 brand layout configuration. */
  name: B2BrandIconName
  /** Pixel size passed through to the Lucide icon. */
  size?: number
}

/**
 * Renders the Lucide icon configured for a B2 brand chrome slot.
 *
 * @param props - Icon render props.
 * @param props.name - B2 icon key to resolve.
 * @param props.size - Optional icon size in pixels.
 * @returns Decorative icon element for B2 chrome.
 */
export function B2Icon({ name, size = 18 }: B2IconProps) {
  const Icon = ICONS[name]
  return <Icon aria-hidden='true' size={size} strokeWidth={2.4} />
}
