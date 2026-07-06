import { useEffect, useRef, useState } from 'react'

import { Icon } from '@/demo-ui/components/ui/Icon'
import { IconButton } from '@/demo-ui/components/ui/IconButton'
import { Input, type InputProps } from '@/demo-ui/components/ui/forms/Input'
import { copyTextToClipboard, type ClipboardCopyResult } from '@/demo-ui/lib/clipboard'

export interface CopyInputProps extends Omit<InputProps, 'clearable' | 'onChange' | 'onClear' | 'rightIcon' | 'value'> {
  'data-testid'?: string
  value: string
  copyAriaLabel?: string
  copyFailureMessage?: string
  copySuccessMessage?: string
  copyTooltip?: string
  copyUnavailableMessage?: string
}

/** Read-only input with a resilient copy action and local status feedback. */
export function CopyInput({
  copyAriaLabel = 'Copy value',
  copyFailureMessage = 'Copy failed',
  copySuccessMessage = 'Copied',
  copyTooltip = 'Copy value',
  copyUnavailableMessage = 'Copy unavailable',
  disabled,
  value,
  'data-testid': testId,
  ...props
}: CopyInputProps) {
  const [copyStatus, setCopyStatus] = useState<ClipboardCopyResult | 'idle'>('idle')
  const copyRequestRef = useRef(0)
  const latestValueRef = useRef(value)
  const canCopy = disabled !== true && value.length > 0

  useEffect(() => {
    copyRequestRef.current += 1
    latestValueRef.current = value
    setCopyStatus('idle')
  }, [disabled, value])

  const handleCopy = async () => {
    if (!canCopy) return
    const copiedValue = value
    const requestId = copyRequestRef.current + 1
    copyRequestRef.current = requestId
    const result = await copyTextToClipboard(copiedValue)
    if (copyRequestRef.current === requestId && latestValueRef.current === copiedValue) {
      setCopyStatus(result)
    }
  }

  return (
    <div className='grid min-w-0 gap-1' data-testid={testId}>
      <Input
        {...props}
        data-testid={testId !== undefined ? `${testId}-input` : undefined}
        disabled={disabled}
        readOnly
        rightIcon={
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
        }
        value={value}
      />
      <CopyStatusMessage
        failure={copyFailureMessage}
        status={copyStatus}
        success={copySuccessMessage}
        testId={testId}
        unavailable={copyUnavailableMessage}
      />
    </div>
  )
}

function CopyStatusMessage({
  failure,
  status,
  success,
  testId,
  unavailable,
}: {
  failure: string
  status: ClipboardCopyResult | 'idle'
  success: string
  testId?: string
  unavailable: string
}) {
  if (status === 'idle') return null

  const message = copyStatusMessage(status, { failure, success, unavailable })
  const toneClass = status === 'success' ? 'text-text-success' : 'text-text-warning'

  return (
    <span
      aria-live='polite'
      className={`ms-1 text-[10px] ${toneClass}`}
      data-testid={statusTestId(testId)}
      role='status'
    >
      {message}
    </span>
  )
}

function copyStatusMessage(
  status: ClipboardCopyResult,
  messages: { failure: string; success: string; unavailable: string },
): string {
  switch (status) {
    case 'success':
      return messages.success
    case 'unavailable':
      return messages.unavailable
    case 'failure':
      return messages.failure
  }
}

function statusTestId(testId: string | undefined): string | undefined {
  return testId !== undefined ? `${testId}-copy-status` : undefined
}
