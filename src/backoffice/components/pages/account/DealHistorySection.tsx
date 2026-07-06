import React, { useMemo, useState } from 'react'
import { Button, Input, ModelBadge } from '@/backoffice/components/ui'
import { cn } from '@/backoffice/theme'
import type { DealPeriod } from '@/shared/types/deal'
import { validateDealHistory, formatDealPeriodRange, generateDealPeriodId } from '@/shared/utils/dealValidation'
import { MOCK_DEAL_HISTORY } from '@/backoffice/data/offers/dealHistoryMockData'
import {
  editingToPeriod,
  getDealPeriodStatus,
  getDealPeriodStatusBadge,
  getErrorsForDealPeriod,
  getNewDealPeriodErrors,
  getSuggestedDealStartDate,
  NEW_DEAL_PERIOD_BADGE,
  periodToEditing,
  sortDealPeriods,
  type DealValidationError,
  type EditingDealPeriod,
} from '@/backoffice/components/pages/account/dealHistoryViewModel'

/**
 * Renders the Deal History Card mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const DealHistoryCard: React.FC = () => {
  const [periods, setPeriods] = useState<DealPeriod[]>(MOCK_DEAL_HISTORY)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingData, setEditingData] = useState<EditingDealPeriod | null>(null)
  const [isAdding, setIsAdding] = useState(false)
  const [newPeriod, setNewPeriod] = useState<EditingDealPeriod | null>(null)
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)

  const validation = validateDealHistory(periods)

  const today = useMemo(() => new Date().toISOString().split('T')[0] ?? '', [])

  const handleStartEdit = (period: DealPeriod) => {
    setEditingId(period.id)
    setEditingData(periodToEditing(period))
    setIsAdding(false)
    setNewPeriod(null)
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setEditingData(null)
  }

  const handleSaveEdit = () => {
    if (!editingData) return
    const updated = editingToPeriod(editingData)
    setPeriods((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
    setEditingId(null)
    setEditingData(null)
  }

  const handleStartAdd = () => {
    setNewPeriod({
      id: generateDealPeriodId(),
      startDate: getSuggestedDealStartDate(periods, today),
      endDate: '',
      revSharePercent: '',
      fixedFee: '',
    })
    setIsAdding(true)
    setEditingId(null)
    setEditingData(null)
  }

  const handleCancelAdd = () => {
    setIsAdding(false)
    setNewPeriod(null)
  }

  const handleSaveAdd = () => {
    if (!newPeriod) return
    const period = editingToPeriod(newPeriod)
    setPeriods((prev) => sortDealPeriods([...prev, period]))
    setIsAdding(false)
    setNewPeriod(null)
  }

  const handleDelete = (id: string) => {
    setPeriods((prev) => prev.filter((p) => p.id !== id))
    setDeleteConfirmId(null)
  }

  const sortedPeriods = sortDealPeriods(periods)

  return (
    <div className='flex flex-col gap-3'>
      {/* Section header */}
      <div className='flex items-center justify-between'>
        <h3 className='text-sm font-medium text-bo-text-secondary'>Deal History</h3>
        <Button
          data-testid='deal-history-section-start-add'
          variant='primary'
          size='sm'
          onClick={handleStartAdd}
          disabled={isAdding}
        >
          + Add Period
        </Button>
      </div>

      {/* Validation error banner */}
      {!validation.valid && (
        <div className='rounded-md border border-bo-danger bg-bo-danger/10 px-4 py-3 text-sm text-bo-danger'>
          <p className='font-semibold mb-1'>Deal history has validation errors</p>
          <ul className='list-disc list-inside space-y-0.5'>
            {validation.errors.map((err) => (
              <li key={err.message}>{err.message}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Deal periods table */}
      <div className='overflow-x-auto rounded-md border border-bo-border-default'>
        {/* eslint-disable-next-line no-restricted-syntax -- Table component doesn't support inline editing rows; this needs raw table for mixed display/edit row rendering */}
        <table className='w-full text-sm'>
          <thead>
            <tr className='border-b border-bo-border-default bg-bo-gray-50 text-left text-xs font-semibold uppercase tracking-wider text-bo-text-muted'>
              <th className='px-4 py-2.5'>Period</th>
              <th className='px-4 py-2.5 text-right'>Rev Share</th>
              <th className='px-4 py-2.5 text-right'>Fixed Fee</th>
              <th className='px-4 py-2.5'>Status</th>
              <th className='px-4 py-2.5' />
            </tr>
          </thead>
          <tbody className='divide-y divide-bo-border-default'>
            {sortedPeriods.map((period) => {
              const isEditing = editingId === period.id
              const rowErrors = getErrorsForDealPeriod(validation.errors, period.id)

              if (isEditing && editingData) {
                return (
                  <DealEditRow
                    key={period.id}
                    data={editingData}
                    onChange={setEditingData}
                    onSave={handleSaveEdit}
                    onCancel={handleCancelEdit}
                    errors={rowErrors}
                  />
                )
              }

              return (
                <tr
                  key={period.id}
                  className={cn('transition-colors hover:bg-bo-gray-50', rowErrors.length > 0 && 'bg-bo-danger/10')}
                >
                  <td className='px-4 py-3 text-bo-text-primary'>{formatDealPeriodRange(period)}</td>
                  <td className='px-4 py-3 text-right font-mono text-bo-text-primary'>{period.revSharePercent}%</td>
                  <td className='px-4 py-3 text-right font-mono text-bo-text-primary'>
                    {`$${period.fixedFee.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
                  </td>
                  <td className='px-4 py-3'>
                    <ModelBadge badge={getDealPeriodStatusBadge(getDealPeriodStatus(period, today))} />
                  </td>
                  <td className='px-4 py-3'>
                    <div className='flex items-center justify-end gap-2'>
                      <Button
                        data-testid='deal-history-section-start-edit'
                        variant='ghost'
                        size='icon'
                        onClick={() => {
                          handleStartEdit(period)
                        }}
                        className='rounded p-1 text-bo-text-muted hover:bg-bo-gray-100 hover:text-bo-text-primary transition-colors h-auto w-auto'
                        title='Edit period'
                      >
                        ✏️
                      </Button>
                      {deleteConfirmId === period.id ? (
                        <span className='flex items-center gap-1 text-xs text-bo-danger'>
                          <Button
                            data-testid='deal-history-section-delete'
                            variant='link'
                            size='sm'
                            onClick={() => {
                              handleDelete(period.id)
                            }}
                            className='font-semibold underline text-bo-danger h-auto p-0'
                          >
                            Confirm
                          </Button>
                          <Button
                            data-testid='deal-history-section-delete-confirm-id'
                            variant='link'
                            size='sm'
                            onClick={() => {
                              setDeleteConfirmId(null)
                            }}
                            className='text-bo-text-muted underline h-auto p-0'
                          >
                            Cancel
                          </Button>
                        </span>
                      ) : (
                        <Button
                          data-testid='deal-history-section-delete-confirm-id-2'
                          variant='ghost'
                          size='icon'
                          onClick={() => {
                            setDeleteConfirmId(period.id)
                          }}
                          className='rounded p-1 text-bo-text-muted hover:bg-bo-danger/10 hover:text-bo-danger transition-colors h-auto w-auto'
                          title='Delete period'
                        >
                          🗑️
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}

            {/* Add new period inline row */}
            {isAdding && newPeriod && (
              <DealEditRow
                key='new'
                data={newPeriod}
                onChange={setNewPeriod}
                onSave={handleSaveAdd}
                onCancel={handleCancelAdd}
                errors={getNewDealPeriodErrors(periods, newPeriod)}
                isNew
              />
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

interface DealEditRowProps {
  data: EditingDealPeriod
  onChange: (data: EditingDealPeriod) => void
  onSave: () => void
  onCancel: () => void
  errors: DealValidationError[]
  isNew?: boolean
}

const DealEditRow: React.FC<DealEditRowProps> = ({ data, onChange, onSave, onCancel, errors, isNew = false }) => {
  const fieldError = (field: string) => errors.find((e) => e.field === field)?.message

  const inputClass = (field: string) =>
    cn(
      'h-8 w-full rounded border px-2 py-1 text-xs text-bo-text-primary focus:outline-none focus:ring-1 focus:ring-bo-primary',
      fieldError(field) ? 'border-bo-danger bg-bo-danger/10' : 'border-bo-border-default bg-white',
    )

  return (
    <tr className='bg-bo-blue-50'>
      {/* Period dates */}
      <td className='px-4 py-2'>
        <div className='flex flex-col gap-1'>
          <div className='flex items-center gap-1'>
            <span className='text-xs text-bo-text-muted w-10'>Start</span>
            <Input
              type='date'
              inputClassName={inputClass('startDate')}
              value={data.startDate}
              onChange={(e) => {
                onChange({ ...data, startDate: e.target.value })
              }}
              error={fieldError('startDate')}
            />
          </div>
          <div className='flex items-center gap-1'>
            <span className='text-xs text-bo-text-muted w-10'>End</span>
            <Input
              type='date'
              inputClassName={inputClass('endDate')}
              value={data.endDate}
              onChange={(e) => {
                onChange({ ...data, endDate: e.target.value })
              }}
              placeholder='Leave blank = ongoing'
              error={fieldError('endDate')}
            />
          </div>
          <p className='text-xs text-bo-text-muted'>Leave end date blank for an ongoing deal</p>
        </div>
      </td>
      {/* Rev share */}
      <td className='px-4 py-2'>
        <div className='flex flex-col gap-1'>
          <div className='relative'>
            <Input
              type='number'
              inputClassName={cn(inputClass('revSharePercent'), 'pr-5')}
              value={data.revSharePercent}
              min={0}
              max={100}
              step={0.01}
              placeholder='0'
              onChange={(e) => {
                onChange({ ...data, revSharePercent: e.target.value })
              }}
              error={fieldError('revSharePercent')}
            />
            <span className='absolute right-2 top-1/2 -translate-y-1/2 text-xs text-bo-text-muted'>%</span>
          </div>
        </div>
      </td>
      {/* Fixed fee */}
      <td className='px-4 py-2'>
        <div className='flex flex-col gap-1'>
          <div className='relative'>
            <span className='absolute left-2 top-1/2 -translate-y-1/2 text-xs text-bo-text-muted'>$</span>
            <Input
              type='number'
              inputClassName={cn(inputClass('fixedFee'), 'pl-5')}
              value={data.fixedFee}
              min={0}
              step={0.01}
              placeholder='0.00'
              onChange={(e) => {
                onChange({ ...data, fixedFee: e.target.value })
              }}
              error={fieldError('fixedFee')}
            />
          </div>
        </div>
      </td>
      {/* Status (not applicable while editing) */}
      <td className='px-4 py-2'>{isNew && <ModelBadge badge={NEW_DEAL_PERIOD_BADGE} />}</td>
      {/* Actions */}
      <td className='px-4 py-2'>
        <div className='flex items-center justify-end gap-2'>
          <Button data-testid='deal-history-section-save' variant='success' size='sm' onClick={onSave}>
            Save
          </Button>
          <Button data-testid='deal-history-section-cancel' variant='secondary' size='sm' onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </td>
    </tr>
  )
}
