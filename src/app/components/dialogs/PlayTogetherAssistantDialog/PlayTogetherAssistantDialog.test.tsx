import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { PlayTogetherAssistantDialog } from './PlayTogetherAssistantDialog'

const useDialogAnimationMock = vi.fn(() => ({
  containerVariants: {
    hidden: {},
    visible: {},
  },
  layer1Variants: {
    hidden: {},
    visible: {},
  },
  layer2Variants: {
    hidden: {},
    visible: {},
  },
}))

vi.mock('@/app/providers')

vi.mock('@/app/hooks/useDialogAnimation', () => ({
  useDialogAnimation: (animationType: string) => useDialogAnimationMock(animationType),
}))

vi.mock('@/app/data/mockPlayTogetherData', () => ({
  getGameCoverage: () => null,
  searchGamesWithCoverage: () => [],
  getTopPlayTogetherGames: () => [],
}))

describe('PlayTogetherAssistantDialog', () => {
  it('passes animationType to useDialogAnimation', () => {
    render(
      <MemoryRouter>
        <PlayTogetherAssistantDialog isOpen={true} onClose={() => {}} animationType={'stagger-inview'} />
      </MemoryRouter>,
    )

    expect(useDialogAnimationMock).toHaveBeenCalledWith('stagger-inview')
    expect(screen.getByText('Play Together Assistant')).toBeInTheDocument()
  })

  it('defaults animationType to "none" when not specified', () => {
    render(
      <MemoryRouter>
        <PlayTogetherAssistantDialog isOpen={true} onClose={() => {}} />
      </MemoryRouter>,
    )

    expect(useDialogAnimationMock).toHaveBeenCalledWith('none')
  })

  it('does not render content when isOpen is false', () => {
    render(
      <MemoryRouter>
        <PlayTogetherAssistantDialog isOpen={false} onClose={() => {}} />
      </MemoryRouter>,
    )

    expect(screen.queryByText('Play Together Assistant')).not.toBeInTheDocument()
  })
})
