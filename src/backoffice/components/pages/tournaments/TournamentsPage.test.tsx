import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TournamentsPage } from './TournamentsPage'

describe('TournamentsPage', () => {
  it('renders tournament template setup rows with prize and eligibility context', () => {
    render(<TournamentsPage view='TournamentTemplatesView' />)

    expect(screen.getByRole('heading', { name: 'Tournament Templates' })).toBeInTheDocument()
    expect(screen.getByText('24-Hour Power Play')).toBeInTheDocument()
    expect(screen.getByText('24-hour-power-play')).toBeInTheDocument()
    expect(screen.getAllByText('fruit-frenzy')).toHaveLength(3)
    expect(screen.getAllByText('Running')).toHaveLength(4)
  })

  it('renders tournament instance operational state', () => {
    render(<TournamentsPage view='TournamentInstancesView' />)

    expect(screen.getByRole('heading', { name: 'Tournament Instances' })).toBeInTheDocument()
    expect(screen.getByText('Joined player active')).toBeInTheDocument()
    expect(screen.getByText('Dynamic 22h run')).toBeInTheDocument()
  })

  it('filters tournaments by search text', () => {
    render(<TournamentsPage view='TournamentTemplatesView' />)

    const search = screen.getByPlaceholderText('Search title, code, or game')
    fireEvent.change(search, { target: { value: 'mega' } })

    expect(screen.getByText('Mega Spin Madness')).toBeInTheDocument()
    expect(screen.queryByText('24-Hour Power Play')).not.toBeInTheDocument()
  })

  it('filters tournaments by status through the status combobox', () => {
    render(<TournamentsPage view='TournamentTemplatesView' />)

    const statusSelect = screen.getAllByTestId('bo-filter-select')[0]
    fireEvent.click(statusSelect)
    fireEvent.click(screen.getByText('Upcoming'))

    expect(screen.getByText('No rows found')).toBeInTheDocument()
  })
})
