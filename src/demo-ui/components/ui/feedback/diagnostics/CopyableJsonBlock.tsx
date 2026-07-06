import { useEffect, useMemo, useRef, useState } from 'react'

import { Icon } from '@/demo-ui/components/ui/Icon'
import { IconButton } from '@/demo-ui/components/ui/IconButton'
import { formatJsonBlockValue } from '@/demo-ui/components/ui/feedback/diagnostics/jsonBlockFormat'
import { copyTextToClipboard, type ClipboardCopyResult } from '@/demo-ui/lib/clipboard'

export interface CopyableJsonBlockProps {
  'data-testid'?: string
  copyAriaLabel?: string
  copyFailureMessage?: string
  copySuccessMessage?: string
  copyTooltip?: string
  copyUnavailableMessage?: string
  label?: string
  value: unknown
}

/** Compact JSON diagnostics block with a resilient copy action. */
export function CopyableJsonBlock({
  copyAriaLabel = 'Copy JSON',
  copyFailureMessage = 'Copy failed',
  copySuccessMessage = 'Copied',
  copyTooltip = 'Copy JSON',
  copyUnavailableMessage = 'Copy unavailable',
  label = 'JSON',
  value,
  'data-testid': testId,
}: CopyableJsonBlockProps) {
  const [copyStatus, setCopyStatus] = useState<ClipboardCopyResult | 'idle'>('idle')
  const serialized = useMemo(() => formatJsonBlockValue(value), [value])
  const copyRequestRef = useRef(0)
  const latestSerializedRef = useRef(serialized)
  const canCopy = serialized.length > 0

  useEffect(() => {
    copyRequestRef.current += 1
    latestSerializedRef.current = serialized
    setCopyStatus('idle')
  }, [serialized])

  const handleCopy = async () => {
    if (!canCopy) return
    const copiedValue = serialized
    const requestId = copyRequestRef.current + 1
    copyRequestRef.current = requestId
    const result = await copyTextToClipboard(copiedValue)
    if (copyRequestRef.current === requestId && latestSerializedRef.current === copiedValue) {
      setCopyStatus(result)
    }
  }

  return (
    <div className='grid min-w-0 gap-1.5' data-testid={testId}>
      <div className='flex min-w-0 items-center justify-between gap-2'>
        <span className='min-w-0 truncate text-xs font-medium text-text-secondary'>{label}</span>
        <div className='flex items-center gap-2'>
          <CopyStatus
            failure={copyFailureMessage}
            status={copyStatus}
            success={copySuccessMessage}
            testId={testId}
            unavailable={copyUnavailableMessage}
          />
          <IconButton
            ariaLabel={copyAriaLabel}
            className='h-6 w-6 p-1'
            data-testid={testId !== undefined ? `${testId}-copy` : undefined}
            disabled={!canCopy}
            onClick={() => {
              void handleCopy()
            }}
            tooltip={copyTooltip}
            variant='ghost'
          >
            <Icon name='copy' size={13} />
          </IconButton>
        </div>
      </div>
      <pre
        className='max-h-64 overflow-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-2 text-[10px] leading-relaxed text-text-secondary'
        data-testid={testId !== undefined ? `${testId}-json` : undefined}
      >
        {serialized}
      </pre>
    </div>
  )
}

function CopyStatus({
  failure = 'Copy failed',
  status,
  success = 'Copied',
  testId,
  unavailable = 'Copy unavailable',
}: {
  failure?: string
  status: ClipboardCopyResult | 'idle'
  success?: string
  testId?: string
  unavailable?: string
}) {
  if (status === 'idle') return null

  const message = status === 'success' ? success : status === 'unavailable' ? unavailable : failure
  const toneClass = status === 'success' ? 'text-text-success' : 'text-text-warning'

  return (
    <span aria-live='polite' className={`text-[10px] ${toneClass}`} data-testid={statusTestId(testId)} role='status'>
      {message}
    </span>
  )
}

function statusTestId(testId: string | undefined): string | undefined {
  return testId !== undefined ? `${testId}-copy-status` : undefined
}
