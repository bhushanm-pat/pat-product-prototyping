import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { OfferTemplatesPage } from '@/backoffice/components/pages/payment/OfferTemplatesPage'
import { getPendingOfferTemplates } from '@/backoffice/components/pages/payment/view-models/offerTemplatesViewModel'
import { MOCK_OFFER_TEMPLATES } from '@/backoffice/data'
import type { PaymentFeatureView } from '@/backoffice/stores/boPaymentNavigationStore'

const rewardTriggerFilterIndex = {
  triggerType: 0,
  active: 1,
} as const

type RewardTriggerFilterKey = keyof typeof rewardTriggerFilterIndex

const selectRewardTriggerFilterOption = (filter: RewardTriggerFilterKey, option: string) => {
  const combobox = screen.getAllByRole('combobox')[rewardTriggerFilterIndex[filter]]

  if (combobox === undefined) {
    throw new Error(`Unable to find reward trigger filter: ${filter}`)
  }

  fireEvent.click(combobox)
  fireEvent.click(screen.getByRole('option', { name: option }))
}

const getActionButton = (name: string) => {
  const buttons = screen.getAllByRole('button', { name })
  const button = buttons[buttons.length - 1]

  if (button === undefined) {
    throw new Error(`Unable to find action button: ${name}`)
  }

  return button
}

describe('OfferTemplatesPage', () => {
  it('renders the list view, filters by search, and clears the search', () => {
    render(<OfferTemplatesPage view='OfferTemplateView' />)

    expect(screen.getByRole('heading', { name: 'Offer Templates' })).toBeInTheDocument()
    expect(screen.getByText('Manage offer templates for purchases')).toBeInTheDocument()
    expect(screen.getByText('WELCOME_FIRST_100')).toBeInTheDocument()
    expect(screen.getByText('VIP_EXCLUSIVE_500K')).toBeInTheDocument()

    fireEvent.change(screen.getByPlaceholderText('Search code or title...'), { target: { value: 'VIP_EXCLUSIVE' } })

    expect(screen.queryByText('WELCOME_FIRST_100')).not.toBeInTheDocument()
    expect(screen.getByText('VIP_EXCLUSIVE_500K')).toBeInTheDocument()

    fireEvent.click(getActionButton('Clear'))

    expect(screen.getByText('WELCOME_FIRST_100')).toBeInTheDocument()
    expect(screen.getByText('VIP_EXCLUSIVE_500K')).toBeInTheDocument()
  })

  it('renders the upload view actions', () => {
    render(<OfferTemplatesPage view='UploadOfferTemplatesView' />)

    expect(screen.getByRole('heading', { name: 'Bulk Upload Offer Templates' })).toBeInTheDocument()
    expect(screen.getByText('Upload multiple offer templates via CSV/JSON')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Select File' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Download Template' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Upload & Validate' })).toBeDisabled()
  })

  it('renders pending approvals or the empty approval state from current mock data', () => {
    const pendingTemplates = getPendingOfferTemplates(MOCK_OFFER_TEMPLATES)

    render(<OfferTemplatesPage view='ApproveOfferTemplatesView' />)

    expect(screen.getByRole('heading', { name: 'Approve Offer Templates' })).toBeInTheDocument()

    if (pendingTemplates.length === 0) {
      expect(screen.getByRole('heading', { name: 'No Pending Approvals' })).toBeInTheDocument()
      expect(screen.getByText('All offer templates have been reviewed')).toBeInTheDocument()
    } else {
      const pendingTemplate = pendingTemplates[0]
      const summary = `${String(pendingTemplates.length)} template${pendingTemplates.length !== 1 ? 's' : ''} pending approval`

      if (pendingTemplate === undefined) {
        throw new Error('Expected at least one pending template')
      }

      expect(screen.getByText(summary)).toBeInTheDocument()
      expect(screen.getByText(pendingTemplate.code)).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Approve' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Reject' })).toBeInTheDocument()
    }
  })

  it('filters reward triggers by trigger type and active state, then clears both filters', () => {
    render(<OfferTemplatesPage view='OfferRewardTriggersView' />)

    expect(screen.getByRole('heading', { name: 'Offer Reward Triggers' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'First Purchase' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'Nth Purchase' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'Vip Level Up' })).toBeInTheDocument()

    selectRewardTriggerFilterOption('triggerType', 'First Purchase')

    expect(screen.getByRole('cell', { name: 'First Purchase' })).toBeInTheDocument()
    expect(screen.queryByRole('cell', { name: 'Nth Purchase' })).not.toBeInTheDocument()

    selectRewardTriggerFilterOption('active', 'Inactive')

    expect(screen.getByText('No rows found')).toBeInTheDocument()

    fireEvent.click(getActionButton('Clear'))

    expect(screen.getByRole('cell', { name: 'First Purchase' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'Nth Purchase' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'Vip Level Up' })).toBeInTheDocument()
  })

  it('falls back to the list view for unknown views', () => {
    render(<OfferTemplatesPage view={'UnknownOfferTemplatesView' as PaymentFeatureView} />)

    expect(screen.getByRole('heading', { name: 'Offer Templates' })).toBeInTheDocument()
    expect(screen.getByText('WELCOME_FIRST_100')).toBeInTheDocument()
  })
})
