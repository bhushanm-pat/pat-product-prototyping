/**
 * AccountIDSection
 *
 * Displays user account ID with copy-to-clipboard functionality.
 * Matches native PlayFame SettingsScreen AccountIDSection component.
 *
 * @see native/playfame-app/src/screens/SettingsScreen/components/AccountIDSection/
 */

import { useCallback } from 'react'
import { m as MotionEl } from 'motion/react'
import { useTemporaryFlag } from '@/app/hooks/useTemporaryFlag'
import { writeClipboardText } from '@/app/utils/clipboard'

const COPY_TIMEOUT = 3000

export interface AccountIDSectionProps {
  /** Full account ID (format: "namespace/id") */
  accountId: string
}

/**
 * Renders the Account IDSection mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function AccountIDSection({ accountId }: AccountIDSectionProps) {
  const { isActive: copied, activate: showCopied } = useTemporaryFlag({ durationMs: COPY_TIMEOUT })

  // Extract the ID portion after the slash (native behavior)
  const displayId = accountId.includes('/') ? accountId.split('/')[1] : accountId

  const handleCopy = useCallback(() => {
    if (!displayId) return

    void writeClipboardText(displayId)
    showCopied()
  }, [displayId, showCopied])

  return (
    <div className='account-id-section'>
      <h3 className='account-id-section__label'>Account ID</h3>
      <span className='account-id-section__value'>{displayId}</span>
      <MotionEl.button
        data-testid='account-idsection-copy'
        type='button'
        className={`account-id-section__copy-btn ${copied ? 'account-id-section__copy-btn--copied' : ''}`}
        onClick={handleCopy}
      >
        {copied ? '✓ Copied' : 'Copy'}
      </MotionEl.button>
    </div>
  )
}
