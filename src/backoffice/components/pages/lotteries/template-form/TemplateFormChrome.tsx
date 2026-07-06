import type { ReactNode } from 'react'

import { Button } from '@/backoffice/components/ui'
import { Tabs } from '@/backoffice/retool/shared/ui'
import type { FormTab } from '@/backoffice/components/pages/lotteries/templateFormHelpers'
import { FORM_TABS } from '@/backoffice/components/pages/lotteries/templateFormHelpers'

interface TemplateFormChromeProps {
  activeTab: FormTab
  children: ReactNode
  isEdit: boolean
  onBack: () => void
  onSave: () => void
  onTabChange: (tab: FormTab) => void
}

/**
 * Owns the reusable tab strip and secondary cancel/save actions around the form panels.
 */
export function TemplateFormChrome({
  activeTab,
  children,
  isEdit,
  onBack,
  onSave,
  onTabChange,
}: TemplateFormChromeProps) {
  return (
    <div className='bg-white rounded-lg border border-bo-border-default shadow-sm overflow-hidden'>
      <div className='flex items-center justify-between px-6 py-4 border-b border-bo-border-default bg-bo-gray-50/50'>
        <Tabs
          tabs={FORM_TABS}
          value={activeTab}
          onChange={(v) => {
            onTabChange(v)
          }}
          data-testid='template-form-tabs'
        />
        <div className='flex items-center gap-2'>
          <Button data-testid='template-form-back-2' variant='secondary' onClick={onBack}>
            Cancel
          </Button>
          <Button data-testid='template-form-validated-save' variant='success' onClick={onSave}>
            {isEdit ? 'Save Changes' : 'Create Template'}
          </Button>
        </div>
      </div>
      {children}
    </div>
  )
}
