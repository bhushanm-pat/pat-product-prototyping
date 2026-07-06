import { useDemoUiStateSnapshot } from '@/demo-ui/components/diagnostics/useDemoUiStateSnapshot'
import { CopyableJsonBlock } from '@/demo-ui/components/ui/feedback/diagnostics/CopyableJsonBlock'
import { CopyInput } from '@/demo-ui/components/ui/forms/CopyInput'
import { Section } from '@/demo-ui/components/sections/Section'
import { createCurrentDemoShareUrl } from '@/demo-ui/lib/currentShareUrl'
import { createExperimentSummary } from '@/demo-ui/lib/experimentSummary'

/** Collapsed share/debug surface for copying reproducible demo state. */
export function DiagnosticsSection() {
  const snapshot = useDemoUiStateSnapshot()
  const currentUrl = createCurrentDemoShareUrl()
  const experimentSummary = createExperimentSummary(snapshot)

  return (
    <Section title='Share State' defaultOpen={false} data-testid='diagnostics-section'>
      <div className='space-y-3'>
        <CopyInput
          copyAriaLabel='Copy experiment summary'
          copySuccessMessage='Copied summary'
          copyTooltip='Copy experiment summary'
          data-testid='diagnostics-summary'
          label='Experiment Summary'
          value={experimentSummary}
        />
        <CopyInput
          copyAriaLabel='Copy share URL'
          copySuccessMessage='Copied URL'
          copyTooltip='Copy share URL'
          data-testid='diagnostics-url'
          label='Share URL'
          value={currentUrl}
        />
        <CopyableJsonBlock
          copyAriaLabel='Copy runtime state JSON'
          copySuccessMessage='Copied state'
          copyTooltip='Copy runtime state JSON'
          data-testid='diagnostics-state'
          label='Runtime State JSON'
          value={snapshot}
        />
      </div>
    </Section>
  )
}
