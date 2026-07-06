export interface CoinBurstParticle {
  id: number
  x: number
  y: number
  delay: number
}

export interface CoinBurstFanOptions {
  count: number
  startAngleDeg: number
  angleStepDeg: number
  baseDistance: number
  distanceStep: number
  distanceCycle: number
  yOffset: number
  delayStep: number
}

/** Builds deterministic fan trajectories for small coin burst celebrations. */
export function createCoinBurstFan({
  count,
  startAngleDeg,
  angleStepDeg,
  baseDistance,
  distanceStep,
  distanceCycle,
  yOffset,
  delayStep,
}: CoinBurstFanOptions): CoinBurstParticle[] {
  return Array.from({ length: count }, (_, index) => {
    const angle = (startAngleDeg + index * angleStepDeg) * (Math.PI / 180)
    const distance = baseDistance + (index % distanceCycle) * distanceStep
    return {
      id: index,
      x: Math.cos(angle) * distance,
      y: Math.sin(angle) * distance - yOffset,
      delay: index * delayStep,
    }
  })
}
