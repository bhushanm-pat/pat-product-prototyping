/**
 * Returns a stable winning index for URL-opened wheel previews.
 */
export function getStableUrlWheelWinningIndex(theme: string, itemCount: number): number {
  if (itemCount <= 0) return 0

  let hash = 0
  for (let i = 0; i < theme.length; i += 1) {
    hash += theme.charCodeAt(i)
  }
  return hash % itemCount
}
