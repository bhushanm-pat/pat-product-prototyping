import { describe, expect, it } from 'vitest'
import {
  getStyleSeriesLadderPrizeRows,
  getStyleSeriesStagePrizeRows,
  packLabel,
  rankRange,
} from './styleSeriesDialogModel'

describe('styleSeriesDialogModel prize table helpers', () => {
  it('formats rank ranges and nullable packs', () => {
    expect(rankRange(1, 1)).toBe('#1')
    expect(rankRange(2, 3)).toBe('#2–3')
    expect(packLabel('gold')).toBe('Gold pack')
    expect(packLabel(null)).toBe('—')
  })

  it('builds stage prize disclosure rows from the prize and points tables', () => {
    expect(getStyleSeriesStagePrizeRows()).toEqual([
      { id: 'stage-1-1', cells: { place: '#1', gc: '5,000 GC', pack: 'Basic pack', seriesPoints: '100' } },
      { id: 'stage-2-3', cells: { place: '#2–3', gc: '2,500 GC', pack: 'Basic pack', seriesPoints: '80' } },
      { id: 'stage-4-10', cells: { place: '#4–10', gc: '1,000 GC', pack: '—', seriesPoints: '60' } },
      { id: 'stage-entered', cells: { place: 'Entered', gc: '—', pack: '—', seriesPoints: '20' } },
    ])
  })

  it('builds ladder prize disclosure rows with participant floor copy', () => {
    expect(getStyleSeriesLadderPrizeRows()).toEqual([
      { id: 'ladder-1-1', cells: { finish: '#1', gc: '50,000 GC', pack: 'Diamond pack', freeSc: '25 SC' } },
      { id: 'ladder-2-3', cells: { finish: '#2–3', gc: '25,000 GC', pack: 'Gold pack', freeSc: '10 SC' } },
      { id: 'ladder-4-10', cells: { finish: '#4–10', gc: '10,000 GC', pack: 'Gold pack', freeSc: '—' } },
      { id: 'ladder-11-25', cells: { finish: '#11–25', gc: '5,000 GC', pack: 'Basic pack', freeSc: '—' } },
      { id: 'ladder-participant', cells: { finish: 'Played ≥1 day', gc: '2,500 GC', pack: '—', freeSc: '—' } },
    ])
  })
})
