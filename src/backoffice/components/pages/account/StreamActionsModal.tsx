import React, { useState } from 'react'
import { Button, Select } from '@/backoffice/components/ui'
import { Modal } from '@/backoffice/retool/shared/ui'
const CHANNEL_TYPES = [
  { value: '', label: '-- All --' },
  { value: 'CLOUDFLARE_WEB_RTC', label: 'Cloudflare Web RTC' },
  { value: 'CLOUDFLARE_RTMP', label: 'Cloudflare RTMP' },
  { value: 'AWS_WEB_RTC', label: 'AWS Web RTC' },
]

interface StreamActionsModalProps {
  onClose: () => void
}

/**
 * Renders the Stream Actions Modal mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const StreamActionsModal: React.FC<StreamActionsModalProps> = ({ onClose }) => {
  const [channelType, setChannelType] = useState('')

  return (
    <Modal
      open={true}
      onDismiss={onClose}
      size='md'
      title='⚡ Creator Stream Actions'
      data-testid='stream-actions-modal'
      actions={
        <>
          <Button data-testid='stream-actions-set-disconnected' variant='warning' onClick={onClose}>
            Set Disconnected
          </Button>
          <Button data-testid='stream-actions-set-connected' variant='success' onClick={onClose}>
            Set Connected
          </Button>
        </>
      }
    >
      <Select
        label='Channel Type *'
        options={CHANNEL_TYPES}
        value={channelType}
        onChange={setChannelType}
        placeholder='-- All --'
      />
    </Modal>
  )
}
