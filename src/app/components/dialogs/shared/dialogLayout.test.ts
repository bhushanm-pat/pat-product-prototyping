import { describe, expect, it } from 'vitest'
import { calculateWidthFitScale } from '@/app/components/dialogs/shared/dialogLayout'

describe('dialogLayout', () => {
  it('calculates rendered dimensions from target width', () => {
    expect(calculateWidthFitScale({ width: 400, height: 900 }, { width: 200, height: 100 })).toEqual({
      scale: 0.5,
      scaledWidth: 200,
      scaledHeight: 450,
    })
  })
})
