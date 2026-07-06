import type { ComponentProps, ReactNode } from 'react'
import { ButtonGroup, Table, type ColumnConfig } from '@/backoffice/components/ui'

type ProviderTableRow = Record<string, ReactNode>
type ProviderToolbarActions = ComponentProps<typeof ButtonGroup>['buttons']

interface ProviderTablePageProps {
  title: string
  description: string
  columns: ColumnConfig[]
  data: ProviderTableRow[]
  toolbar?: ReactNode
  actions?: ProviderToolbarActions
  notice?: ReactNode
  pageSize?: number
}

const noopRefresh = () => {}

/**
 * Renders the repeated payment-provider subview chrome around a table.
 *
 * @param props - Heading, optional notice, toolbar controls, actions, and table data for a provider subview.
 * @returns A payment-provider table page section.
 */
export function ProviderTablePage({
  title,
  description,
  columns,
  data,
  toolbar,
  actions,
  notice,
  pageSize = 10,
}: ProviderTablePageProps) {
  const hasToolbar = toolbar !== undefined || actions !== undefined

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-col gap-1'>
        <h2 className='text-xl font-semibold text-bo-text-primary'>{title}</h2>
        <p className='text-sm text-bo-text-secondary'>{description}</p>
      </div>

      {notice}

      {hasToolbar && (
        <div
          className={
            toolbar === undefined
              ? 'flex justify-end p-4 bg-white rounded-lg border border-bo-border-default shadow-sm'
              : 'flex flex-wrap items-end gap-4 p-4 bg-white rounded-lg border border-bo-border-default shadow-sm'
          }
        >
          {toolbar}
          {actions !== undefined &&
            (toolbar === undefined ? (
              <ButtonGroup buttons={actions} />
            ) : (
              <div className='ml-auto'>
                <ButtonGroup buttons={actions} />
              </div>
            ))}
        </div>
      )}

      <Table columns={columns} data={data} pageSize={pageSize} onRefresh={noopRefresh} />
    </div>
  )
}
