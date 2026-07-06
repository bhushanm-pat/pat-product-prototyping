/**
 * Chain Offer Themes List View
 *
 * Table of chain offer figma themes with edit/add actions.
 */

import React from 'react'
import { Pencil } from 'lucide-react'
import { Table, Button, Badge } from '@/backoffice/components/ui'
import { chainOfferFigmaThemes } from '@/backoffice/data'
import type { ChainOfferFigmaTheme } from '@/backoffice/data/offers/chainOfferThemeTypes'
import { getChainOfferThemeRows } from './chainOfferThemesViewModel'

interface ChainOfferThemesListViewProps {
  onEditTheme: (theme: ChainOfferFigmaTheme) => void
  onAddTheme: () => void
}

/**
 * Renders the Chain Offer Themes List View mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const ChainOfferThemesListView: React.FC<ChainOfferThemesListViewProps> = ({ onEditTheme, onAddTheme }) => {
  const columns = [
    { key: 'id', label: 'ID', sortable: true, alignment: 'right' as const },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'offers', label: 'Offers', sortable: true, alignment: 'center' as const },
    { key: 'created', label: 'Created', sortable: true },
    { key: 'modified', label: 'Modified', sortable: true },
    { key: 'actions', label: '', sortable: false, alignment: 'center' as const },
  ]

  const data = getChainOfferThemeRows(chainOfferFigmaThemes).map((theme) => ({
    id: theme.id,
    name: <span className='font-medium'>{theme.name}</span>,
    offers: (
      <Badge variant='secondary' className='font-normal'>
        {theme.offerCount}
      </Badge>
    ),
    created: theme.created,
    modified: theme.modified,
    actions: (
      <Button
        data-testid='chain-offer-themes-list-edit'
        variant='ghost'
        size='icon'
        onClick={() => {
          const selectedTheme = chainOfferFigmaThemes.find((candidate) => candidate.id === theme.editId)
          if (selectedTheme) onEditTheme(selectedTheme)
        }}
        className='p-1 rounded text-bo-text-muted hover:text-bo-text-primary hover:bg-bo-gray-100 transition-colors cursor-pointer'
        title='Edit'
      >
        <Pencil size={14} />
      </Button>
    ),
  }))

  return (
    <div data-testid='theme-manager-list-view' className='flex flex-col gap-4'>
      <div data-testid='theme-manager-toolbar' className='flex items-center justify-between'>
        <h2 className='text-lg font-semibold text-bo-text-primary'>Themes</h2>
        <Button data-testid='chain-offer-themes-list-add' variant='primary' onClick={onAddTheme}>
          Create Theme
        </Button>
      </div>

      <Table columns={columns} data={data} pageSize={10} />
    </div>
  )
}
