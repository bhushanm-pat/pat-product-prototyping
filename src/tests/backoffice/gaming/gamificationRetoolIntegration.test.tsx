import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { RetoolGamificationSuitePage } from '@/backoffice/retool/integration/RetoolFeatureHosts'
import type { FeatureView } from '@/backoffice/stores/boNavigationStore'

const GAMIFICATION_VIEWS: ReadonlyArray<{ view: FeatureView; title: string }> = [
  { view: 'GamificationAchievementsView', title: 'Achievement Configs' },
  { view: 'GamificationIdentityView', title: 'Profile Identity Configs' },
  { view: 'GamificationAudioView', title: 'Audio Event Configs' },
  { view: 'GamificationCollectionsView', title: 'Collection Link Configs' },
]

describe('Retool gamification suite integration', () => {
  it.each(GAMIFICATION_VIEWS)('renders $title through the shared Retool list chrome', ({ view, title }) => {
    render(<RetoolGamificationSuitePage view={view} />)

    expect(screen.getByTestId('gamification-configs-list')).toBeInTheDocument()
    expect(screen.getByTestId('gamification-configs-list-title')).toHaveTextContent(title)
    expect(screen.getByTestId('gamification-configs-list-add')).toHaveTextContent('+ New')
  })

  it('opens the shared editor from the add action', async () => {
    render(<RetoolGamificationSuitePage view='GamificationAchievementsView' />)

    fireEvent.click(screen.getByTestId('gamification-configs-list-add'))

    expect(await screen.findByTestId('gamification-config-editor')).toBeInTheDocument()
    expect(screen.getByTestId('gamification-config-name')).toHaveValue('')
  })

  it('opens the shared editor from the row edit action', async () => {
    render(<RetoolGamificationSuitePage view='GamificationAchievementsView' />)

    const row = await screen.findByRole('row', { name: /Trail Name/ })
    fireEvent.click(row)
    fireEvent.click(within(row).getByRole('button', { name: 'Edit' }))

    expect(await screen.findByTestId('gamification-config-editor')).toBeInTheDocument()

    const editor = screen.getByTestId('gamification-config-editor')
    expect(within(editor).getByRole('heading', { level: 1 })).toHaveAccessibleName(
      'Edit gamification config Trail Name',
    )
    expect(within(editor).getByTestId('gamification-config-name')).toHaveValue('Trail Name')
    expect(within(editor).getByTestId('gamification-config-code')).toHaveValue('identity.nickname')
    expect(within(editor).getByTestId('gamification-config-achievement-family')).toHaveValue('identity')
    expect(within(editor).getByTestId('gamification-config-achievement-visual-style')).toHaveValue('emblem')
    expect(within(editor).getByTestId('gamification-config-rule-key')).toHaveValue('nickname_set')
  })

  it('shows achievement rule and reward metadata in the shared editor', async () => {
    render(<RetoolGamificationSuitePage view='GamificationAchievementsView' />)

    const row = await screen.findByRole('row', { name: /Frontier Collector/ })
    fireEvent.click(row)
    fireEvent.click(within(row).getByRole('button', { name: 'Edit' }))

    const editor = await screen.findByTestId('gamification-config-editor')
    expect(within(editor).getByTestId('gamification-config-achievement-family')).toHaveValue('collections')
    expect(within(editor).getByTestId('gamification-config-achievement-visual-style')).toHaveValue('album')
    expect(within(editor).getByTestId('gamification-config-progress-kind')).toHaveValue('ratio')
    expect(within(editor).getByTestId('gamification-config-target')).toHaveValue(0.6)
    expect(within(editor).getByTestId('gamification-config-rule-key')).toHaveValue('collection_ratio')
    expect(within(editor).getByTestId('gamification-config-reward-type')).toHaveValue('card_pack')
    expect(within(editor).getByTestId('gamification-config-reward-code')).toHaveValue('gold')
    expect(within(editor).getByTestId('gamification-config-tier-summary')).toHaveValue(
      'Scout: 0.15; Collector: 0.35; Frontier Set: 0.6',
    )
  })

  it('uses configured avatar reward options for avatar achievements', async () => {
    render(<RetoolGamificationSuitePage view='GamificationAchievementsView' />)

    const row = await screen.findByRole('row', { name: /Trailblazer/ })
    fireEvent.click(row)
    fireEvent.click(within(row).getByRole('button', { name: 'Edit' }))

    const editor = await screen.findByTestId('gamification-config-editor')
    expect(within(editor).getByTestId('gamification-config-reward-type')).toHaveValue('avatar')
    expect(within(editor).getByTestId('gamification-config-reward-code')).toHaveValue('guy-grin-00001')
    expect(within(editor).getByRole('option', { name: 'Guy Grin' })).toBeInTheDocument()
  })

  it('uses configured avatar-frame reward options for frame achievements', async () => {
    render(<RetoolGamificationSuitePage view='GamificationAchievementsView' />)

    const row = await screen.findByRole('row', { name: /Gilded Frame/ })
    fireEvent.click(row)
    fireEvent.click(within(row).getByRole('button', { name: 'Edit' }))

    const editor = await screen.findByTestId('gamification-config-editor')
    expect(within(editor).getByTestId('gamification-config-reward-type')).toHaveValue('avatar_frame')
    expect(within(editor).getByTestId('gamification-config-reward-code')).toHaveValue('finisher')
    expect(within(editor).getByRole('option', { name: 'Series Champion' })).toBeInTheDocument()
  })

  it('shows routed gamification outputs in existing Retool rows', async () => {
    const { rerender } = render(<RetoolGamificationSuitePage view='GamificationAchievementsView' />)

    expect(await screen.findByRole('row', { name: /Gilded Frame/ })).toHaveTextContent(
      'Series Finisher frame (finisher)',
    )
    expect(screen.getByRole('row', { name: /Frontier Collector/ })).toHaveTextContent('Gold pack route (gold)')

    rerender(<RetoolGamificationSuitePage view='GamificationAudioView' />)
    expect(await screen.findByRole('row', { name: /Achievement unlock/ })).toHaveTextContent('Volume')

    rerender(<RetoolGamificationSuitePage view='GamificationCollectionsView' />)
    expect(await screen.findByRole('row', { name: /Pack reward route/ })).toHaveTextContent('Card pack queue')
  })

  it('uses system-specific editor labels for audio configs', async () => {
    render(<RetoolGamificationSuitePage view='GamificationAudioView' />)

    const row = await screen.findByRole('row', { name: /Shared CTA tap/ })
    fireEvent.click(row)
    fireEvent.click(within(row).getByRole('button', { name: 'Edit' }))

    const editor = await screen.findByTestId('gamification-config-editor')
    expect(within(editor).queryByTestId('gamification-config-achievement')).not.toBeInTheDocument()
    expect(within(editor).getByLabelText('Audio source')).toHaveValue('/audio/gamification/ui-cta.mp3')
    expect(within(editor).getByLabelText('Playback')).toHaveValue('Lazy loaded')
    expect(within(editor).getByText('Sound asset, playback behavior, and operator-facing notes.')).toBeInTheDocument()
  })
})
