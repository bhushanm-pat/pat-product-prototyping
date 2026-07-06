import React from 'react'
import { Select, Checkbox, Button } from '@/backoffice/components/ui'
import { TabPanel } from '@/backoffice/components/pages/shared/TabPanel'
import type {
  WidgetPlacement,
  InGameIconPlacement,
  InboxNotificationPlacement,
} from '@/backoffice/data/games/lotteryTypes'
import type { TemplateFormData, FormTab } from './templateFormHelpers'
import { SectionHeader, UrlInputWithPreview } from './templateFormComponents'

interface PlacementsTabPanelProps {
  activeTab: FormTab
  formData: TemplateFormData
  setFormData: React.Dispatch<React.SetStateAction<TemplateFormData>>
}

/**
 * Tab panel for managing lottery template placements (Story 16).
 *
 * Supports home feature icon, in-game icon, and inbox notification placements.
 */
export const PlacementsTabPanel: React.FC<PlacementsTabPanelProps> = ({ activeTab, formData, setFormData }) => {
  const updateHomeIconPlacement = (field: keyof WidgetPlacement, value: string | null) => {
    setFormData((prev) => {
      if (!prev.placements.homeIcon) return prev
      return {
        ...prev,
        placements: {
          ...prev.placements,
          homeIcon: { ...prev.placements.homeIcon, [field]: value },
        },
      }
    })
  }

  const updateInGameIconPlacement = (field: keyof InGameIconPlacement, value: string | null) => {
    setFormData((prev) => {
      if (!prev.placements.inGameIcon) return prev
      return {
        ...prev,
        placements: {
          ...prev.placements,
          inGameIcon: { ...prev.placements.inGameIcon, [field]: value },
        },
      }
    })
  }

  const updateInboxNotification = (field: keyof InboxNotificationPlacement, value: boolean | string | null) => {
    setFormData((prev) => {
      if (!prev.placements.inboxNotification) return prev
      return {
        ...prev,
        placements: {
          ...prev.placements,
          inboxNotification: { ...prev.placements.inboxNotification, [field]: value },
        },
      }
    })
  }

  const addPlacement = (type: string) => {
    if (type === 'homeIcon') {
      setFormData((prev) => ({
        ...prev,
        placements: {
          ...prev.placements,
          homeIcon: { defaultIconUrl: '', drawIconUrl: null, claimIconUrl: null },
        },
      }))
    } else if (type === 'inGameIcon') {
      setFormData((prev) => ({
        ...prev,
        placements: {
          ...prev.placements,
          inGameIcon: {
            frontsideImageUrl: '',
            backsideImageUrl: '',
            drawImageUrl: '',
            claimImageUrl: '',
          },
        },
      }))
    } else if (type === 'inboxNotification') {
      setFormData((prev) => ({
        ...prev,
        placements: {
          ...prev.placements,
          inboxNotification: {
            enabled: true,
            winNotificationIconUrl: null,
            lossNotificationIconUrl: null,
          },
        },
      }))
    }
  }

  const removePlacement = (type: 'homeIcon' | 'inGameIcon' | 'inboxNotification') => {
    setFormData((prev) => ({ ...prev, placements: { ...prev.placements, [type]: null } }))
  }

  // Build list of placement types not yet added
  const availableTypes: { value: string; label: string }[] = []
  if (!formData.placements.homeIcon) availableTypes.push({ value: 'homeIcon', label: 'Home Feature Icon' })
  if (!formData.placements.inGameIcon) availableTypes.push({ value: 'inGameIcon', label: 'In-Game Icon' })
  if (!formData.placements.inboxNotification)
    availableTypes.push({ value: 'inboxNotification', label: 'Inbox Notification' })

  return (
    <TabPanel id='placements' activeId={activeTab}>
      <div className='p-6 flex flex-col gap-6'>
        {/* Add Placement dropdown */}
        {availableTypes.length > 0 ? (
          <div className='flex items-center gap-3'>
            <Select
              label='Add Placement'
              options={availableTypes}
              placeholder='Select placement type...'
              onChange={addPlacement}
            />
          </div>
        ) : (
          <p className='text-bo-text-secondary text-sm'>All placement types have been added.</p>
        )}

        {/* Home Feature Icon */}
        {formData.placements.homeIcon && (
          <div className='flex flex-col gap-4'>
            <div className='flex items-center justify-between'>
              <SectionHeader title='Home Feature Icon' hint='Widget shown in the lobby feature area' />
              <Button
                data-testid='placements-tab-panel-remove-placement'
                variant='danger'
                size='sm'
                onClick={() => {
                  removePlacement('homeIcon')
                }}
              >
                Remove
              </Button>
            </div>
            <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
              <UrlInputWithPreview
                label='Default Icon URL *'
                value={formData.placements.homeIcon.defaultIconUrl}
                onChange={(v) => {
                  updateHomeIconPlacement('defaultIconUrl', v)
                }}
              />
              <UrlInputWithPreview
                label='Draw Icon URL'
                value={formData.placements.homeIcon.drawIconUrl ?? ''}
                onChange={(v) => {
                  updateHomeIconPlacement('drawIconUrl', v || null)
                }}
              />
              <UrlInputWithPreview
                label='Claim Icon URL'
                value={formData.placements.homeIcon.claimIconUrl ?? ''}
                onChange={(v) => {
                  updateHomeIconPlacement('claimIconUrl', v || null)
                }}
              />
            </div>
          </div>
        )}

        {/* In-Game Icon */}
        {formData.placements.inGameIcon && (
          <div className='flex flex-col gap-4'>
            <div className='flex items-center justify-between'>
              <SectionHeader title='In-Game Icon' hint='Background images for the in-game header widget (4 states)' />
              <Button
                data-testid='placements-tab-panel-remove-placement-2'
                variant='danger'
                size='sm'
                onClick={() => {
                  removePlacement('inGameIcon')
                }}
              >
                Remove
              </Button>
            </div>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
              <UrlInputWithPreview
                label='Active Frontside Image URL *'
                value={formData.placements.inGameIcon.frontsideImageUrl}
                onChange={(v) => {
                  updateInGameIconPlacement('frontsideImageUrl', v)
                }}
              />
              <UrlInputWithPreview
                label='Active Backside Image URL *'
                value={formData.placements.inGameIcon.backsideImageUrl}
                onChange={(v) => {
                  updateInGameIconPlacement('backsideImageUrl', v)
                }}
              />
              <UrlInputWithPreview
                label='Draw Image URL *'
                value={formData.placements.inGameIcon.drawImageUrl}
                onChange={(v) => {
                  updateInGameIconPlacement('drawImageUrl', v)
                }}
              />
              <UrlInputWithPreview
                label='Claim Image URL *'
                value={formData.placements.inGameIcon.claimImageUrl}
                onChange={(v) => {
                  updateInGameIconPlacement('claimImageUrl', v)
                }}
              />
            </div>
          </div>
        )}

        {/* Inbox Notification */}
        {formData.placements.inboxNotification && (
          <div className='flex flex-col gap-4'>
            <div className='flex items-center justify-between'>
              <SectionHeader title='Inbox Notification' />
              <Button
                data-testid='placements-tab-panel-remove-placement-3'
                variant='danger'
                size='sm'
                onClick={() => {
                  removePlacement('inboxNotification')
                }}
              >
                Remove
              </Button>
            </div>
            <div className='flex items-center gap-4 mb-4'>
              <Checkbox
                label='Enable Inbox Notifications'
                checked={formData.placements.inboxNotification.enabled}
                onChange={(checked) => {
                  updateInboxNotification('enabled', checked)
                }}
                id='inbox-notifications-enabled'
              />
            </div>
            {formData.placements.inboxNotification.enabled && (
              <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                <UrlInputWithPreview
                  label='Win Notification Icon URL *'
                  value={formData.placements.inboxNotification.winNotificationIconUrl ?? ''}
                  onChange={(v) => {
                    updateInboxNotification('winNotificationIconUrl', v || null)
                  }}
                />
                <UrlInputWithPreview
                  label='Loss Notification Icon URL *'
                  value={formData.placements.inboxNotification.lossNotificationIconUrl ?? ''}
                  onChange={(v) => {
                    updateInboxNotification('lossNotificationIconUrl', v || null)
                  }}
                />
              </div>
            )}
          </div>
        )}

        {/* Empty state */}
        {!formData.placements.homeIcon && !formData.placements.inGameIcon && !formData.placements.inboxNotification && (
          <p className='text-bo-text-secondary text-center py-8'>
            No placements configured. Use the dropdown above to add one.
          </p>
        )}
      </div>
    </TabPanel>
  )
}
