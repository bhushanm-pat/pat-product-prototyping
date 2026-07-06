/**
 * Theme Form Extra Panels
 *
 * Additional tab panels for the lottery theme editor:
 * tickets, countdown, meta, modal, particles.
 * Extracted from ThemeFormPanels to stay under line limits.
 */

import React from 'react'
import { TabPanel } from '@/backoffice/components/pages/shared/TabPanel'
import type { ThemeFormData } from './themeFormHelpers'
import { SectionHeader, UrlInputWithPreview } from './ThemeFormPanels'

interface ExtraPanelsProps {
  activeTab: string
  formData: ThemeFormData
  updateField: <K extends keyof ThemeFormData>(key: K, value: ThemeFormData[K]) => void
  errors: Record<string, string>
}

/** Tickets tab panel */
export const TicketsPanel: React.FC<ExtraPanelsProps> = ({ activeTab, formData, updateField }) => (
  <TabPanel id='tickets' activeId={activeTab}>
    <div className='p-6 flex flex-col gap-6'>
      <SectionHeader title='Ticket Panel Assets' description='Backgrounds for ticket display panels' />
      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        <UrlInputWithPreview
          label='Normal Ticket Background'
          value={formData.ticketsNormalBgUrl}
          onChange={(v) => {
            updateField('ticketsNormalBgUrl', v)
          }}
        />
        <UrlInputWithPreview
          label='Normal Ticket Compact Background'
          value={formData.ticketsNormalCompactBgUrl}
          onChange={(v) => {
            updateField('ticketsNormalCompactBgUrl', v)
          }}
        />
        <UrlInputWithPreview
          label='Golden Ticket Background'
          value={formData.ticketsGoldenBgUrl}
          onChange={(v) => {
            updateField('ticketsGoldenBgUrl', v)
          }}
        />
        <UrlInputWithPreview
          label='Golden Ticket Compact Background'
          value={formData.ticketsGoldenCompactBgUrl}
          onChange={(v) => {
            updateField('ticketsGoldenCompactBgUrl', v)
          }}
        />
      </div>
    </div>
  </TabPanel>
)

/** Countdown glyph tab panel */
export const CountdownPanel: React.FC<ExtraPanelsProps> = ({ activeTab, formData, updateField }) => (
  <TabPanel id='countdown' activeId={activeTab}>
    <div className='p-6 flex flex-col gap-6'>
      <SectionHeader title='Countdown Glyph Assets' description='Individual digit images for countdown timer' />
      <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => (
          <UrlInputWithPreview
            key={digit}
            label={`Digit ${String(digit)}`}
            value={formData[`countdownGlyph${String(digit)}Url` as keyof ThemeFormData] as string}
            onChange={(v) => {
              updateField(`countdownGlyph${String(digit)}Url` as keyof ThemeFormData, v)
            }}
            compact
          />
        ))}
        <UrlInputWithPreview
          label='Colon (:)'
          value={formData.countdownGlyphColonUrl}
          onChange={(v) => {
            updateField('countdownGlyphColonUrl', v)
          }}
          compact
        />
      </div>
    </div>
  </TabPanel>
)

/** Meta assets tab panel */
export const MetaPanel: React.FC<ExtraPanelsProps> = ({ activeTab, formData, updateField }) => (
  <TabPanel id='meta' activeId={activeTab}>
    <div className='p-6 flex flex-col gap-6'>
      <SectionHeader title='Reward Type Icons' />
      <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
        <UrlInputWithPreview
          label='SC Coin Icon'
          value={formData.metaScUrl}
          onChange={(v) => {
            updateField('metaScUrl', v)
          }}
        />
        <UrlInputWithPreview
          label='GC Coin Icon'
          value={formData.metaGcUrl}
          onChange={(v) => {
            updateField('metaGcUrl', v)
          }}
        />
        <UrlInputWithPreview
          label='Free Spins Icon'
          value={formData.metaFreespinsUrl}
          onChange={(v) => {
            updateField('metaFreespinsUrl', v)
          }}
        />
      </div>

      <SectionHeader title='UI Elements' />
      <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
        <UrlInputWithPreview
          label='Prize Item Background'
          value={formData.prizeitemBgUrl}
          onChange={(v) => {
            updateField('prizeitemBgUrl', v)
          }}
        />
        <UrlInputWithPreview
          label='Close Button'
          value={formData.closeUrl}
          onChange={(v) => {
            updateField('closeUrl', v)
          }}
        />
        <UrlInputWithPreview
          label='Help Button'
          value={formData.helpUrl}
          onChange={(v) => {
            updateField('helpUrl', v)
          }}
        />
      </div>
    </div>
  </TabPanel>
)

