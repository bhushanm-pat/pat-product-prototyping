/** True when a validation field carries a concrete, non-empty message. */
export function isPresentMessage(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0
}

/** True when any value in a message collection is present. */
export function hasPresentMessages(messages: Iterable<unknown>): boolean {
  for (const message of messages) {
    if (isPresentMessage(message)) return true
  }
  return false
}

/** True when any selected field on an error object carries a message. */
export function hasPresentMessageInFields<T extends object>(errors: T, keys: readonly (keyof T)[]): boolean {
  for (const key of keys) {
    if (isPresentMessage(errors[key])) return true
  }
  return false
}
