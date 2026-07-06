/**
 * Lottery Themes List View
 * Table display of lottery themes with search and create actions
 */

import React, { useMemo } from 'react'
import { Table, SearchForm, ButtonGroup, Button } from '@/backoffice/components/ui'
import { lotteryThemes } from '@/backoffice/data'
import type { LotteryTheme } from '@/backoffice/data/games/lotteryTypes'
import type { ThemesFilters } from './themeFormHelpers'
import { filterLotteryThemes, getLotteryThemeRows } from '../lotteryListViewModels'

interface ThemesListViewProps {
  filters: ThemesFilters
  setFilters: React.Dispatch<React.SetStateAction<ThemesFilters>>
  onEditTheme: (theme: LotteryTheme) => void
  onAddTheme: () => void
}

/**
 * Renders the Themes List View mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const ThemesListView: React.FC<ThemesListViewProps> = ({ filters, setFilters, onEditTheme, onAddTheme }) => {
  const handleClear = () => {
    setFilters({
      searchName: '',
    })
  }

  const columns = [
    { key: 'id', label: 'ID', sortable: true, alignment: 'right' as const },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'createdAt', label: 'Created Date', sortable: true },
    { key: 'modifiedAt', label: 'Modified Date', sortable: true },
    { key: 'actions', label: 'Actions', sortable: false, alignment: 'center' as const },
  ]

  const filteredData = useMemo(() => {
    return filterLotteryThemes(lotteryThemes, filters)
  }, [filters])

  const data = getLotteryThemeRows(filteredData).map((theme) => {
    return {
      id: theme.id,
      name: theme.name,
      createdAt: theme.createdAt,
      modifiedAt: theme.modifiedAt,
      actions: (
        <div className='flex items-center gap-2 justify-center'>
          <Button
            data-testid='themes-list-view-edit-theme'
            variant='secondary'
            size='sm'
            onClick={() => {
              const selectedTheme = filteredData.find((candidate) => candidate.id === theme.themeId)
              if (selectedTheme) onEditTheme(selectedTheme)
            }}
          >
            Edit
          </Button>
        </div>
      ),
    }
  })

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex items-center justify-between p-4 bg-white rounded-lg border border-bo-border-default shadow-sm'>
        <div className='flex items-center gap-4'>
          <SearchForm
            value={filters.searchName}
            onChange={(v) => {
              setFilters({ ...filters, searchName: v })
            }}
            placeholder='Search by name'
            label='Search'
            className='w-64'
          />
          <ButtonGroup
            alignment='left'
            buttons={[
              { text: 'Clear', icon: 'refresh', variant: 'secondary', onClick: handleClear },
              { text: 'Search', icon: 'search', variant: 'primary' },
            ]}
          />
        </div>
        <Button data-testid='themes-list-view-add-theme' variant='success' onClick={onAddTheme}>
          + Create New Theme
        </Button>
      </div>

      <Table columns={columns} data={data} pageSize={10} onRefresh={() => {}} />
    </div>
  )
}
