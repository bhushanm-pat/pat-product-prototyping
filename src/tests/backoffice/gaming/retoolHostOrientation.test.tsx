import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { RetoolChainOffersPage } from '@/backoffice/retool/integration/RetoolFeatureHosts'

describe('Retool host orientation', () => {
  it('labels BO list mode and row count', () => {
    render(<RetoolChainOffersPage view='ChainOffersTemplatesView' />)

    expect(screen.getByTestId('retool-host-mode')).toHaveTextContent('List')
    expect(screen.getByTestId('retool-host-row-count')).toHaveTextContent('4 rows')
    expect(screen.queryByTestId('retool-host-selection')).not.toBeInTheDocument()
  })

  it('labels BO editor mode after opening a new template', async () => {
    render(<RetoolChainOffersPage view='ChainOffersTemplatesView' />)

    fireEvent.click(screen.getByTestId('chain-offer-templates-list-add'))

    expect(await screen.findByTestId('chain-offer-template-editor')).toBeInTheDocument()
    expect(screen.getByTestId('retool-host-mode')).toHaveTextContent('Editor')
    expect(screen.getByTestId('retool-host-selection')).toHaveTextContent('New draft')
  })
})
