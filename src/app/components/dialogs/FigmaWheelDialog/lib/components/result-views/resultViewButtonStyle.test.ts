import { describe, expect, it } from 'vitest'
import { getFallbackResultButtonStyle } from './resultViewButtonStyle'

describe('getFallbackResultButtonStyle', () => {
  it('uses theme tokens for fallback colors', () => {
    expect(getFallbackResultButtonStyle(1, 'default')).toMatchObject({
      background: 'var(--color-base-100)',
      color: 'var(--color-base-0)',
    })
  })

  it('scales button geometry and dims hover state', () => {
    expect(getFallbackResultButtonStyle(1.5, 'hover')).toMatchObject({
      borderRadius: '18px',
      fontSize: '21px',
      opacity: 0.92,
      padding: '15px 30px',
    })
  })
})
