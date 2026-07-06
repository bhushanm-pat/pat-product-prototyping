import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { AccountCreatorPage } from '../AccountCreatorPage'

vi.mock('@/backoffice/data/offers/dealHistoryMockData', () => ({
  MOCK_DEAL_HISTORY: [
    {
      id: 'deal-future',
      startDate: '2099-01-01',
      endDate: null,
      revSharePercent: 20,
      fixedFee: 500,
    },
  ],
}))

describe('AccountCreatorPage', () => {
  it('marks future deal periods as Scheduled', () => {
    render(<AccountCreatorPage />)

    // eslint-disable-next-line testing-library/no-node-access -- table row traversal requires closest()
    const futureRow = screen.getByText('Jan 1, 2099 – Present').closest('tr')!
    expect(within(futureRow).getByText('Scheduled')).toBeInTheDocument()
  })

  it('renders creator form with handle and display name fields', () => {
    render(<AccountCreatorPage />)

    expect(screen.getByText('Handle (Nickname) *')).toBeInTheDocument()
    expect(screen.getByText('Display Name *')).toBeInTheDocument()
  })

  it('renders priority level dropdown with selected creator level', () => {
    render(<AccountCreatorPage />)

    expect(screen.getByText('Priority Level')).toBeInTheDocument()
    // Select component shows the selected value (priority 3 = Gold); other options render on dropdown open
    expect(screen.getByText('Gold')).toBeInTheDocument()
  })

  it('shows "Update" button for existing creator', () => {
    render(<AccountCreatorPage />)

    expect(screen.getByRole('button', { name: 'Update' })).toBeInTheDocument()
  })

  it('opens stream actions modal when Streams button is clicked', () => {
    render(<AccountCreatorPage />)

    fireEvent.click(screen.getByRole('button', { name: 'Streams ...' }))
    // StreamActionsModal should now be visible
    expect(screen.getByText(/Stream Actions/i)).toBeInTheDocument()
  })

  it('renders status checkboxes', () => {
    render(<AccountCreatorPage />)

    expect(screen.getByLabelText('Visible')).toBeInTheDocument()
    expect(screen.getByLabelText('Active')).toBeInTheDocument()
    expect(screen.getByLabelText('Chat enabled')).toBeInTheDocument()
  })
})
