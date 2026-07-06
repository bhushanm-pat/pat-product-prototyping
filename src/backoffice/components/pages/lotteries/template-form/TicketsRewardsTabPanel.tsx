import { Checkbox, Input, NumberInput, Select } from '@/backoffice/components/ui'
import { TabPanel } from '@/backoffice/components/pages/shared/TabPanel'
import { SectionHeader, UrlInputWithPreview } from '@/backoffice/components/pages/lotteries/templateFormComponents'
import type { GoldenTicketMultiplier } from '@/backoffice/data/games/lotteryTypes'
import type { FormTab, TemplateFormData } from '@/backoffice/components/pages/lotteries/templateFormHelpers'
import type { TemplateFormFieldUpdater, TemplateFormOption } from './templateFormPanelModel'

interface TicketsRewardsTabPanelProps {
  activeTab: FormTab
  formData: TemplateFormData
  multiplierOptions: TemplateFormOption[]
  updateField: TemplateFormFieldUpdater
}

/**
 * Displays the ticket branding, golden-ticket settings, and reward expiration controls for a template.
 */
export function TicketsRewardsTabPanel({
  activeTab,
  formData,
  multiplierOptions,
  updateField,
}: TicketsRewardsTabPanelProps) {
  return (
    <TabPanel id='tickets' activeId={activeTab}>
      <div className='p-6 flex flex-col gap-6'>
        <SectionHeader title='Normal Tickets' />
        <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
          <UrlInputWithPreview
            label='Normal Ticket Icon URL *'
            value={formData.normalTicketIconUrl}
            onChange={(v) => {
              updateField('normalTicketIconUrl', v)
            }}
          />
          <Input
            label='Normal Ticket Display Name *'
            value={formData.normalTicketDisplayName}
            onChange={(e) => {
              updateField('normalTicketDisplayName', e.target.value)
            }}
            placeholder='e.g., Tickets, Entries, Chips'
          />
          <Input
            label='Normal Ticket Particle Color *'
            value={formData.normalTicketParticleFontColor}
            onChange={(e) => {
              updateField('normalTicketParticleFontColor', e.target.value)
            }}
            placeholder='#FFFFFF'
            hint='Hex color for in-game +N animation'
          />
        </div>

        <SectionHeader title='Golden Tickets' />
        <div className='flex items-center gap-4 mb-4'>
          <Checkbox
            label='Enable Golden Tickets'
            checked={formData.goldenTicketsEnabled}
            onChange={(checked) => {
              updateField('goldenTicketsEnabled', checked)
            }}
            id='golden-tickets-enabled'
          />
        </div>

        {formData.goldenTicketsEnabled && (
          <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
            <UrlInputWithPreview
              label='Golden Ticket Icon URL *'
              value={formData.goldenTicketIconUrl}
              onChange={(v) => {
                updateField('goldenTicketIconUrl', v)
              }}
            />
            <Input
              label='Golden Ticket Display Name *'
              value={formData.goldenTicketDisplayName}
              onChange={(e) => {
                updateField('goldenTicketDisplayName', e.target.value)
              }}
              placeholder='e.g., Golden Tickets, Premium Entries'
            />
            <Input
              label='Golden Ticket Particle Color *'
              value={formData.goldenTicketParticleFontColor}
              onChange={(e) => {
                updateField('goldenTicketParticleFontColor', e.target.value)
              }}
              placeholder='#FFD700'
              hint='Hex color for in-game +N animation'
            />
            <NumberInput
              label='Golden Ticket Threshold'
              value={formData.goldenTicketThreshold ? parseInt(formData.goldenTicketThreshold) : ''}
              onChange={(v) => {
                updateField('goldenTicketThreshold', v === '' ? '' : String(v))
              }}
              placeholder='e.g., 100'
              min={1}
              hint='Normal tickets needed for 1 golden ticket'
            />
            <Select
              label='Final Draw Multiplier'
              value={formData.goldenTicketFinalDrawMultiplier}
              onChange={(v) => {
                updateField('goldenTicketFinalDrawMultiplier', v as GoldenTicketMultiplier)
              }}
              options={multiplierOptions}
            />
          </div>
        )}

        <SectionHeader title='Rewards' />
        <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
          <NumberInput
            label='Claim Expiration (minutes) *'
            value={formData.claimExpirationMinutes ? parseInt(formData.claimExpirationMinutes) : ''}
            onChange={(v) => {
              updateField('claimExpirationMinutes', v === '' ? '' : String(v))
            }}
            placeholder='e.g., 1440 for 24 hours'
            min={1}
            hint='Minutes until unclaimed rewards expire'
          />
        </div>
      </div>
    </TabPanel>
  )
}
