/**
 * Input Component Tests
 *
 * Tests actual behavior: error/success states, focus/change handlers, label behavior.
 */

import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { Input } from './Input'

describe('Input', () => {
  describe('error state', () => {
    it('displays error message', () => {
      render(<Input error='Invalid email address' />)
      expect(screen.getByText('Invalid email address')).toBeInTheDocument()
    })

    it('sets aria-invalid when error is present', () => {
      render(<Input error='Error' data-testid='input' />)
      expect(screen.getByTestId('input')).toHaveAttribute('aria-invalid', 'true')
    })

    it('error message has role=alert', () => {
      render(<Input error='Error message' />)
      expect(screen.getByRole('alert')).toHaveTextContent('Error message')
    })
  })

  describe('helper text', () => {
    it('displays helper text when provided', () => {
      render(<Input helperText='Enter a valid email' />)
      expect(screen.getByText('Enter a valid email')).toBeInTheDocument()
    })

    it('hides helper text when error is present', () => {
      render(<Input helperText='Helper' error='Error' />)
      expect(screen.queryByText('Helper')).not.toBeInTheDocument()
      expect(screen.getByText('Error')).toBeInTheDocument()
    })
  })

  describe('disabled state', () => {
    it('applies disabled attribute', () => {
      render(<Input disabled data-testid='input' />)
      expect(screen.getByTestId('input')).toBeDisabled()
    })
  })

  describe('focus behavior', () => {
    it('calls onFocus when focused', () => {
      const onFocus = vi.fn()
      render(<Input onFocus={onFocus} data-testid='input' />)
      fireEvent.focus(screen.getByTestId('input'))
      expect(onFocus).toHaveBeenCalledTimes(1)
    })

    it('calls onBlur when blurred', () => {
      const onBlur = vi.fn()
      render(<Input onBlur={onBlur} data-testid='input' />)
      const input = screen.getByTestId('input')
      fireEvent.focus(input)
      fireEvent.blur(input)
      expect(onBlur).toHaveBeenCalledTimes(1)
    })
  })

  describe('change behavior', () => {
    it('calls onChange when value changes', () => {
      const onChange = vi.fn()
      render(<Input onChange={onChange} data-testid='input' />)
      fireEvent.change(screen.getByTestId('input'), { target: { value: 'test' } })
      expect(onChange).toHaveBeenCalledTimes(1)
    })
  })

  describe('floating label', () => {
    it('moves label up when input has value and loses focus', () => {
      render(<Input label='Name' data-testid='input' />)
      const input = screen.getByTestId('input')

      fireEvent.change(input, { target: { value: 'John' } })
      fireEvent.blur(input)

      const label = screen.getByText('Name')
      expect(label).toHaveClass('-top-5')
    })
  })
})
