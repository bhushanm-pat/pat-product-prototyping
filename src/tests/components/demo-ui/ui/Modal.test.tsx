import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useState } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { ConfirmModal } from '@/demo-ui/components/ui/feedback/ConfirmModal'
import { Modal } from '@/demo-ui/components/ui/feedback/Modal'
import { InputModal } from '@/demo-ui/components/ui/forms/InputModal'

vi.mock('@/demo-ui/lib/audio/SoundManager', () => ({
  soundManager: {
    init: vi.fn(),
    isSoundEnabled: vi.fn(() => false),
    playClick: vi.fn(),
    playHover: vi.fn(),
    playSnap: vi.fn(),
    setSoundEnabled: vi.fn(),
  },
}))

beforeEach(() => {
  document.body.style.overflow = ''
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true,
    value(this: HTMLDialogElement) {
      this.setAttribute('open', '')
    },
  })
  Object.defineProperty(HTMLDialogElement.prototype, 'close', {
    configurable: true,
    value(this: HTMLDialogElement) {
      this.removeAttribute('open')
      this.dispatchEvent(new Event('close'))
    },
  })
})

function ModalHarness({ closeDisabled = false }: { closeDisabled?: boolean }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type='button'
        onClick={() => {
          setOpen(true)
        }}
      >
        Open modal
      </button>
      <Modal
        isOpen={open}
        closeDisabled={closeDisabled}
        onClose={() => {
          setOpen(false)
        }}
        title='Save scenario'
      >
        <button data-modal-initial-focus type='button'>
          First action
        </button>
        <button type='button'>Second action</button>
      </Modal>
    </>
  )
}

function UnmountingModalHarness() {
  const [mounted, setMounted] = useState(true)
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type='button'
        onClick={() => {
          setOpen(true)
        }}
      >
        Open modal
      </button>
      <button
        type='button'
        onClick={() => {
          setMounted(false)
        }}
      >
        Unmount modal
      </button>
      {mounted ? (
        <Modal
          isOpen={open}
          onClose={() => {
            setOpen(false)
          }}
          title='Unmounting modal'
        >
          <button data-modal-initial-focus type='button'>
            Inside modal
          </button>
        </Modal>
      ) : null}
    </>
  )
}

