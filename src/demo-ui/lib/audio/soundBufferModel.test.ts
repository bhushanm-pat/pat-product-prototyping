import { describe, expect, it } from 'vitest'
import { createNoiseSample, fillNoiseBuffer } from '@/demo-ui/lib/audio/soundBufferModel'

describe('soundBufferModel', () => {
  it('creates centered noise samples with an injected random source', () => {
    expect(createNoiseSample(0.5, () => 0)).toBe(-0.5)
    expect(createNoiseSample(0.5, () => 0.5)).toBe(0)
    expect(createNoiseSample(0.5, () => 1)).toBe(0.5)
  })

  it('fills buffers with progress-based envelopes', () => {
    const data = new Float32Array(4)

    fillNoiseBuffer(
      data,
      (progress) => progress,
      () => 0.75,
    )

    expect([...data]).toEqual([0, 0.125, 0.25, 0.375])
  })
})
