import { useCallback } from 'react'
import { Button } from '@/demo-ui/components/ui/Button'
import { Icon } from '@/demo-ui/components/ui/Icon'
import { Banner } from '@/demo-ui/components/ui/feedback/Banner'
import { copyTextToClipboard } from '@/demo-ui/lib/clipboard'
import { createCurrentDemoShareUrl } from '@/demo-ui/lib/currentShareUrl'
import { useTemporaryValue } from '@/shared/hooks/useTemporaryValue'

type CopyStatus = { message: string; variant: 'danger' | 'info' | 'success' }
const COPY_STATUS_RESET_MS = 3000

/** Copies the current demo setup URL without mutating the browser location. */
export function ScenarioCopyViewLinkButton() {
  const { value: copyStatus, setTemporaryValue: showCopyStatus } = useTemporaryValue<CopyStatus | null>(null, {
    durationMs: COPY_STATUS_RESET_MS,
  })

  const handleCopyViewLink = useCallback(async () => {
    showCopyStatus({ message: 'Copying link...', variant: 'info' })
    const result = await copyTextToClipboard(createCurrentDemoShareUrl())
    if (result === 'success') {
      showCopyStatus({ message: 'View link copied', variant: 'success' })
    } else if (result === 'unavailable') {
      showCopyStatus({ message: 'Clipboard unavailable', variant: 'info' })
    } else {
      showCopyStatus({ message: 'Copy failed', variant: 'danger' })
    }
  }, [showCopyStatus])

  return (
    <>
      <Button
        variant='ghost'
        size='sm'
        onClick={() => {
          void handleCopyViewLink()
        }}
        className='col-span-2 text-[10px]'
        data-testid='scenario-copy-link-button'
      >
        <Icon name='copy' size={12} />
        Copy View Link
      </Button>
      {copyStatus ? (
        <Banner className='col-span-2 text-xs' data-testid='scenario-copy-status' variant={copyStatus.variant}>
          {copyStatus.message}
        </Banner>
      ) : null}
    </>
  )
}
