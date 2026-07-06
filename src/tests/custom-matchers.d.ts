export interface CustomMatchers<R = unknown> {
  /** Asserts window.open was called with the URL in a secure new tab (_blank + noopener,noreferrer). */
  toHaveOpenedSecureTab(expectedUrl: string): R
}

declare module 'vitest' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface Assertion<T = unknown> extends CustomMatchers<T> {}
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface AsymmetricMatchersContaining extends CustomMatchers {}
}
