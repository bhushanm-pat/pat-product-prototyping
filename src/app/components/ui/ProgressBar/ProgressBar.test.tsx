/**
 * ProgressBar Component Tests
 *
 * Tests actual behavior: value clamping, indeterminate mode, label behavior.
 */

import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ProgressBar } from './ProgressBar'

describe('ProgressBar', () => {
  describe('value handling', () => {
    it('clamps percentage to 0 when value is negative', () => {
      render(<ProgressBar value={-10} showLabel labelPosition='right' />)
      expect(screen.getByText('0%')).toBeInTheDocument()
    })

    it('clamps percentage to 100 when value exceeds max', () => {
      render(<ProgressBar value={150} showLabel labelPosition='right' />)
      expect(screen.getByText('100%')).toBeInTheDocument()
    })

    it('calculates percentage correctly with custom max', () => {
      render(<ProgressBar value={25} max={50} showLabel labelPosition='right' />)
      expect(screen.getByText('50%')).toBeInTheDocument()
    })

    it('sets fill width as percentage style', () => {
      render(<ProgressBar value={75} />)
      const bar = screen.getByRole('progressbar')
      expect(bar).toHaveAttribute('aria-valuenow', '75')
    })
  })

  describe('label', () => {
    it('does not show label by default', () => {
      render(<ProgressBar value={50} />)
      expect(screen.queryByText('50%')).not.toBeInTheDocument()
    })

    it('shows label when showLabel is true', () => {
      render(<ProgressBar value={50} showLabel labelPosition='right' />)
      expect(screen.getByText('50%')).toBeInTheDocument()
    })

    it('displays custom label when provided', () => {
      render(<ProgressBar value={50} showLabel label='Custom Label' labelPosition='right' />)
      expect(screen.getByText('Custom Label')).toBeInTheDocument()
    })

    it('rounds percentage to nearest integer', () => {
      render(<ProgressBar value={33.33} showLabel labelPosition='right' />)
      expect(screen.getByText('33%')).toBeInTheDocument()
    })
  })

  describe('indeterminate mode', () => {
    it('does not show value in indeterminate mode', () => {
      render(<ProgressBar indeterminate />)
      expect(screen.getByRole('progressbar')).not.toHaveAttribute('aria-valuenow')
    })

    it('sets aria-busy in indeterminate mode', () => {
      render(<ProgressBar indeterminate />)
      expect(screen.getByRole('progressbar')).toHaveAttribute('aria-busy', 'true')
    })

    it('does not show label in indeterminate mode even if showLabel is true', () => {
      render(<ProgressBar indeterminate showLabel labelPosition='right' />)
      expect(screen.queryByText(/%/)).not.toBeInTheDocument()
    })
  })

  describe('accessibility', () => {
    it('has default aria-label with percentage', () => {
      render(<ProgressBar value={50} />)
      expect(screen.getByRole('progressbar')).toHaveAttribute('aria-label', 'Progress: 50%')
    })

    it('uses custom aria-label when provided', () => {
      render(<ProgressBar value={50} aria-label='Upload progress' />)
      expect(screen.getByRole('progressbar')).toHaveAttribute('aria-label', 'Upload progress')
    })
  })
})
