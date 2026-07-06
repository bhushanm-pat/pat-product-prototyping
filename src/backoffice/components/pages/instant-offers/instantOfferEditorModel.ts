interface MockUuidOptions {
  now?: () => number
  randomUUID?: (() => string) | null
  sequence?: number
}

let fallbackUuidCounter = 0

function toNonNegativeBigInt(value: number): bigint {
  return BigInt(Math.max(0, Math.trunc(value)))
}

function toHex(value: bigint, length: number): string {
  return value.toString(16).padStart(length, '0').slice(-length)
}

/** Mock UUID generation; the real backend creates this Java UUID on first save. */
export function generateMockUuid(options: MockUuidOptions = {}): string {
  const randomUUID = 'randomUUID' in options ? options.randomUUID : globalThis.crypto.randomUUID.bind(globalThis.crypto)
  if (typeof randomUUID === 'function') return randomUUID()

  const now = toNonNegativeBigInt((options.now ?? Date.now)())
  const sequence = toNonNegativeBigInt(options.sequence ?? (fallbackUuidCounter += 1))
  const mixed = (now << 16n) ^ sequence
  const variantPrefix = (8n + (sequence & 3n)).toString(16)

  return [
    toHex(mixed, 8),
    toHex(mixed >> 32n, 4),
    `4${toHex(mixed >> 48n, 3)}`,
    `${variantPrefix}${toHex(sequence, 3)}`,
    toHex((mixed << 8n) ^ sequence, 12),
  ].join('-')
}
