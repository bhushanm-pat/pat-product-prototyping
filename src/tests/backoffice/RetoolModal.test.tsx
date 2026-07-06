import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { Modal } from '@/backoffice/retool/shared/ui/primitives/Modal/Modal'
import styles from '@/backoffice/retool/shared/ui/primitives/Modal/Modal.module.css'

describe('Retool Modal primitive', () => {
  it('renders an icon-only dismiss control', () => {
    render(
      <Modal open onDismiss={vi.fn()} data-testid='retool-modal' title='Retool dialog'>
        Body
      </Modal>,
    )

    const closeButton = screen.getByTestId('retool-modal-close')

    expect(closeButton).toHaveAccessibleName('Close')
    expect(closeButton).not.toHaveTextContent('×')
    expect(closeButton).toHaveClass(styles.modalClose)
    expect(closeButton).not.toHaveAttribute('style')
  })
})
