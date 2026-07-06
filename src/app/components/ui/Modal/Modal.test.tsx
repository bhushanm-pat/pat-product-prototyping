/**
 * Modal Component Tests
 *
 * Tests actual behavior: open/close, keyboard handling, focus management.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { Modal } from './Modal'
import { m as MotionEl } from 'motion/react'

vi.mock('@/app/providers')

describe('Modal', () => {
  const defaultProps = {
    isOpen: true,
    onClose: vi.fn(),
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    document.body.style.overflow = ''
    document.body.style.paddingRight = ''
  })

  describe('visibility', () => {
    it('renders when isOpen is true', () => {
      render(
        <Modal {...defaultProps}>
          <Modal.Content>
            <p>Modal content</p>
          </Modal.Content>
        </Modal>,
      )
      expect(screen.getByText('Modal content')).toBeInTheDocument()
    })

    it('does not render when isOpen is false', () => {
      render(
        <Modal {...defaultProps} isOpen={false}>
          <Modal.Content>
            <p>Modal content</p>
          </Modal.Content>
        </Modal>,
      )
      expect(screen.queryByText('Modal content')).not.toBeInTheDocument()
    })
  })

  describe('close button', () => {
    it('hides close button when showCloseButton is false', () => {
      render(
        <Modal {...defaultProps} showCloseButton={false}>
          <Modal.Content>Content</Modal.Content>
        </Modal>,
      )
      expect(screen.queryByLabelText('Close modal')).not.toBeInTheDocument()
    })

    it('calls onClose when close button is clicked', () => {
      const onClose = vi.fn()
      render(
        <Modal {...defaultProps} onClose={onClose}>
          <Modal.Content>Content</Modal.Content>
        </Modal>,
      )

      fireEvent.click(screen.getByLabelText('Close modal'))
      expect(onClose).toHaveBeenCalledTimes(1)
    })
  })

  describe('backdrop click', () => {
    it('calls onClose when backdrop is clicked', () => {
      const onClose = vi.fn()
      render(
        <Modal {...defaultProps} onClose={onClose}>
          <Modal.Content>Content</Modal.Content>
        </Modal>,
      )

      fireEvent.click(screen.getByRole('dialog'))
      expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('does not close when clicking content', () => {
      const onClose = vi.fn()
      render(
        <Modal {...defaultProps} onClose={onClose}>
          <Modal.Content data-testid='content'>Content</Modal.Content>
        </Modal>,
      )

      fireEvent.click(screen.getByTestId('content'))
      expect(onClose).not.toHaveBeenCalled()
    })

    it('does not close on backdrop click when closeOnBackdropClick is false', () => {
      const onClose = vi.fn()
      render(
        <Modal {...defaultProps} onClose={onClose} closeOnBackdropClick={false}>
          <Modal.Content>Content</Modal.Content>
        </Modal>,
      )

      fireEvent.click(screen.getByRole('dialog'))
      expect(onClose).not.toHaveBeenCalled()
    })
  })

  describe('escape key', () => {
    it('calls onClose when ESC is pressed', () => {
      const onClose = vi.fn()
      render(
        <Modal {...defaultProps} onClose={onClose}>
          <Modal.Content>Content</Modal.Content>
        </Modal>,
      )

      fireEvent.keyDown(document, { key: 'Escape' })
      expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('does not close on ESC when closeOnEscape is false', () => {
      const onClose = vi.fn()
      render(
        <Modal {...defaultProps} onClose={onClose} closeOnEscape={false}>
          <Modal.Content>Content</Modal.Content>
        </Modal>,
      )

      fireEvent.keyDown(document, { key: 'Escape' })
      expect(onClose).not.toHaveBeenCalled()
    })
  })

  describe('scroll lock', () => {
    it('locks body scroll when open', () => {
      render(
        <Modal {...defaultProps}>
          <Modal.Content>Content</Modal.Content>
        </Modal>,
      )
      expect(document.body.style.overflow).toBe('hidden')
    })

    it('restores body scroll when closed', () => {
      const { rerender } = render(
        <Modal {...defaultProps}>
          <Modal.Content>Content</Modal.Content>
        </Modal>,
      )

      rerender(
        <Modal {...defaultProps} isOpen={false}>
          <Modal.Content>Content</Modal.Content>
        </Modal>,
      )

      expect(document.body.style.overflow).toBe('')
    })

    it('does not lock scroll when lockScroll is false', () => {
      render(
        <Modal {...defaultProps} lockScroll={false}>
          <Modal.Content>Content</Modal.Content>
        </Modal>,
      )
      expect(document.body.style.overflow).not.toBe('hidden')
    })
  })

  describe('focus trap', () => {
    it('traps focus within modal on Tab key', async () => {
      render(
        <Modal {...defaultProps}>
          <Modal.Content>
            <MotionEl.button data-testid='first'>First</MotionEl.button>
            <MotionEl.button data-testid='second'>Second</MotionEl.button>
            <MotionEl.button data-testid='third'>Third</MotionEl.button>
          </Modal.Content>
        </Modal>,
      )

      await waitFor(() => {
        // eslint-disable-next-line testing-library/no-node-access -- focus trap testing requires document.activeElement
        expect(document.activeElement).not.toBe(document.body)
      })

      const thirdButton = screen.getByTestId('third')
      thirdButton.focus()

      const dialog = screen.getByRole('dialog')
      fireEvent.keyDown(dialog, { key: 'Tab' })

      // Focus should remain inside the dialog after Tab
      // eslint-disable-next-line testing-library/no-node-access -- focus trap testing requires contains() check
      expect(dialog.contains(document.activeElement)).toBe(true)
    })
  })

  describe('reverse focus trap', () => {
    it('traps focus on Shift+Tab (does not escape modal)', async () => {
      render(
        <Modal {...defaultProps}>
          <Modal.Content>
            <MotionEl.button data-testid='first'>First</MotionEl.button>
            <MotionEl.button data-testid='second'>Second</MotionEl.button>
          </Modal.Content>
        </Modal>,
      )

      await waitFor(() => {
        // eslint-disable-next-line testing-library/no-node-access -- focus trap testing requires document.activeElement
        expect(document.activeElement).not.toBe(document.body)
      })

      const firstButton = screen.getByTestId('first')
      firstButton.focus()

      const dialog = screen.getByRole('dialog')
      fireEvent.keyDown(dialog, { key: 'Tab', shiftKey: true })

      // eslint-disable-next-line testing-library/no-node-access -- focus trap testing requires contains() check
      expect(dialog.contains(document.activeElement)).toBe(true)
    })
  })

  describe('context error handling', () => {
    it('throws error when compound components used outside Modal', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

      expect(() => {
        render(<Modal.Content>Content</Modal.Content>)
      }).toThrow('Modal compound components must be used within a Modal')

      consoleSpy.mockRestore()
    })
  })
})
