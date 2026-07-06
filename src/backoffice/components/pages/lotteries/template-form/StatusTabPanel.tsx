import { Divider } from '@/backoffice/components/ui'
import { TabPanel } from '@/backoffice/components/pages/shared/TabPanel'
import { LotteryStatusBadge } from '@/backoffice/components/pages/lotteries/components/Badges'
import { SectionHeader } from '@/backoffice/components/pages/lotteries/templateFormComponents'
import type { Lottery } from '@/backoffice/data/games/lotteryTypes'
import type { FormTab } from '@/backoffice/components/pages/lotteries/templateFormHelpers'

interface StatusTabPanelProps {
  activeTab: FormTab
  existingLottery: Lottery | null
}

/**
 * Shows read-only status guidance for existing lotteries and draft guidance for new templates.
 */
export function StatusTabPanel({ activeTab, existingLottery }: StatusTabPanelProps) {
  return (
    <TabPanel id='status' activeId={activeTab}>
      <div className='p-6 flex flex-col gap-6'>
        <SectionHeader title='Status Information' />
        {existingLottery ? (
          <div className='flex flex-col gap-4'>
            <div className='flex items-center gap-4'>
              <span className='text-bo-text-secondary'>Current Status:</span>
              <LotteryStatusBadge status={existingLottery.status} testMode={existingLottery.testMode} />
            </div>
            {existingLottery.testMode && (
              <p className='text-sm text-bo-amber-500'>
                This lottery is in test mode. Only internal users can be assigned as participants.
              </p>
            )}
            <Divider />
            <p className='text-sm text-bo-text-secondary'>
              Status changes are managed through the detail view. Available actions depend on the current state:
            </p>
            <ul className='text-sm text-bo-text-secondary list-disc list-inside space-y-1'>
              <li>
                <strong>Draft:</strong> "Start Test" or "Activate"
              </li>
              <li>
                <strong>Active (Test):</strong> "Reset to Draft" or "Go Live"
              </li>
              <li>
                <strong>Active (Live, no participants):</strong> "Reset to Draft"
              </li>
              <li>
                <strong>Active (Live, with participants):</strong> "Cancel Lottery"
              </li>
            </ul>
          </div>
        ) : (
          <div className='flex flex-col gap-4'>
            <p className='text-sm text-bo-text-secondary'>
              New lotteries are created in <strong>Draft</strong> status.
            </p>
            <p className='text-sm text-bo-text-secondary'>
              After saving, use the action buttons in the detail view to activate the lottery.
            </p>
          </div>
        )}
      </div>
    </TabPanel>
  )
}