describe('Modal', () => {
  it('focuses the marked initial control and traps Tab within the dialog', async () => {
    render(<ModalHarness />)

    const opener = screen.getByRole('button', { name: 'Open modal' })
    opener.focus()
    fireEvent.click(opener)

    const dialog = screen.getByRole('dialog', { name: 'Save scenario' })
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'First action' })).toHaveFocus()
    })

    fireEvent.keyDown(dialog, { key: 'Tab' })
    expect(screen.getByRole('button', { name: 'Second action' })).toHaveFocus()

    fireEvent.keyDown(dialog, { key: 'Tab' })
    expect(screen.getByRole('button', { name: 'Close modal' })).toHaveFocus()
  })

  it('returns external focus to the open dialog', async () => {
    render(<ModalHarness />)

    const opener = screen.getByRole('button', { name: 'Open modal' })
    opener.focus()
    fireEvent.click(opener)

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'First action' })).toHaveFocus()
    })

    opener.focus()

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'First action' })).toHaveFocus()
    })
  })

  it('skips disabled initial-focus targets', async () => {
    render(
      <Modal isOpen onClose={vi.fn()} title='Disabled target'>
        <button data-modal-initial-focus disabled type='button'>
          Disabled action
        </button>
        <button data-modal-initial-focus type='button'>
          Enabled action
        </button>
      </Modal>,
    )

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Enabled action' })).toHaveFocus()
    })
  })

  it('restores focus to the opener after closing from props', async () => {
    render(<ModalHarness />)

    const opener = screen.getByRole('button', { name: 'Open modal' })
    opener.focus()
    fireEvent.click(opener)

    fireEvent.click(screen.getByRole('button', { name: 'Close modal' }))

    await waitFor(() => {
      expect(opener).toHaveFocus()
    })
  })

  it('restores focus to the opener when an open modal unmounts', async () => {
    render(<UnmountingModalHarness />)

    const opener = screen.getByRole('button', { name: 'Open modal' })
    opener.focus()
    fireEvent.click(opener)

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Inside modal' })).toHaveFocus()
    })

    fireEvent.click(screen.getByRole('button', { name: 'Unmount modal' }))

    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Unmounting modal' })).not.toBeInTheDocument()
      expect(opener).toHaveFocus()
    })
  })

  it('prevents native cancel close while closeDisabled is true', () => {
    render(<ModalHarness closeDisabled />)

    fireEvent.click(screen.getByRole('button', { name: 'Open modal' }))
    const dialog = screen.getByRole('dialog', { name: 'Save scenario' })
    const cancelEvent = new Event('cancel', { cancelable: true })

    fireEvent(dialog, cancelEvent)

    expect(cancelEvent.defaultPrevented).toBe(true)
    expect(screen.getByRole('dialog', { name: 'Save scenario' })).toBeInTheDocument()
  })

  it('keeps body scroll locked until all open modals close', () => {
    const { rerender } = render(
      <>
        <Modal isOpen onClose={vi.fn()} title='First modal'>
          First
        </Modal>
        <Modal isOpen onClose={vi.fn()} title='Second modal'>
          Second
        </Modal>
      </>,
    )

    expect(document.body.style.overflow).toBe('hidden')

    rerender(
      <>
        <Modal isOpen={false} onClose={vi.fn()} title='First modal'>
          First
        </Modal>
        <Modal isOpen onClose={vi.fn()} title='Second modal'>
          Second
        </Modal>
      </>,
    )

    expect(document.body.style.overflow).toBe('hidden')

    rerender(
      <>
        <Modal isOpen={false} onClose={vi.fn()} title='First modal'>
          First
        </Modal>
        <Modal isOpen={false} onClose={vi.fn()} title='Second modal'>
          Second
        </Modal>
      </>,
    )

    expect(document.body.style.overflow).toBe('')
  })

  it('focuses the safe cancel action first in confirm modals', async () => {
    render(
      <ConfirmModal
        isOpen
        isDestructive
        message='Delete this saved scenario?'
        onClose={vi.fn()}
        onConfirm={vi.fn()}
        title='Delete Scenario'
      />,
    )

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus()
    })
  })

  it('runs confirm callbacks once for rapid repeated confirm clicks', () => {
    const onClose = vi.fn()
    const onConfirm = vi.fn()

    render(
      <ConfirmModal
        isOpen
        message='Delete this saved scenario?'
        onClose={onClose}
        onConfirm={onConfirm}
        title='Delete Scenario'
      />,
    )

    const confirm = screen.getByRole('button', { name: 'Confirm' })
    fireEvent.click(confirm)
    fireEvent.click(confirm)

    expect(onConfirm).toHaveBeenCalledOnce()
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('focuses the text field first in input modals', async () => {
    render(<InputModal isOpen onClose={vi.fn()} onConfirm={vi.fn()} placeholder='My Scenario' title='Save Scenario' />)

    await waitFor(() => {
      expect(screen.getByRole('textbox', { name: 'Save Scenario' })).toHaveFocus()
    })
  })

  it('runs input modal confirm callbacks once for rapid repeated confirm clicks', () => {
    const onClose = vi.fn()
    const onConfirm = vi.fn()

    render(
      <InputModal initialValue='Demo setup' isOpen onClose={onClose} onConfirm={onConfirm} title='Save Scenario' />,
    )

    const confirm = screen.getByRole('button', { name: 'Confirm' })
    fireEvent.click(confirm)
    fireEvent.click(confirm)

    expect(onConfirm).toHaveBeenCalledOnce()
    expect(onConfirm).toHaveBeenCalledWith('Demo setup')
    expect(onClose).toHaveBeenCalledOnce()
  })
})
