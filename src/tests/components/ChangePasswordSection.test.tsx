import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { ChangePasswordSection } from '@/app/components/profile/ChangePasswordSection/ChangePasswordSection'

function fillPasswordForm(values: { oldPassword: string; newPassword: string; confirmPassword: string }) {
  fireEvent.change(screen.getByPlaceholderText('Old Password'), { target: { value: values.oldPassword } })
  fireEvent.change(screen.getByPlaceholderText('New Password'), { target: { value: values.newPassword } })
  fireEvent.change(screen.getByPlaceholderText('Confirm New Password'), {
    target: { value: values.confirmPassword },
  })
}

describe('ChangePasswordSection', () => {
  it('uses a caller-provided form test id when present', () => {
    render(<ChangePasswordSection data-testid='custom-change-password' onSubmit={async () => Promise.resolve()} />)

    expect(screen.getByTestId('custom-change-password')).toBeInTheDocument()
  })

  it('submits valid password changes and resets the form', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)

    render(<ChangePasswordSection onSubmit={onSubmit} />)
    fillPasswordForm({
      oldPassword: 'old-pass-1',
      newPassword: 'new-pass-1',
      confirmPassword: 'new-pass-1',
    })

    fireEvent.click(screen.getByRole('button', { name: 'Update Password' }))

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith('old-pass-1', 'new-pass-1')
    })
    expect(screen.getByPlaceholderText('Old Password')).toHaveValue('')
    expect(screen.getByPlaceholderText('New Password')).toHaveValue('')
    expect(screen.getByPlaceholderText('Confirm New Password')).toHaveValue('')
  })

  it('blocks submission when confirmation does not match', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)

    render(<ChangePasswordSection onSubmit={onSubmit} />)
    fillPasswordForm({
      oldPassword: 'old-pass-1',
      newPassword: 'new-pass-1',
      confirmPassword: 'different-pass',
    })

    fireEvent.click(screen.getByRole('button', { name: 'Update Password' }))

    expect(await screen.findByText('Passwords do not match')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })
})
