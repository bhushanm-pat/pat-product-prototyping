import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { TemplateForm } from '@/backoffice/components/pages/lotteries/TemplateForm'
import {
  getEmptyTemplateFormData,
  lotteryToFormData,
} from '@/backoffice/components/pages/lotteries/templateFormHelpers'
import { lotteries } from '@/backoffice/data'
import type { TemplateFormData } from '@/backoffice/components/pages/lotteries/templateFormHelpers'

interface RenderTemplateFormOptions {
  formData?: TemplateFormData
  isEdit?: boolean
  onBack?: () => void
  onSave?: () => void
}

function renderTemplateForm({
  formData = getEmptyTemplateFormData(),
  isEdit = false,
  onBack = vi.fn(),
  onSave = vi.fn(),
}: RenderTemplateFormOptions = {}) {
  const setFormData = vi.fn()

  render(<TemplateForm formData={formData} setFormData={setFormData} onBack={onBack} onSave={onSave} isEdit={isEdit} />)

  return { onBack, onSave, setFormData }
}

describe('TemplateForm', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('keeps navigation controls and blocks invalid saves with validation alerts', () => {
    const alertSpy = vi.fn()
    const onBack = vi.fn()
    const onSave = vi.fn()
    vi.stubGlobal('alert', alertSpy)

    renderTemplateForm({ onBack, onSave })

    fireEvent.click(screen.getByTestId('template-form-validated-save'))

    expect(alertSpy).toHaveBeenCalledWith(
      [
        'Code is required',
        'Internal Name is required',
        'Display Name is required',
        'Start Date is required',
        'End Date is required',
        'Normal ticket icon URL is required',
        'Golden ticket icon URL is required',
      ].join('\n'),
    )
    expect(onSave).not.toHaveBeenCalled()

    fireEvent.click(screen.getByTestId('template-form-back'))
    fireEvent.click(screen.getByTestId('template-form-back-2'))

    expect(onBack).toHaveBeenCalledTimes(2)
  })

  it('switches between extracted ticket and status panels through the public tab strip', () => {
    const testLottery = lotteries.find((lottery) => lottery.id === 6)
    if (!testLottery) throw new Error('Expected test lottery fixture to exist')

    renderTemplateForm({
      formData: lotteryToFormData(testLottery),
      isEdit: true,
    })

    fireEvent.click(screen.getByRole('tab', { name: 'Tickets & Rewards' }))
    expect(screen.getByText('Normal Tickets')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('tab', { name: 'Status' }))
    expect(screen.getByText('Current Status:')).toBeInTheDocument()
    expect(
      screen.getByText('This lottery is in test mode. Only internal users can be assigned as participants.'),
    ).toBeInTheDocument()
  })

  it('shows the locked template warning for active lotteries with participants', () => {
    const lockedLottery = lotteries.find((lottery) => lottery.id === 1)
    if (!lockedLottery) throw new Error('Expected locked lottery fixture to exist')

    renderTemplateForm({
      formData: lotteryToFormData(lockedLottery),
      isEdit: true,
    })

    expect(screen.getByText('Template is locked')).toBeInTheDocument()
    expect(
      screen.getByText(/Core fields \(code, type, schedule, ticket earning events\) cannot be modified/),
    ).toBeInTheDocument()
  })
})
