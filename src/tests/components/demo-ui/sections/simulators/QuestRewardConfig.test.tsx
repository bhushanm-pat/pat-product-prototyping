import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { BonusRewardConfig } from '@/demo-ui/components/sections/questline-simulator/BonusRewardConfig'
import { QuestConfigItem } from '@/demo-ui/components/sections/questline-simulator/QuestConfigItem'

vi.mock('@/demo-ui/lib/audio/SoundManager', () => ({
  soundManager: {
    playClick: vi.fn(),
    playHover: vi.fn(),
    playSnap: vi.fn(),
    init: vi.fn(),
    setSoundEnabled: vi.fn(),
    isSoundEnabled: vi.fn(() => false),
  },
}))

const gcOnlyReward = { gc: true, sc: false, freeSpins: false, collectiblePack: false }

describe('quest reward config controls', () => {
  it('keeps the bonus reward valid when the last reward switch is clicked', () => {
    const handleChange = vi.fn()

    render(<BonusRewardConfig bonusReward={gcOnlyReward} onBonusRewardChange={handleChange} />)

    const gcSwitch = screen.getByRole('switch', { name: 'GC' })
    fireEvent.click(gcSwitch)

    expect(handleChange).not.toHaveBeenCalled()
    expect(gcSwitch).toHaveAttribute('aria-checked', 'true')
  })

  it('keeps quest rewards valid when the last reward switch is clicked', () => {
    const handleRewardsChange = vi.fn()

    render(
      <QuestConfigItem
        canRemove={false}
        index={0}
        onProgressEventChange={vi.fn()}
        onRemove={vi.fn()}
        onRewardsChange={handleRewardsChange}
        onTargetChange={vi.fn()}
        progressEvent='PLAY'
        rewards={gcOnlyReward}
        showRewards
        target={5}
      />,
    )

    const gcSwitch = screen.getByRole('switch', { name: 'GC' })
    fireEvent.click(gcSwitch)

    expect(handleRewardsChange).not.toHaveBeenCalled()
    expect(gcSwitch).toHaveAttribute('aria-checked', 'true')
  })
})
