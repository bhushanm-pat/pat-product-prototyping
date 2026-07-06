import React, { useCallback, useState } from 'react'
import { Badge, Button, Input } from '@/backoffice/components/ui'
import { Modal } from '@/backoffice/retool/shared/ui'
import { getInstantOfferTestResult, type TestResult } from './instantOfferTestTriggerModel'

interface InstantOfferTestTriggerModalProps {
  isOpen: boolean
  onClose: () => void
  campaignCode: string
  campaignIsActive: boolean
}

/**
 * Renders the Instant Offer Test Trigger Modal mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const InstantOfferTestTriggerModal: React.FC<InstantOfferTestTriggerModalProps> = ({
  isOpen,
  onClose,
  campaignCode,
  campaignIsActive,
}) => {
  const [userId, setUserId] = useState('')
  const [context, setContext] = useState('')
  const [result, setResult] = useState<TestResult | null>(null)

  const runTest = useCallback(() => {
    if (!userId.trim()) return
    setResult(getInstantOfferTestResult(campaignIsActive))
  }, [userId, campaignIsActive])

  const handleClose = useCallback(() => {
    setUserId('')
    setContext('')
    setResult(null)
    onClose()
  }, [onClose])

  return (
    <Modal
      open={isOpen}
      onDismiss={handleClose}
      size='md'
      title='Test Trigger'
      data-testid='instant-offers-test-trigger-modal'
      actions={
        <>
          <Button data-testid='instant-offers-page-close' variant='ghost' onClick={handleClose}>
            Close
          </Button>
          <Button
            data-testid='instant-offers-page-test-trigger-run'
            variant='primary'
            disabled={!userId.trim()}
            onClick={runTest}
          >
            Run Test
          </Button>
        </>
      }
    >
      <div>
        <p className='text-sm text-bo-text-muted mb-4'>
          Fire the trigger endpoint against a test user with this campaign's settings. The real backend applies all
          eligibility rules — this prototype returns a plausible mock result.
        </p>
        <div className='flex flex-col gap-3'>
          <Input
            label='Test User ID'
            value={userId}
            onChange={(e) => {
              setUserId(e.target.value)
            }}
            placeholder='usr_12345'
            required
          />
          <Input
            label='Context (optional)'
            value={context}
            onChange={(e) => {
              setContext(e.target.value)
            }}
            placeholder='churn_risk_seg'
          />
          <div className='text-xs text-bo-text-muted'>
            Campaign code: <span className='font-mono'>{campaignCode || '(unset)'}</span>
          </div>
          {result && (
            <div
              data-testid='instant-offers-page-test-trigger-result'
              className='mt-2 p-3 rounded border border-bo-border-default bg-bo-gray-50'
            >
              {result.kind === 'created' ? (
                <>
                  <Badge variant='success'>created</Badge>
                  <span className='ml-2 text-sm'>{result.payload}</span>
                </>
              ) : (
                <>
                  <Badge variant='warning'>skipped</Badge>
                  <span className='ml-2 text-sm font-mono'>{result.payload}</span>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}
