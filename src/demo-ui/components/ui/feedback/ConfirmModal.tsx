import React from 'react'
import { Modal } from './Modal'
import { Button } from '../Button'

interface ConfirmModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  message: React.ReactNode
  confirmText?: string
  cancelText?: string
  isDestructive?: boolean
}

/**
 * Renders the Confirm Modal mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  isDestructive = false,
}) => {
  const confirmInProgressRef = React.useRef(false)

  React.useEffect(() => {
    if (isOpen) {
      confirmInProgressRef.current = false
    }
  }, [isOpen])

  const handleConfirm = () => {
    if (confirmInProgressRef.current) return
    confirmInProgressRef.current = true

    try {
      onConfirm()
      onClose()
    } catch (error) {
      confirmInProgressRef.current = false
      throw error
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} width='max-w-sm'>
      <div className='space-y-4'>
        <div className='text-text-secondary text-sm'>{message}</div>
        <div className='flex justify-end gap-2 pt-2'>
          <Button
            data-modal-initial-focus
            data-testid='confirm-modal-button'
            variant='ghost'
            onClick={onClose}
            size='sm'
          >
            {cancelText}
          </Button>
          <Button
            data-testid='confirm-modal-confirm'
            variant={isDestructive ? 'danger' : 'primary'}
            onClick={handleConfirm}
            size='sm'
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
