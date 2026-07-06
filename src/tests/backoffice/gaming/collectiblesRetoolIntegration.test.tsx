import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { RetoolCollectiblesPage } from '@/backoffice/retool/integration/RetoolFeatureHosts'

describe('Retool collectibles integration', () => {
  it('renders card collections through the Retool list and editor pattern', async () => {
    render(<RetoolCollectiblesPage view='CollectiblesCollectionsView' />)

    expect(screen.getByTestId('card-collections-list')).toBeInTheDocument()
    expect(await screen.findByRole('row', { name: /Cute Animals/ })).toHaveTextContent('Collectibles')

    fireEvent.click(screen.getByTestId('card-collections-list-add'))

    expect(await screen.findByTestId('card-collection-editor')).toBeInTheDocument()
    expect(screen.getByTestId('card-collection-name')).toHaveValue('')
    expect(screen.getByTestId('card-collection-add-set')).toBeEnabled()
  })

  it('opens a configured card collection from row edit', async () => {
    render(<RetoolCollectiblesPage view='CollectiblesCollectionsView' />)

    const row = await screen.findByRole('row', { name: /Cute Animals/ })
    fireEvent.click(row)
    fireEvent.click(within(row).getByRole('button', { name: 'Edit' }))

    const editor = await screen.findByTestId('card-collection-editor')
    expect(within(editor).getByRole('heading', { level: 1 })).toHaveAccessibleName('Edit card collection Cute Animals')
    expect(within(editor).getByTestId('card-collection-code')).toHaveValue('cute-animals-s3')
    expect(within(editor).getByTestId('card-collection-set-0-name')).toHaveValue('Cute Pets')
  })

  it('renders card packs through the Retool list and editor pattern', async () => {
    render(<RetoolCollectiblesPage view='CollectiblesPacksView' />)

    expect(screen.getByTestId('card-packs-list')).toBeInTheDocument()
    expect(await screen.findByRole('row', { name: /Gold Pack/ })).toHaveTextContent('cute-animals-s3')

    fireEvent.click(screen.getByTestId('card-packs-list-add'))

    expect(await screen.findByTestId('card-pack-editor')).toBeInTheDocument()
    expect(screen.getByTestId('card-pack-name')).toHaveValue('')
    expect(screen.getByTestId('card-pack-card-count')).toHaveValue(1)
  })

  it('opens a configured card pack from row edit', async () => {
    render(<RetoolCollectiblesPage view='CollectiblesPacksView' />)

    const row = await screen.findByRole('row', { name: /Royal Purple Pack/ })
    fireEvent.click(row)
    fireEvent.click(within(row).getByRole('button', { name: 'Edit' }))

    const editor = await screen.findByTestId('card-pack-editor')
    expect(within(editor).getByRole('heading', { level: 1 })).toHaveAccessibleName('Edit card pack Royal Purple Pack')
    expect(within(editor).getByTestId('card-pack-code')).toHaveValue('royal_purple')
    expect(within(editor).getByTestId('card-pack-probability-star5')).toHaveValue(0.15)
  })
})
