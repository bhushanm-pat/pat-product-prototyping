/**
 * Button Component Tests
 *
 * Tests actual behavior: click handling, disabled/loading states, icons.
 */

import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { LazyMotion, domAnimation } from 'motion/react'
import { Button } from './Button'

const MotionWrapper = ({ children }: { children: React.ReactNode }) => (
  <LazyMotion features={domAnimation}>{children}</LazyMotion>
)

const renderButton = (props: React.ComponentProps<typeof Button> = {}) => {
  return render(
    <MotionWrapper>
      <Button {...props} />
    </MotionWrapper>,
  )
}

describe('Button', () => {
  describe('click handling', () => {
    it('calls onClick handler when clicked', () => {
      const handleClick = vi.fn()
      renderButton({ onClick: handleClick, children: 'Clickable' })
      fireEvent.click(screen.getByRole('button'))
      expect(handleClick).toHaveBeenCalledTimes(1)
    })
  })

  describe('disabled state', () => {
    it('sets disabled attribute when disabled prop is true', () => {
      renderButton({ disabled: true, children: 'Disabled' })
      expect(screen.getByRole('button')).toBeDisabled()
    })

    it('does not trigger onClick when disabled', () => {
      const handleClick = vi.fn()
      renderButton({ disabled: true, onClick: handleClick, children: 'Disabled' })
      fireEvent.click(screen.getByRole('button'))
      expect(handleClick).not.toHaveBeenCalled()
    })
  })

  describe('loading state', () => {
    it('shows loading spinner when isLoading is true', () => {
      renderButton({ isLoading: true, children: 'Loading' })
      const button = screen.getByRole('button')
      // Loading state disables the button and renders a spinner SVG inside
      expect(button).toBeDisabled()
      expect(button.innerHTML).toContain('animate-spin')
    })

    it('disables button when isLoading is true', () => {
      renderButton({ isLoading: true, children: 'Loading' })
      expect(screen.getByRole('button')).toBeDisabled()
    })

    it('hides left icon when loading', () => {
      const LeftIcon = () => <span data-testid='left-icon'>Icon</span>
      renderButton({ isLoading: true, leftIcon: <LeftIcon />, children: 'Loading' })
      expect(screen.queryByTestId('left-icon')).not.toBeInTheDocument()
    })

    it('hides right icon when loading', () => {
      const RightIcon = () => <span data-testid='right-icon'>R</span>
      renderButton({ isLoading: true, rightIcon: <RightIcon />, children: 'Loading' })
      expect(screen.queryByTestId('right-icon')).not.toBeInTheDocument()
    })
  })

  describe('icons', () => {
    it('renders both left and right icons simultaneously', () => {
      const LeftIcon = () => <span data-testid='left-icon'>L</span>
      const RightIcon = () => <span data-testid='right-icon'>R</span>
      renderButton({
        leftIcon: <LeftIcon />,
        rightIcon: <RightIcon />,
        children: 'Both Icons',
      })

      expect(screen.getByTestId('left-icon')).toBeInTheDocument()
      expect(screen.getByTestId('right-icon')).toBeInTheDocument()
    })
  })

  describe('button type', () => {
    it('allows setting type to submit for form contexts', () => {
      renderButton({ type: 'submit', children: 'Submit' })
      expect(screen.getByRole('button')).toHaveAttribute('type', 'submit')
    })
  })

  describe('combined states', () => {
    it('does not trigger onClick when loading (implicit disabled)', () => {
      const handleClick = vi.fn()
      renderButton({ isLoading: true, onClick: handleClick, children: 'Loading' })
      fireEvent.click(screen.getByRole('button'))
      expect(handleClick).not.toHaveBeenCalled()
    })

    it('renders children text even when loading', () => {
      renderButton({ isLoading: true, children: 'Submit' })
      expect(screen.getByText('Submit')).toBeInTheDocument()
    })
  })
})
