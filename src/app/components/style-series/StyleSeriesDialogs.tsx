import { StyleSeriesDialog } from './StyleSeriesDialog'
import { StyleSeriesResultsSheet } from './StyleSeriesResultsSheet'

/**
 * Global host for Style Series overlays (week dialog + settlement ceremony).
 * Self-contained: reads its own store; mounted from GlobalDialogs so the
 * inbox and game-page ticker can open these from any route.
 */
export function StyleSeriesDialogs() {
  return (
    <>
      <StyleSeriesDialog />
      <StyleSeriesResultsSheet />
    </>
  )
}
