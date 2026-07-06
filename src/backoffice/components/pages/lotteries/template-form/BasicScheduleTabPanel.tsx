import { DatePicker, Input, NumberInput, Select, Textarea } from '@/backoffice/components/ui'
import { TabPanel } from '@/backoffice/components/pages/shared/TabPanel'
import { LockIcon } from '@/backoffice/components/pages/lotteries/components/LockIcon'
import { SectionHeader } from '@/backoffice/components/pages/lotteries/templateFormComponents'
import type { LotteryType } from '@/backoffice/data/games/lotteryTypes'
import type { FormTab, TemplateFormData } from '@/backoffice/components/pages/lotteries/templateFormHelpers'
import type { TemplateFormFieldUpdater, TemplateFormOption } from './templateFormPanelModel'

interface BasicScheduleTabPanelProps {
  activeTab: FormTab
  formData: TemplateFormData
  isEdit: boolean
  isLocked: boolean
  themeOptions: TemplateFormOption[]
  typeOptions: TemplateFormOption[]
  updateField: TemplateFormFieldUpdater
}

/**
 * Displays the basic identity and schedule fields, including the lock-aware controls owned by the form shell.
 */
export function BasicScheduleTabPanel({
  activeTab,
  formData,
  isEdit,
  isLocked,
  themeOptions,
  typeOptions,
  updateField,
}: BasicScheduleTabPanelProps) {
  return (
    <TabPanel id='basic' activeId={activeTab}>
      <div className='p-6 flex flex-col gap-6'>
        <SectionHeader title='Basic Information' />
        <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
          <div className='flex flex-col gap-1.5'>
            <label className='text-sm font-medium leading-none text-bo-text-primary flex items-center gap-1.5'>
              Code *{isLocked && <LockIcon tooltip='Code cannot be changed after the lottery has started' />}
            </label>
            <Input
              value={formData.code}
              onChange={(e) => {
                updateField('code', e.target.value)
              }}
              placeholder='e.g., WEEKLY_JACKPOT'
              disabled={isEdit}
              hint={isEdit ? 'Code cannot be changed after creation' : 'Unique identifier for this lottery'}
            />
          </div>
          <Input
            label='Internal Name *'
            value={formData.name}
            onChange={(e) => {
              updateField('name', e.target.value)
            }}
            placeholder='e.g., weekly_jackpot'
          />
          <Input
            label='Display Name *'
            value={formData.displayName}
            onChange={(e) => {
              updateField('displayName', e.target.value)
            }}
            placeholder='e.g., Weekly Jackpot Lottery'
          />
          <Select
            label='Theme'
            value={formData.themeId}
            onChange={(v) => {
              updateField('themeId', v)
            }}
            options={themeOptions}
          />
        </div>

        <div className='grid grid-cols-1 gap-6'>
          <Textarea
            label='Description (Internal)'
            value={formData.description}
            onChange={(e) => {
              updateField('description', e.target.value)
            }}
            placeholder='Internal description for admin reference'
            rows={2}
          />
          <Textarea
            label='Display Description (Rich text for help modal)'
            value={formData.displayDescription}
            onChange={(e) => {
              updateField('displayDescription', e.target.value)
            }}
            placeholder='Description shown to users in the help modal. Supports rich text formatting.'
            rows={4}
          />
          <Input
            label='Details URL (optional)'
            value={formData.detailsUrl}
            onChange={(e) => {
              updateField('detailsUrl', e.target.value)
            }}
            placeholder='https://example.com/lottery-rules'
            hint='Link to detailed rules/info page, shown in help modal'
          />
        </div>

        <SectionHeader title='Schedule' hint={isLocked ? '🔒 Schedule fields are locked' : undefined} />
        <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
          <div className='flex flex-col gap-1.5'>
            <label className='text-sm font-medium leading-none text-bo-text-primary flex items-center gap-1.5'>
              Lottery Type *
              {isLocked && <LockIcon tooltip='Lottery type cannot be changed after the lottery has started' />}
            </label>
            <Select
              value={formData.type}
              onChange={(v) => {
                updateField('type', v as LotteryType)
              }}
              options={typeOptions}
              disabled={isLocked}
            />
          </div>
          {formData.type === 'repeating' && (
            <div className='flex flex-col gap-1.5'>
              <label className='text-sm font-medium leading-none text-bo-text-primary flex items-center gap-1.5'>
                Interval (minutes) *
                {isLocked && <LockIcon tooltip='Draw interval cannot be changed after the lottery has started' />}
              </label>
              <NumberInput
                value={formData.intervalMinutes ? parseInt(formData.intervalMinutes) : ''}
                onChange={(v) => {
                  updateField('intervalMinutes', v === '' ? '' : String(v))
                }}
                placeholder='e.g., 60 for hourly'
                min={1}
                hint='Time between draws'
                disabled={isLocked}
              />
            </div>
          )}
        </div>
        <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
          <div className='flex flex-col gap-1.5'>
            <label className='text-sm font-medium leading-none text-bo-text-primary flex items-center gap-1.5'>
              Start Date *
              {isLocked && <LockIcon tooltip='Start date cannot be changed after the lottery has started' />}
            </label>
            <DatePicker
              value={formData.startAt}
              onChange={(v) => {
                updateField('startAt', v)
              }}
              disabled={isLocked}
            />
          </div>
          <DatePicker
            label='End Date (leave empty for indefinite)'
            value={formData.endAt}
            onChange={(v) => {
              updateField('endAt', v)
            }}
          />
        </div>
      </div>
    </TabPanel>
  )
}
