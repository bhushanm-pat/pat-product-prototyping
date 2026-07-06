import { useDemoUiStateSnapshot } from '@/demo-ui/components/diagnostics/useDemoUiStateSnapshot'

/** Renders a hidden JSON state mirror for browser tests and presentation diagnostics. */
export function DemoUiStateMirror() {
  const snapshot = useDemoUiStateSnapshot()
  const snapshotJson = JSON.stringify(snapshot)

  return (
    <output aria-hidden='true' className='sr-only' data-demo-ui-state={snapshotJson} data-testid='demo-ui-state-mirror'>
      {snapshotJson}
    </output>
  )
}
