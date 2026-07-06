import { act, fireEvent, render, screen } from '@testing-library/react'
import { LazyMotion, domAnimation } from 'motion/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { ACHAddBankAccountDialog } from '@/app/components/profile/PaymentSection/ACHAddBankAccountDialog'
import { AddBankAccountDialog } from '@/app/components/profile/PaymentSection/AddBankAccountDialog'
import { nth } from '@/tests/setup'

const OTP_VERIFICATION_DELAY_MS = 1000
const BANK_LOGIN_TIMEOUT_MS = 4000
const ACH_SUBMIT_DELAY_MS = 2000

function renderWithMotion(ui: React.ReactNode) {
  return render(<LazyMotion features={domAnimation}>{ui}</LazyMotion>)
}

describe('bank account dialog timers', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('does not call AeroSync success callback after close during bank login', () => {
    const onClose = vi.fn()
    const onSuccess = vi.fn()
    renderWithMotion(<AddBankAccountDialog isOpen onClose={onClose} onSuccess={onSuccess} />)

    fireEvent.change(screen.getByPlaceholderText('(555) 555-5555'), { target: { value: '5555555555' } })
    fireEvent.click(screen.getByTestId('add-bank-account-dialog-phone-submit'))
    act(() => {
      vi.advanceTimersByTime(OTP_VERIFICATION_DELAY_MS)
    })

    fireEvent.change(screen.getByPlaceholderText('000000'), { target: { value: '123456' } })
    fireEvent.click(screen.getByTestId('add-bank-account-dialog-otp-submit'))
    act(() => {
      vi.advanceTimersByTime(OTP_VERIFICATION_DELAY_MS)
    })

    fireEvent.click(nth(screen.getAllByTestId('add-bank-account-dialog-bank-select'), 0))
    fireEvent.click(screen.getByTestId('add-bank-account-dialog-bank-login'))
    fireEvent.click(screen.getByTestId('add-bank-account-dialog-close'))
    act(() => {
      vi.advanceTimersByTime(BANK_LOGIN_TIMEOUT_MS)
    })

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onSuccess).not.toHaveBeenCalled()
  })

  it('does not call ACH success callback after close during submit', () => {
    const onClose = vi.fn()
    const onSuccess = vi.fn()
    renderWithMotion(<ACHAddBankAccountDialog isOpen onClose={onClose} onSuccess={onSuccess} />)

    fireEvent.change(screen.getByPlaceholderText('John Doe'), { target: { value: 'Jane Doe' } })
    fireEvent.change(screen.getByPlaceholderText('123456789'), { target: { value: '021000021' } })
    fireEvent.change(screen.getByPlaceholderText('Enter account number'), { target: { value: '1234567890' } })
    fireEvent.change(screen.getByPlaceholderText('Re-enter account number'), { target: { value: '1234567890' } })
    fireEvent.click(screen.getByTestId('achadd-bank-account-dialog-submit'))
    fireEvent.click(screen.getByTestId('achadd-bank-account-dialog-close'))
    act(() => {
      vi.advanceTimersByTime(ACH_SUBMIT_DELAY_MS)
    })

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onSuccess).not.toHaveBeenCalled()
  })
})
