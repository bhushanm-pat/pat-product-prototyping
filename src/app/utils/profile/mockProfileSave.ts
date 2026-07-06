export const MOCK_PROFILE_SAVE_DELAY_MS = 500

/**
 * Simulates the backend round trip used by mocked profile save actions.
 */
export function waitForMockProfileSave(delayMs: number = MOCK_PROFILE_SAVE_DELAY_MS): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, delayMs)
  })
}
