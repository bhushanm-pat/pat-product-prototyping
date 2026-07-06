import { describe, expect, it } from 'vitest'
import {
  ALBUM_CARD_INSPECT_TRANSITION,
  ALBUM_CARD_RECYCLE_TRANSITION,
  buildAlbumCardCellState,
  getAlbumCardCellAnimation,
  getAlbumCardCellClassName,
  getAlbumCardCellClickIntent,
  splitCardNameRibbonText,
} from './AlbumCardCell.model'

describe('AlbumCardCell model', () => {
  it('derives owned duplicate and non-duplicate normal states', () => {
    expect(
      buildAlbumCardCellState({
        count: 3,
        isOwned: true,
        isRecycleMode: false,
        recycleSelected: 0,
        recycleAvailable: 2,
        wildSelectable: false,
      }),
    ).toEqual({
      duplicates: 2,
      isRecyclable: false,
      hasRecycleSelection: false,
      remainingRecyclable: 2,
      isInteractive: true,
    })

    expect(
      buildAlbumCardCellState({
        count: 1,
        isOwned: true,
        isRecycleMode: false,
        recycleSelected: 0,
        recycleAvailable: 0,
        wildSelectable: false,
      }),
    ).toEqual({
      duplicates: 0,
      isRecyclable: false,
      hasRecycleSelection: false,
      remainingRecyclable: 0,
      isInteractive: true,
    })
  })

  it('derives recycle selectable and non-recyclable states', () => {
    expect(
      buildAlbumCardCellState({
        count: 4,
        isOwned: true,
        isRecycleMode: true,
        recycleSelected: 1,
        recycleAvailable: 2,
        wildSelectable: false,
      }),
    ).toEqual({
      duplicates: 3,
      isRecyclable: true,
      hasRecycleSelection: true,
      remainingRecyclable: 2,
      isInteractive: true,
    })

    expect(
      buildAlbumCardCellState({
        count: 1,
        isOwned: true,
        isRecycleMode: true,
        recycleSelected: 0,
        recycleAvailable: 0,
        wildSelectable: false,
      }),
    ).toEqual({
      duplicates: 0,
      isRecyclable: false,
      hasRecycleSelection: false,
      remainingRecyclable: 0,
      isInteractive: false,
    })
  })

  it('selects recycle click intent while duplicates remain and deselects selected zero-remaining cells', () => {
    expect(
      getAlbumCardCellClickIntent({
        isOwned: true,
        isRecycleMode: true,
        isRecyclable: true,
        hasRecycleSelection: true,
        remainingRecyclable: 1,
        wildSelectable: false,
      }),
    ).toBe('recycle-select')

    expect(
      getAlbumCardCellClickIntent({
        isOwned: true,
        isRecycleMode: true,
        isRecyclable: true,
        hasRecycleSelection: true,
        remainingRecyclable: 0,
        wildSelectable: false,
      }),
    ).toBe('recycle-deselect')

    expect(
      getAlbumCardCellClickIntent({
        isOwned: true,
        isRecycleMode: true,
        isRecyclable: false,
        hasRecycleSelection: false,
        remainingRecyclable: 2,
        wildSelectable: false,
      }),
    ).toBe('none')
  })

  it('selects normal click intent only for owned or wild-selectable cells', () => {
    expect(
      getAlbumCardCellClickIntent({
        isOwned: true,
        isRecycleMode: false,
        isRecyclable: false,
        hasRecycleSelection: false,
        remainingRecyclable: 0,
        wildSelectable: false,
      }),
    ).toBe('select')

    expect(
      getAlbumCardCellClickIntent({
        isOwned: false,
        isRecycleMode: false,
        isRecyclable: false,
        hasRecycleSelection: false,
        remainingRecyclable: 0,
        wildSelectable: false,
      }),
    ).toBe('none')

    expect(
      getAlbumCardCellClickIntent({
        isOwned: false,
        isRecycleMode: false,
        isRecyclable: false,
        hasRecycleSelection: false,
        remainingRecyclable: 0,
        wildSelectable: true,
      }),
    ).toBe('select')
  })

  it('selects selected, dimmed, staggered, and recycle animation states', () => {
    const selected = getAlbumCardCellAnimation({
      index: 2,
      selected: true,
      dimmed: false,
      isRecycleMode: false,
      isRecyclable: false,
      hasRecycleSelection: false,
    })
    expect(selected.animate).toEqual({ scale: 1.4, y: -10, opacity: 1 })
    expect(selected.transition).toBe(ALBUM_CARD_INSPECT_TRANSITION)
    expect(selected.transitionKind).toBe('inspect-spring')

    const dimmed = getAlbumCardCellAnimation({
      index: 2,
      selected: false,
      dimmed: true,
      isRecycleMode: false,
      isRecyclable: false,
      hasRecycleSelection: false,
    })
    expect(dimmed.animate).toEqual({ scale: 0.88, opacity: 0.3 })
    expect(dimmed.transitionKind).toBe('inspect-spring')

    const staggered = getAlbumCardCellAnimation({
      index: 5,
      selected: false,
      dimmed: false,
      isRecycleMode: false,
      isRecyclable: false,
      hasRecycleSelection: false,
    })
    expect(staggered.animate).toEqual({ scale: 1, y: 0, opacity: 1 })
    expect(staggered.transition).toEqual({ delay: 0.2, duration: 0.25 })
    expect(staggered.transitionKind).toBe('stagger')

    const recycleSelected = getAlbumCardCellAnimation({
      index: 2,
      selected: false,
      dimmed: false,
      isRecycleMode: true,
      isRecyclable: true,
      hasRecycleSelection: true,
    })
    expect(recycleSelected.animate).toEqual({ scale: 1.05, y: -4, opacity: 1 })
    expect(recycleSelected.transition).toBe(ALBUM_CARD_RECYCLE_TRANSITION)
    expect(recycleSelected.transitionKind).toBe('recycle-spring')

    const recycleDimmed = getAlbumCardCellAnimation({
      index: 2,
      selected: false,
      dimmed: false,
      isRecycleMode: true,
      isRecyclable: false,
      hasRecycleSelection: false,
    })
    expect(recycleDimmed.animate).toEqual({ scale: 0.88, opacity: 0.3 })
    expect(recycleDimmed.transition).toBe(ALBUM_CARD_INSPECT_TRANSITION)
    expect(recycleDimmed.transitionKind).toBe('inspect-spring')
  })

  it('composes selected, recycle-selected, interactive, and recyclable class modifiers', () => {
    const selectedClasses = getAlbumCardCellClassName({
      selected: true,
      isRecycleMode: false,
      isRecyclable: false,
      hasRecycleSelection: false,
      isInteractive: true,
    })

    expect(selectedClasses).toContain('pf-set-detail__card-cell')
    expect(selectedClasses).toContain('pf-album-cell')
    expect(selectedClasses).toContain('pf-album-cell--selected')
    expect(selectedClasses).toContain('pf-album-cell--interactive')
    expect(selectedClasses).not.toContain('pf-album-cell--recycle-selected')

    const recycleClasses = getAlbumCardCellClassName({
      selected: false,
      isRecycleMode: true,
      isRecyclable: true,
      hasRecycleSelection: true,
      isInteractive: true,
    })

    expect(recycleClasses).toContain('pf-album-cell--recycle-selected')
    expect(recycleClasses).toContain('pf-album-cell--interactive')
    expect(recycleClasses).toContain('pf-recycle__card--recyclable')
    expect(recycleClasses).toContain('pf-recycle__card--selected')
  })

  it('splits ribbon text into single-line and multiline models', () => {
    expect(splitCardNameRibbonText('Cactus Ace')).toEqual({
      multiLine: false,
      line1: 'Cactus Ace',
      line2: '',
      svgHeight: 22,
    })

    expect(splitCardNameRibbonText('Golden Desert Dragon')).toEqual({
      multiLine: true,
      line1: 'Golden Desert',
      line2: 'Dragon',
      svgHeight: 32,
    })
  })
})
