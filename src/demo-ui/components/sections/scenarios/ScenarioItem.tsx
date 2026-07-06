import React, { memo, useCallback, useEffect, useRef, useState } from 'react'

import { createScenarioDisplayDescription } from '@/demo-ui/lib/scenarioNames'
import type { Scenario } from '@/demo-ui/types/scenario'
import { Button } from '@/demo-ui/components/ui/Button'
import { Icon } from '@/demo-ui/components/ui/Icon'
import { IconButton } from '@/demo-ui/components/ui/IconButton'
import { InlineEdit } from '@/demo-ui/components/ui/forms/InlineEdit'

interface ScenarioItemProps {
  isActive: boolean
  onDelete: () => void
  onDuplicate: () => void
  onLoad: () => void
  onRename: (newName: string) => void
  position: number
  scenario: Scenario
  setSize: number
}

const scenarioRowActionClass = 'p-1 opacity-80 transition-opacity hover:opacity-100 focus-visible:opacity-100'
const scenarioContextClass = 'mt-0.5 block truncate text-[10px] leading-tight text-text-tertiary'

/**
 * Single saved setup row with load, rename, duplicate, and delete actions.
 */
export const ScenarioItem: React.FC<ScenarioItemProps> = memo(
  ({ scenario, isActive, position, setSize, onLoad, onDuplicate, onDelete, onRename }) => {
    const [isEditing, setIsEditing] = useState(false)
    const itemRef = useRef<HTMLLIElement | null>(null)
    const setupDescription = createScenarioDisplayDescription({ isActive, scenario })

    useEffect(() => {
      if (!isActive || itemRef.current === null || typeof itemRef.current.scrollIntoView !== 'function') return

      const item = itemRef.current
      requestAnimationFrame(() => {
        item.scrollIntoView({ block: 'nearest' })
      })
    }, [isActive, scenario.id])

    const handleRename = useCallback(
      (newName: string) => {
        onRename(newName)
        setIsEditing(false)
      },
      [onRename],
    )

    const handleStartEdit = useCallback((e: React.MouseEvent) => {
      e.stopPropagation()
      setIsEditing(true)
    }, [])

    return (
      <li
        aria-posinset={position}
        aria-setsize={setSize}
        ref={itemRef}
        className={`
          group rounded-md px-2 py-1.5 transition-colors
          ${isActive ? 'bg-accent/10 ring-1 ring-accent/30' : 'hover:bg-[var(--bg-hover)]'}
        `}
        data-testid={`scenario-item-${scenario.id}`}
      >
        <div className='flex items-start gap-2'>
          <div
            className={`
              mt-2 w-1.5 h-1.5 rounded-full shrink-0 transition-colors
              ${isActive ? 'bg-accent' : 'bg-transparent'}
            `}
          />

          <div className='min-w-0 flex-1'>
            {isEditing ? (
              <InlineEdit
                value={scenario.name}
                onSave={handleRename}
                onCancel={() => {
                  setIsEditing(false)
                }}
                isEditing={isEditing}
                onEditingChange={setIsEditing}
                hideEditButton
                inputAriaLabel={`Setup name for ${scenario.name}`}
                textClassName='text-xs text-text-primary truncate'
                className='w-full'
              />
            ) : (
              <Button
                aria-current={isActive ? 'true' : undefined}
                aria-label={`${isActive ? 'Reload active' : 'Load'} setup ${scenario.name}, ${setupDescription}`}
                className='h-auto min-h-0 w-full min-w-0 justify-start px-1 py-0.5 text-left text-xs font-normal text-text-primary hover:text-accent [&>div]:min-w-0 [&>div]:justify-start'
                data-testid={`scenario-primary-load-${scenario.id}`}
                onClick={(e) => {
                  e.stopPropagation()
                  onLoad()
                }}
                size='sm'
                variant='ghost'
              >
                <span className='min-w-0 flex-1'>
                  <span className='block truncate'>{scenario.name}</span>
                  <span className={scenarioContextClass}>{setupDescription}</span>
                </span>
              </Button>
            )}
          </div>
        </div>

        {!isEditing && (
          <div
            className='mt-1 flex items-center justify-end gap-1 border-t border-[var(--border-subtle)] pt-1'
            data-testid={`scenario-row-actions-${scenario.id}`}
          >
            <IconButton
              ariaLabel={`Rename setup ${scenario.name}`}
              onClick={handleStartEdit}
              className={scenarioRowActionClass}
              data-testid={`scenario-rename-${scenario.id}`}
            >
              <Icon name='pencil' size={12} />
            </IconButton>

            <IconButton
              ariaLabel={`Duplicate setup ${scenario.name}`}
              onClick={(e) => {
                e.stopPropagation()
                onDuplicate()
              }}
              className={scenarioRowActionClass}
              data-testid={`scenario-duplicate-${scenario.id}`}
            >
              <Icon name='copy' size={12} />
            </IconButton>

            <IconButton
              ariaLabel={`Delete setup ${scenario.name}`}
              onClick={(e) => {
                e.stopPropagation()
                onDelete()
              }}
              className={`${scenarioRowActionClass} hover:text-[var(--text-danger)]`}
              data-testid={`scenario-delete-${scenario.id}`}
            >
              <Icon name='cross' size={12} />
            </IconButton>

            <Button
              aria-label={`${isActive ? 'Reload active' : 'Load'} setup ${scenario.name}`}
              variant={isActive ? 'primary' : 'secondary'}
              size='sm'
              onClick={(e) => {
                e.stopPropagation()
                onLoad()
              }}
              className='px-2 py-0.5 text-[10px]'
              data-testid={`scenario-load-${scenario.id}`}
            >
              {isActive ? 'Active' : 'Load'}
            </Button>
          </div>
        )}
      </li>
    )
  },
)

ScenarioItem.displayName = 'ScenarioItem'
