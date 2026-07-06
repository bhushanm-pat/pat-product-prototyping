import { Search, X } from 'lucide-react'
import { Button, Input } from '@/backoffice/components/ui'
import { cn } from '@/backoffice/theme'

interface BOSidebarSearchProps {
  ariaLabel: string
  clearAriaLabel: string
  clearTestId: string
  inputTestId: string
  onQueryChange: (query: string) => void
  query: string
  testId: string
}

/**
 * Renders a compact Backoffice sidebar navigation search control.
 *
 * @returns JSX for the sidebar search input and clear button.
 */
export function BOSidebarSearch({
  ariaLabel,
  clearAriaLabel,
  clearTestId,
  inputTestId,
  onQueryChange,
  query,
  testId,
}: BOSidebarSearchProps) {
  return (
    <div className='pb-3' data-testid={testId}>
      <div className='relative'>
        <Search aria-hidden className='absolute left-2.5 top-1/2 -translate-y-1/2 text-white/35' size={14} />
        <Input
          aria-label={ariaLabel}
          className='gap-0'
          inputClassName={cn(
            'h-8 w-full rounded-md border border-white/10 bg-white/5 px-8 text-xs text-white outline-none transition-colors placeholder:text-white/35',
            'hover:border-white/20 focus:border-bo-nav-accent focus:bg-white/10 focus:ring-1 focus:ring-bo-nav-accent/40',
          )}
          data-testid={inputTestId}
          onChange={(event) => {
            onQueryChange(event.target.value)
          }}
          placeholder='Search views'
          type='search'
          value={query}
        />
        {query.trim().length > 0 ? (
          <Button
            aria-label={clearAriaLabel}
            className='absolute right-1.5 top-1/2 h-5 w-5 -translate-y-1/2 rounded p-0 text-white/45 hover:bg-white/10 hover:text-white'
            data-testid={clearTestId}
            onClick={() => {
              onQueryChange('')
            }}
            size='icon'
            type='button'
            variant='ghost'
          >
            <X aria-hidden size={13} />
          </Button>
        ) : null}
      </div>
    </div>
  )
}
