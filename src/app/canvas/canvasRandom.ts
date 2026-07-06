export type RngFunction = () => number

let canvasNodeIdCounter = 0

/** Resets deterministic canvas fallback IDs for isolated tests. */
export function resetCanvasNodeIdCounter(): void {
  canvasNodeIdCounter = 0
}

function normalizeRange(args: [number] | [number, number]): { min: number; max: number } {
  return args.length === 2 ? { min: args[0], max: args[1] } : { min: 0, max: args[0] }
}

/** Returns an integer in the inclusive range used by the canvas wheel port. */
export function getRandomIntInclusive(...args: [number] | [number, number]): number {
  return getRandomIntInclusiveWithRng(Math.random, ...args)
}

/** Returns an integer in the inclusive range using an injected random source. */
export function getRandomIntInclusiveWithRng(rng: RngFunction, ...args: [number] | [number, number]): number {
  const { min, max } = normalizeRange(args)
  const minCeiled = Math.ceil(min)
  const maxFloored = Math.floor(max)

  return Math.floor(rng() * (maxFloored - minCeiled + 1) + minCeiled)
}

/** Returns a float in the range used by the canvas wheel port. */
export function getRandomFloatInclusive(...args: [number] | [number, number]): number {
  return getRandomFloatInclusiveWithRng(Math.random, ...args)
}

/** Returns a float in the range using an injected random source. */
export function getRandomFloatInclusiveWithRng(rng: RngFunction, ...args: [number] | [number, number]): number {
  const { min, max } = normalizeRange(args)
  return rng() * (max - min) + min
}

/** Creates a deterministic fallback ID for canvas nodes without an existing id. */
export function createCanvasNodeId(): string {
  canvasNodeIdCounter += 1
  return `canvas-${String(canvasNodeIdCounter)}`
}
