import { Icon } from '@/demo-ui/components/ui/Icon'
import { EmptyState } from '@/demo-ui/components/ui/feedback/EmptyState'
import { Input } from '@/demo-ui/components/ui/forms/Input'

interface ScenarioSearchControlsProps {
  onQueryChange: (value: string) => void
  query: string
  totalCount: number
  visibleCount: number
}

/** Renders saved-setup search and result-count controls for the Scenarios section. */
export function ScenarioSearchControls({
  onQueryChange,
  query,
  totalCount,
  visibleCount,
}: ScenarioSearchControlsProps) {
  return (
    <>
      <div className='flex items-center justify-between gap-2 px-2'>
        <div className='text-[10px] font-medium text-text-tertiary uppercase tracking-wider'>Saved</div>
        <div className='text-[10px] font-medium text-text-tertiary' data-testid='scenario-list-count'>
          {formatScenarioSearchCount(visibleCount, totalCount)}
        </div>
      </div>

      <Input
        aria-label='Search saved setups'
        clearable
        className='py-1.5 text-xs'
        containerClassName='px-1'
        data-testid='scenario-search-input'
        leftIcon={<Icon name='search' size={12} />}
        onChange={(event) => {
          onQueryChange(event.target.value)
        }}
        onClear={() => {
          onQueryChange('')
        }}
        placeholder='Search setups'
        value={query}
      />
    </>
  )
}

/** Renders the no-results state for saved-setup search. */
export function ScenarioSearchEmpty() {
  return (
    <EmptyState
      data-testid='scenario-search-empty'
      description='No saved setup matches this search.'
      icon={<Icon name='search' size={16} />}
      size='sm'
      title='No matching setups'
      variant='dashed'
    />
  )
}

function formatScenarioSearchCount(visibleCount: number, totalCount: number): string {
  const label = totalCount === 1 ? 'setup' : 'setups'
  if (visibleCount === totalCount) return `${String(totalCount)} ${label}`
  return `${String(visibleCount)} of ${String(totalCount)} ${label}`
}
