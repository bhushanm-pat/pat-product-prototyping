import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { PlayersView } from '@/backoffice/components/pages/lotteries/PlayersView'

function searchForAccount(accountId: string) {
  fireEvent.change(screen.getByLabelText('Account ID'), { target: { value: accountId } })
  fireEvent.click(screen.getByRole('button', { name: /search/i }))
}

function openParticipant(accountId: string) {
  searchForAccount(accountId)
  fireEvent.click(screen.getByTestId('players-view-view-participant'))
}

describe('PlayersView', () => {
  it('shows validation when searching with empty filters', () => {
    render(<PlayersView />)

    fireEvent.click(screen.getByRole('button', { name: /search/i }))

    expect(screen.getByText('Please enter at least one search criterion')).toBeInTheDocument()
  })

  it('opens participant lottery assignments from a real account search', () => {
    render(<PlayersView />)

    openParticipant('ACC-10001')

    expect(screen.getByRole('heading', { name: 'Participant: ACC-10001' })).toBeInTheDocument()
    expect(screen.getByText('Daily Jackpot')).toBeInTheDocument()
    expect(screen.getByText('Weekly Mega Draw')).toBeInTheDocument()
  })

  it('opens participant draws and returns through lotteries to search results', () => {
    render(<PlayersView />)

    openParticipant('ACC-10001')
    fireEvent.click(within(screen.getByRole('row', { name: /daily jackpot/i })).getByTestId('players-view-view-draws'))

    expect(screen.getByRole('heading', { name: 'Participant: ACC-10001 - Daily Jackpot' })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: /draw #/i })).toBeInTheDocument()
    expect(screen.getByText('5,000 SC + 50 Free Spins')).toBeInTheDocument()

    fireEvent.click(screen.getByTestId('participant-draws-view-back'))

    expect(screen.getByRole('heading', { name: 'Participant: ACC-10001' })).toBeInTheDocument()
    expect(screen.getByText('Daily Jackpot')).toBeInTheDocument()

    fireEvent.click(screen.getByTestId('players-view-back'))

    expect(screen.getByLabelText('Account ID')).toHaveValue('ACC-10001')
    expect(screen.getByText('ACC-10001')).toBeInTheDocument()
    expect(screen.getByTestId('players-view-view-participant')).toBeInTheDocument()
  })
})
