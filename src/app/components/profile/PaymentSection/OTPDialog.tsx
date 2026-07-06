/**
 * OTP Dialog
 *
 * Verification dialog for sensitive bank operations.
 * Shared across all payment section variants.
 */

import { useState } from 'react'
import { Button } from '@/app/components/ui'
import { m as MotionEl } from 'motion/react'

export interface OTPDialogProps {
  isOpen: boolean
  onClose: () => void
  onVerify: (code: string) => void
  title: string
  description: string
}

/** OTP verification dialog for sensitive operations */
export function OTPDialog({ isOpen, onClose, onVerify, title, description }: OTPDialogProps) {
  const [code, setCode] = useState('')

  if (!isOpen) return null

  const handleVerify = () => {
    onVerify(code)
    setCode('')
  }

  return (
    <div data-testid='otp-dialog-backdrop' className='creator-otp-dialog' onClick={onClose}>
      <div
        data-testid='otpdialog-stop-propagation'
        className='creator-otp-dialog__content'
        onClick={(e) => {
          e.stopPropagation()
        }}
      >
        <h3 className='creator-otp-dialog__title'>{title}</h3>
        <p className='creator-otp-dialog__description'>{description}</p>
        <MotionEl.input
          type='text'
          className='creator-otp-dialog__input'
          placeholder='000000'
          maxLength={6}
          value={code}
          onChange={(e) => {
            setCode(e.target.value.replace(/\D/g, ''))
          }}
        />
        <div className='creator-otp-dialog__actions'>
          <Button data-testid='otp-dialog-close' variant='outline' size='sm' onClick={onClose} fullWidth>
            Cancel
          </Button>
          <Button
            data-testid='otpdialog-verify'
            variant='action'
            size='sm'
            onClick={handleVerify}
            fullWidth
            disabled={code.length !== 6}
          >
            Verify
          </Button>
        </div>
      </div>
    </div>
  )
}
