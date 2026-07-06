import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { InstantOffersPage } from '@/backoffice/components/pages/instant-offers/InstantOffersPage'

describe('InstantOffersPage', () => {
  it('renders campaigns and opens the editor from a row action', () => {
    render(<InstantOffersPage />)

    expect(screen.getByText('Flash MVP Test')).toBeInTheDocument()
    expect(screen.getByText('Spring Campaign')).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: /campaign code/i })).toBeInTheDocument()

    fireEvent.click(screen.getAllByRole('button', { name: 'Edit' })[0]!)

    expect(screen.getByRole('heading', { name: 'Edit Campaign' })).toBeInTheDocument()
    expect(screen.getByLabelText('Name')).toHaveValue('Flash MVP Test')
    expect(screen.getByRole('button', { name: 'Test Trigger' })).toBeInTheDocument()
  })

  it('returns from the editor to the campaign list', () => {
    render(<InstantOffersPage />)

    fireEvent.click(screen.getAllByRole('button', { name: 'Edit' })[0]!)
    fireEvent.click(screen.getByRole('button', { name: '← Back' }))

    expect(screen.getByRole('button', { name: 'Add Campaign' })).toBeInTheDocument()
    expect(screen.getByText('Flash MVP Test')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Edit Campaign' })).not.toBeInTheDocument()
  })

  it('opens the create editor from the add campaign action', () => {
    render(<InstantOffersPage />)

    fireEvent.click(screen.getByRole('button', { name: 'Add Campaign' }))

    expect(screen.getByRole('heading', { name: 'Create Campaign' })).toBeInTheDocument()
    expect(screen.getByLabelText('Name')).toHaveValue('')
    expect(screen.getByText('Name is required')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Test Trigger' })).not.toBeInTheDocument()
  })

  it('renders a tier card after adding a tier in the create editor', () => {
    render(<InstantOffersPage />)

    fireEvent.click(screen.getByRole('button', { name: 'Add Campaign' }))

    expect(screen.getByText('No tiers yet. Click "+ Add Tier" to add one.')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: '+ Add Tier' }))

    expect(screen.getByText(/Tier 1/)).toBeInTheDocument()
    expect(screen.getByLabelText('Lower Bound ($)')).toHaveValue('0')
    expect(screen.getByLabelText('Upper Bound ($)')).toHaveValue('10')
  })
})
