type RngFunction = () => number
type NowFunction = () => number

export interface TimestampIdOptions {
  /** Clock source for deterministic tests. Defaults to Date.now. */
  now?: NowFunction
  /** Random source for deterministic tests. Defaults to Math.random. */
  rng?: RngFunction
  /** Number of random base-36 suffix characters. Defaults to 6. */
  suffixLength?: number
}

/**
 * Creates a timestamp-prefixed mock ID with a fixed-width random suffix.
 */
export function createTimestampId(prefix: string, options: TimestampIdOptions = {}): string {
  const { now = Date.now, rng = Math.random, suffixLength = 6 } = options
  const suffix = rng()
    .toString(36)
    .slice(2, 2 + suffixLength)
    .padEnd(suffixLength, '0')
  return `${prefix}-${String(now())}-${suffix}`
}
