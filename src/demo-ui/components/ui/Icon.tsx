import React from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Circle,
  Clock,
  Cog,
  Copy,
  Crop,
  Dice5,
  Download,
  Eye,
  Home,
  Image,
  Info,
  Layers,
  Menu,
  Minus,
  Pause,
  Pencil,
  Play,
  Plus,
  Redo2,
  Search,
  Settings,
  Sparkles,
  Square,
  TriangleAlert,
  Undo2,
  X,
  type LucideIcon,
} from 'lucide-react'
import type { IconName } from './iconNames'

const ICON_COMPONENTS: Record<IconName, LucideIcon> = {
  eye: Eye,
  sphere: Circle,
  cog: Cog,
  home: Home,
  image: Image,
  play: Play,
  pause: Pause,
  pencil: Pencil,
  stop: Square,
  undo: Undo2,
  redo: Redo2,
  menu: Menu,
  'arrow-left': ArrowLeft,
  'arrow-right': ArrowRight,
  plus: Plus,
  minus: Minus,
  check: Check,
  cross: X,
  warning: TriangleAlert,
  info: Info,
  download: Download,
  copy: Copy,
  'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight,
  'chevron-up': ChevronUp,
  'chevron-down': ChevronDown,
  sparkles: Sparkles,
  crop: Crop,
  clock: Clock,
  search: Search,
  settings: Settings,
  layers: Layers,
  dice: Dice5,
}

interface IconProps extends Omit<React.SVGProps<SVGSVGElement>, 'name'> {
  name: IconName
  size?: number
}

/**
 * Renders the Icon mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const Icon: React.FC<IconProps> = ({ name, className = '', size = 16, ...props }) => {
  const Component = ICON_COMPONENTS[name]

  return <Component aria-hidden focusable='false' className={className} size={size} strokeWidth={2} {...props} />
}
