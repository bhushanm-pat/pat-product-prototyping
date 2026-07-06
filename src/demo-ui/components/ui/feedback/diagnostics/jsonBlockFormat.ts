/** Formats diagnostic JSON blocks without throwing on non-serializable values. */
export function formatJsonBlockValue(value: unknown): string {
  if (typeof value === 'string') return value

  try {
    const serialized = JSON.stringify(value, null, 2) as string | undefined
    if (serialized !== undefined) return serialized
  } catch {
    return formatUnserializableValue(value)
  }

  return formatUnserializableValue(value)
}

function formatUnserializableValue(value: unknown): string {
  if (value === undefined) return 'undefined'
  if (typeof value === 'bigint') return `${value.toString()}n`
  if (typeof value === 'symbol') return value.toString()
  if (typeof value === 'function') return '[Function]'

  return '[Unserializable value]'
}
