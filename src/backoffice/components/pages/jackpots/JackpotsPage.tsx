import React, { useState } from 'react'
import { Table, ModelBadge, Button, FilterSelect, SearchForm, ButtonGroup } from '@/backoffice/components/ui'
import type { FeatureView } from '@/backoffice/stores/boNavigationStore'
import { jackpotPreferences, jackpotTiers } from '@/backoffice/data'
import { JackpotPreferenceEditor } from './JackpotPreferenceEditor'
import {
  DEFAULT_JACKPOT_PREFERENCE_FILTERS,
  filterJackpotPreferences,
  getJackpotPreferenceRows,
} from './jackpotsViewModel'

interface JackpotsPageProps {
  view: FeatureView
}

/**
 * Renders the Jackpots Page mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const JackpotsPage: React.FC<JackpotsPageProps> = ({ view }) => {
  return <>{view === 'JackpotPreferencesView' && <PreferencesView />}</>
}

const PreferencesView: React.FC = () => {
  const [viewMode, setViewMode] = useState<'list' | 'form'>('list')
  const [selectedPreferenceId, setSelectedPreferenceId] = useState<number | null>(null)
  const [filters, setFilters] = useState(DEFAULT_JACKPOT_PREFERENCE_FILTERS)

  const handleAdd = () => {
    setSelectedPreferenceId(null)
    setViewMode('form')
  }

  const handleEdit = (id: number) => {
    setSelectedPreferenceId(id)
    setViewMode('form')
  }

  const handleBack = () => {
    setViewMode('list')
    setSelectedPreferenceId(null)
  }

  const handleClear = () => {
    setFilters(DEFAULT_JACKPOT_PREFERENCE_FILTERS)
  }

  if (viewMode === 'form') {
    return <JackpotPreferenceEditor preferenceId={selectedPreferenceId} onBack={handleBack} />
  }

  const currencyOptions = [
    { value: 'SC', label: 'SC' },
    { value: 'GC', label: 'GC' },
  ]

  const enabledOptions = [
    { value: 'true', label: 'Yes' },
    { value: 'false', label: 'No' },
  ]

  const columns = [
    { key: 'id', label: '🚩 ID', sortable: true, alignment: 'right' as const },
    { key: 'title', label: '📝 Title', sortable: true },
    { key: 'currency', label: '💰 Currency', sortable: true },
    { key: 'chance', label: '🎲 Chance', sortable: true, alignment: 'right' as const },
    { key: 'minContribution', label: '⬇️ Min', sortable: true, alignment: 'right' as const },
    { key: 'maxContribution', label: '⬆️ Max', sortable: true, alignment: 'right' as const },
    { key: 'optional', label: '🔘 Opt-in', sortable: true, alignment: 'center' as const },
    { key: 'tierCount', label: '📊 Tiers', sortable: true, alignment: 'right' as const },
    { key: 'enabled', label: '✓ Status', sortable: true, alignment: 'center' as const },
    { key: 'actions', label: '', sortable: false, alignment: 'center' as const },
  ]

  const filteredData = filterJackpotPreferences(jackpotPreferences, filters)

  const data = getJackpotPreferenceRows(filteredData, jackpotTiers).map((preference) => ({
    id: preference.id,
    title: preference.title,
    currency: preference.currency,
    chance: preference.chance,
    minContribution: preference.minContribution,
    maxContribution: preference.maxContribution,
    optional: preference.optional,
    tierCount: preference.tierCount,
    enabled: <ModelBadge key={`enabled-${preference.id}`} badge={preference.enabled} />,
    actions: (
      <Button
        data-testid='bo-jackpots-edit'
        key={`edit-${preference.id}`}
        variant='secondary'
        size='sm'
        onClick={(e) => {
          e.stopPropagation()
          handleEdit(preference.editId)
        }}
        title='Edit'
      >
        ✏️
      </Button>
    ),
  }))

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-wrap items-end gap-4 p-4 bg-white rounded-lg border border-bo-border-default shadow-sm'>
        <FilterSelect
          label='Currency'
          value={filters.currency}
          onChange={(v) => {
            setFilters({ ...filters, currency: v })
          }}
          options={currencyOptions}
          className='w-32'
        />
        <FilterSelect
          label='Enabled'
          value={filters.enabled}
          onChange={(v) => {
            setFilters({ ...filters, enabled: v })
          }}
          options={enabledOptions}
          className='w-32'
        />
        <SearchForm
          value={filters.search}
          onChange={(v) => {
            setFilters({ ...filters, search: v })
          }}
          placeholder='Enter keyword'
          label='Search'
          className='w-64'
        />

        <div className='ml-auto flex items-center gap-2'>
          <ButtonGroup
            alignment='left'
            buttons={[
              { text: 'Clear', icon: 'refresh', variant: 'warning', onClick: handleClear },
              { text: 'Search', icon: 'search', variant: 'primary' },
            ]}
          />
          <Button data-testid='jackpots-page-add' variant='success' onClick={handleAdd}>
            + Add
          </Button>
        </div>
      </div>

      <Table columns={columns} data={data} pageSize={10} onRefresh={() => {}} />
    </div>
  )
}
