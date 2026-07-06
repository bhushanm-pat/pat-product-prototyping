import React, { useState, useCallback, useMemo } from 'react'
import { Button, Input, Checkbox } from '@/backoffice/components/ui'
import { Modal } from '@/backoffice/retool/shared/ui'
export interface SelectOption {
  code: string
  name: string
}

interface MultiSelectModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (selected: string[]) => void
  title: string
  options: SelectOption[]
  selected: string[]
  searchPlaceholder?: string
}

/**
 * Renders the Multi Select Modal mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const MultiSelectModal: React.FC<MultiSelectModalProps> = ({
  isOpen,
  onClose,
  onSave,
  title,
  options,
  selected,
  searchPlaceholder = 'Search...',
}) => {
  const [searchQuery, setSearchQuery] = useState('')
  const [localSelected, setLocalSelected] = useState<Set<string>>(() => new Set(selected))

  // Reset local state when modal opens
  React.useEffect(() => {
    if (isOpen) {
      setLocalSelected(new Set(selected))
      setSearchQuery('')
    }
  }, [isOpen, selected])

  const filteredOptions = useMemo(() => {
    if (!searchQuery.trim()) return options
    const query = searchQuery.toLowerCase()
    return options.filter((opt) => opt.name.toLowerCase().includes(query) || opt.code.toLowerCase().includes(query))
  }, [options, searchQuery])

  const toggleOption = useCallback((code: string) => {
    setLocalSelected((prev) => {
      const next = new Set(prev)
      if (next.has(code)) {
        next.delete(code)
      } else {
        next.add(code)
      }
      return next
    })
  }, [])

  const handleSelectAll = useCallback(() => {
    setLocalSelected(new Set(filteredOptions.map((opt) => opt.code)))
  }, [filteredOptions])

  const handleClearAll = useCallback(() => {
    setLocalSelected(new Set())
  }, [])

  const handleSave = useCallback(() => {
    onSave(Array.from(localSelected))
    onClose()
  }, [localSelected, onSave, onClose])

  const handleCancel = useCallback(() => {
    setLocalSelected(new Set(selected))
    onClose()
  }, [selected, onClose])

  return (
    <Modal
      open={isOpen}
      onDismiss={handleCancel}
      title={title}
      size='md'
      data-testid='multi-select-modal'
      actions={
        <>
          <Button data-testid='multi-select-modal-cancel' variant='secondary' onClick={handleCancel}>
            Cancel
          </Button>
          <Button data-testid='multi-select-modal-save' variant='primary' onClick={handleSave}>
            Apply Selection
          </Button>
        </>
      }
    >
      <div className='flex flex-col gap-4'>
        {/* Selected Items Summary */}
        <div className='flex items-center justify-between text-sm'>
          <span className='text-bo-text-secondary'>
            {localSelected.size} of {options.length} selected
          </span>
          <div className='flex gap-2'>
            <Button
              data-testid='multi-select-modal-select-all'
              variant='link'
              onClick={handleSelectAll}
              className='text-bo-primary hover:underline text-sm'
            >
              Select All
            </Button>
            <span className='text-bo-text-muted'>|</span>
            <Button
              data-testid='multi-select-modal-clear-all'
              variant='link'
              onClick={handleClearAll}
              className='text-bo-primary hover:underline text-sm'
            >
              Clear All
            </Button>
          </div>
        </div>

        {/* Selected Items Chips */}
        {localSelected.size > 0 && (
          <div className='flex flex-wrap gap-1.5 p-3 bg-bo-surface-secondary rounded-lg max-h-24 overflow-y-auto'>
            {Array.from(localSelected).map((code) => {
              const opt = options.find((o) => o.code === code)
              return (
                <span
                  key={code}
                  className='inline-flex items-center gap-1 px-2 py-0.5 bg-bo-primary/10 text-bo-primary rounded text-xs font-medium'
                >
                  {opt?.name ?? code}
                  <Button
                    data-testid='multi-select-modal-toggle-option'
                    variant='ghost'
                    size='icon'
                    onClick={() => {
                      toggleOption(code)
                    }}
                    className='hover:text-bo-primary/70 h-auto w-auto p-0'
                  >
                    x
                  </Button>
                </span>
              )
            })}
          </div>
        )}

        {/* Search Input */}
        <Input
          placeholder={searchPlaceholder}
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value)
          }}
        />

        {/* Options List */}
        <div className='border border-bo-border rounded-lg max-h-64 overflow-y-auto'>
          {filteredOptions.length === 0 ? (
            <div className='p-4 text-center text-bo-text-muted text-sm'>No options match your search</div>
          ) : (
            <div className='divide-y divide-bo-border'>
              {filteredOptions.map((option) => {
                const isChecked = localSelected.has(option.code)
                return (
                  <Checkbox
                    key={option.code}
                    checked={isChecked}
                    onChange={() => {
                      toggleOption(option.code)
                    }}
                    className={`flex items-center gap-3 px-4 py-2.5 cursor-pointer transition-colors ${
                      isChecked ? 'bg-bo-primary/5' : 'hover:bg-bo-gray-50'
                    }`}
                  >
                    <div className='flex-1 min-w-0'>
                      <div className='text-sm font-medium text-bo-text-primary truncate'>{option.name}</div>
                      <div className='text-xs text-bo-text-muted truncate'>{option.code}</div>
                    </div>
                  </Checkbox>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}
