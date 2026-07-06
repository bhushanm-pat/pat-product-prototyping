export type AlbumCardCellClickIntent = 'none' | 'select' | 'recycle-select' | 'recycle-deselect'

export type AlbumCardCellTransitionKind = 'inspect-spring' | 'recycle-spring' | 'stagger'

export interface AlbumCardCellSpringTransition {
  type: 'spring'
  stiffness: number
  damping: number
  mass?: number
}

export interface AlbumCardCellStaggerTransition {
  delay: number
  duration: number
}

export type AlbumCardCellTransitionConfig = AlbumCardCellSpringTransition | AlbumCardCellStaggerTransition

export type AlbumCardCellAnimationState = Record<string, number>

export interface AlbumCardCellAnimationModel {
  animate: AlbumCardCellAnimationState
  transition: AlbumCardCellTransitionConfig
  transitionKind: AlbumCardCellTransitionKind
}

export interface AlbumCardCellStateInput {
  count: number
  isOwned: boolean
  isRecycleMode: boolean
  recycleSelected: number
  recycleAvailable: number
  wildSelectable: boolean
}

export interface AlbumCardCellStateModel {
  duplicates: number
  isRecyclable: boolean
  hasRecycleSelection: boolean
  remainingRecyclable: number
  isInteractive: boolean
}

export interface AlbumCardCellClickIntentInput {
  isOwned: boolean
  isRecycleMode: boolean
  isRecyclable: boolean
  hasRecycleSelection: boolean
  remainingRecyclable: number
  wildSelectable: boolean
}

export interface AlbumCardCellAnimationInput {
  index: number
  selected: boolean
  dimmed: boolean
  isRecycleMode: boolean
  isRecyclable: boolean
  hasRecycleSelection: boolean
}

export interface AlbumCardCellClassNameInput {
  selected: boolean
  isRecycleMode: boolean
  isRecyclable: boolean
  hasRecycleSelection: boolean
  isInteractive: boolean
}

export interface CardNameRibbonTextModel {
  multiLine: boolean
  line1: string
  line2: string
  svgHeight: number
}

const ALBUM_CARD_STAGGER_DELAY_STEP = 0.04
const ALBUM_CARD_STAGGER_DURATION = 0.25

export const ALBUM_CARD_INSPECT_TRANSITION = {
  type: 'spring',
  stiffness: 260,
  damping: 26,
  mass: 1,
} as const satisfies AlbumCardCellSpringTransition

export const ALBUM_CARD_RECYCLE_TRANSITION = {
  type: 'spring',
  stiffness: 400,
  damping: 22,
} as const satisfies AlbumCardCellSpringTransition

/** Builds the display and interaction state for one album card grid cell. */
export function buildAlbumCardCellState({
  count,
  isOwned,
  isRecycleMode,
  recycleSelected,
  recycleAvailable,
  wildSelectable,
}: AlbumCardCellStateInput): AlbumCardCellStateModel {
  const duplicates = count > 1 ? count - 1 : 0
  const isRecyclable = isRecycleMode && duplicates > 0
  const hasRecycleSelection = recycleSelected > 0
  const remainingRecyclable = recycleAvailable
  const isInteractive = isRecycleMode ? isRecyclable : isOwned || wildSelectable

  return {
    duplicates,
    isRecyclable,
    hasRecycleSelection,
    remainingRecyclable,
    isInteractive,
  }
}

/** Returns the callback branch a card cell click should execute. */
export function getAlbumCardCellClickIntent({
  isOwned,
  isRecycleMode,
  isRecyclable,
  hasRecycleSelection,
  remainingRecyclable,
  wildSelectable,
}: AlbumCardCellClickIntentInput): AlbumCardCellClickIntent {
  if (isRecycleMode) {
    if (!isRecyclable) return 'none'
    if (remainingRecyclable > 0) return 'recycle-select'
    return hasRecycleSelection ? 'recycle-deselect' : 'none'
  }

  return isOwned || wildSelectable ? 'select' : 'none'
}

/** Selects the Motion animate target and transition config for one card cell. */
export function getAlbumCardCellAnimation({
  index,
  selected,
  dimmed,
  isRecycleMode,
  isRecyclable,
  hasRecycleSelection,
}: AlbumCardCellAnimationInput): AlbumCardCellAnimationModel {
  const staggerTransition = {
    delay: index * ALBUM_CARD_STAGGER_DELAY_STEP,
    duration: ALBUM_CARD_STAGGER_DURATION,
  }
  const defaultTransition = selected || dimmed ? ALBUM_CARD_INSPECT_TRANSITION : staggerTransition
  const defaultTransitionKind: AlbumCardCellTransitionKind = selected || dimmed ? 'inspect-spring' : 'stagger'

  if (isRecycleMode) {
    if (isRecyclable) {
      return {
        animate: hasRecycleSelection ? { scale: 1.05, y: -4, opacity: 1 } : { scale: 1, y: 0, opacity: 1 },
        transition: ALBUM_CARD_RECYCLE_TRANSITION,
        transitionKind: 'recycle-spring',
      }
    }

    return {
      animate: { scale: 0.88, opacity: 0.3 },
      transition: ALBUM_CARD_INSPECT_TRANSITION,
      transitionKind: 'inspect-spring',
    }
  }

  if (selected) {
    return {
      animate: { scale: 1.4, y: -10, opacity: 1 },
      transition: defaultTransition,
      transitionKind: defaultTransitionKind,
    }
  }

  if (dimmed) {
    return {
      animate: { scale: 0.88, opacity: 0.3 },
      transition: defaultTransition,
      transitionKind: defaultTransitionKind,
    }
  }

  return {
    animate: { scale: 1, y: 0, opacity: 1 },
    transition: defaultTransition,
    transitionKind: defaultTransitionKind,
  }
}

/** Builds the root class string for the album card cell. */
export function getAlbumCardCellClassName({
  selected,
  isRecycleMode,
  isRecyclable,
  hasRecycleSelection,
  isInteractive,
}: AlbumCardCellClassNameInput): string {
  const zModifier = selected
    ? 'pf-album-cell--selected'
    : isRecycleMode && hasRecycleSelection
      ? 'pf-album-cell--recycle-selected'
      : ''

  return [
    'pf-set-detail__card-cell',
    'pf-album-cell',
    zModifier,
    isInteractive ? 'pf-album-cell--interactive' : '',
    isRecycleMode && isRecyclable ? 'pf-recycle__card--recyclable' : '',
    isRecycleMode && hasRecycleSelection ? 'pf-recycle__card--selected' : '',
  ]
    .filter(Boolean)
    .join(' ')
}

/** Splits card names into the single-line or two-line ribbon text model. */
export function splitCardNameRibbonText(name: string): CardNameRibbonTextModel {
  const words = name.split(' ')
  const multiLine = name.length > 11 && words.length >= 2
  const splitIndex = Math.ceil(words.length / 2)

  return {
    multiLine,
    line1: multiLine ? words.slice(0, splitIndex).join(' ') : name,
    line2: multiLine ? words.slice(splitIndex).join(' ') : '',
    svgHeight: multiLine ? 32 : 22,
  }
}