/** Modal 9-slice tab panel */
export const ModalPanel: React.FC<ExtraPanelsProps> = ({ activeTab, formData, updateField }) => (
  <TabPanel id='modal' activeId={activeTab}>
    <div className='p-6 flex flex-col gap-6'>
      <SectionHeader title='Standard Modal 9-Slice Assets' description='Nine-slice images for modal borders' />
      <div className='grid grid-cols-3 gap-4'>
        <UrlInputWithPreview
          label='Top Left'
          value={formData.modalTlUrl}
          onChange={(v) => {
            updateField('modalTlUrl', v)
          }}
          compact
        />
        <UrlInputWithPreview
          label='Top'
          value={formData.modalTUrl}
          onChange={(v) => {
            updateField('modalTUrl', v)
          }}
          compact
        />
        <UrlInputWithPreview
          label='Top Right'
          value={formData.modalTrUrl}
          onChange={(v) => {
            updateField('modalTrUrl', v)
          }}
          compact
        />
        <UrlInputWithPreview
          label='Left'
          value={formData.modalLUrl}
          onChange={(v) => {
            updateField('modalLUrl', v)
          }}
          compact
        />
        <UrlInputWithPreview
          label='Center'
          value={formData.modalCUrl}
          onChange={(v) => {
            updateField('modalCUrl', v)
          }}
          compact
        />
        <UrlInputWithPreview
          label='Right'
          value={formData.modalRUrl}
          onChange={(v) => {
            updateField('modalRUrl', v)
          }}
          compact
        />
        <UrlInputWithPreview
          label='Bottom Left'
          value={formData.modalBlUrl}
          onChange={(v) => {
            updateField('modalBlUrl', v)
          }}
          compact
        />
        <UrlInputWithPreview
          label='Bottom'
          value={formData.modalBUrl}
          onChange={(v) => {
            updateField('modalBUrl', v)
          }}
          compact
        />
        <UrlInputWithPreview
          label='Bottom Right'
          value={formData.modalBrUrl}
          onChange={(v) => {
            updateField('modalBrUrl', v)
          }}
          compact
        />
      </div>
      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        <UrlInputWithPreview
          label='Modal Close Button'
          value={formData.modalCloseUrl}
          onChange={(v) => {
            updateField('modalCloseUrl', v)
          }}
        />
      </div>
    </div>
  </TabPanel>
)

/** Particles tab panel */
export const ParticlesPanel: React.FC<ExtraPanelsProps> = ({ activeTab, formData, updateField }) => (
  <TabPanel id='particles' activeId={activeTab}>
    <div className='p-6 flex flex-col gap-6'>
      <SectionHeader title='Particle Assets' description='Images used for confetti/celebration animations' />
      <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
        <UrlInputWithPreview
          label='Particle 1'
          value={formData.particle1Url}
          onChange={(v) => {
            updateField('particle1Url', v)
          }}
        />
        <UrlInputWithPreview
          label='Particle 2'
          value={formData.particle2Url}
          onChange={(v) => {
            updateField('particle2Url', v)
          }}
        />
        <UrlInputWithPreview
          label='Particle 3'
          value={formData.particle3Url}
          onChange={(v) => {
            updateField('particle3Url', v)
          }}
        />
      </div>
    </div>
  </TabPanel>
)
