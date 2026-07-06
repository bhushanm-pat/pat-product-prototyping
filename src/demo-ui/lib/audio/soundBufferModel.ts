export type RngFunction = () => number

export type EnvelopeFunction = (progress: number) => number

/** Creates one centered noise sample scaled by an envelope value. */
export function createNoiseSample(envelope: number, rng: RngFunction = Math.random): number {
  return (rng() * 2 - 1) * envelope
}

/** Fills an audio buffer with envelope-shaped white noise. */
export function fillNoiseBuffer(data: Float32Array, getEnvelope: EnvelopeFunction, rng?: RngFunction): void {
  const sampleCount = data.length

  for (let i = 0; i < sampleCount; i++) {
    const progress = i / sampleCount
    data[i] = createNoiseSample(getEnvelope(progress), rng)
  }
}
