import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { nth } from '@/tests/setup'
import { useUserAvatarStore } from '@/app/stores/features/useUserAvatarStore'
import { AvatarEdit } from './AvatarEdit'

describe('AvatarEdit', () => {
  beforeEach(() => {
    window.localStorage.clear()
    useUserAvatarStore.getState().resetAvatarState()
  })

  it('opens picker modal when avatar is clicked', () => {
    render(<AvatarEdit displayName='Owner' canUpload={false} />)

    fireEvent.click(screen.getByRole('button', { name: 'Edit avatar' }))

    expect(screen.getByText('Choose Avatar')).toBeInTheDocument()
  })

  it('hides upload action when upload permission is false', () => {
    render(<AvatarEdit displayName='Owner' canUpload={false} />)

    fireEvent.click(screen.getByRole('button', { name: 'Edit avatar' }))

    expect(screen.queryByRole('button', { name: 'Upload Avatar' })).not.toBeInTheDocument()
  })

  it('requires confirm action before changing active avatar', () => {
    render(<AvatarEdit displayName='Owner' canUpload={false} />)

    const initialAvatarId = useUserAvatarStore.getState().selectedAvatarId

    fireEvent.click(screen.getByRole('button', { name: 'Edit avatar' }))
    const avatarChoiceButtons = screen.getAllByRole('button', { name: /^Select .+ from /i })
    // At least 2 choices — click the second to test change flow
    fireEvent.click(nth(avatarChoiceButtons, 1))

    // Selection in modal should not update store until confirmation
    expect(useUserAvatarStore.getState().selectedAvatarId).toBe(initialAvatarId)

    fireEvent.click(screen.getByRole('button', { name: 'OK' }))
    expect(useUserAvatarStore.getState().selectedAvatarId).not.toBe(initialAvatarId)
  })
})
