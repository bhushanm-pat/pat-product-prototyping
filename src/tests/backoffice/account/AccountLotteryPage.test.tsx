import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { AccountLotteryPage } from '@/backoffice/components/pages/account/AccountLotteryPage'
import { useBoAccountNavigationStore } from '@/backoffice/stores/boAccountNavigationStore'

const resetAccountNavigationStore = () => {
  useBoAccountNavigationStore.setState({
    accountId: '12847563',
  })
}

describe('AccountLotteryPage', () => {
  beforeEach(() => {
    useBoAccountNavigationStore.setState({ accountId: 'ACC-10001' })
  })

  afterEach(() => {
    resetAccountNavigationStore()
  })

  it('filters account lottery assignments by applied search and clears the filter', () => {
    render(<AccountLotteryPage />)

    expect(screen.getByText('Daily Jackpot')).toBeInTheDocument()
    expect(screen.getByText('Weekly Mega Draw')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Search by Lottery Name'), { target: { value: 'weekly' } })
    fireEvent.click(screen.getByRole('button', { name: 'Search' }))

    expect(screen.queryByText('Daily Jackpot')).not.toBeInTheDocument()
    expect(screen.getByText('Weekly Mega Draw')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Clear' }))

    expect(screen.getByText('Daily Jackpot')).toBeInTheDocument()
    expect(screen.getByText('Weekly Mega Draw')).toBeInTheDocument()
  })

  it('opens lottery draws and returns to the lottery list', () => {
    render(<AccountLotteryPage />)

    fireEvent.click(screen.getAllByRole('button', { name: 'View Draws' })[0]!)

    expect(screen.getByRole('button', { name: 'Lotteries' })).toBeInTheDocument()
    expect(screen.getByText('Daily Jackpot')).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: /draw #/i })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Lotteries' }))

    expect(screen.getByRole('columnheader', { name: /lottery id/i })).toBeInTheDocument()
    expect(screen.getByText('Weekly Mega Draw')).toBeInTheDocument()
  })
})
