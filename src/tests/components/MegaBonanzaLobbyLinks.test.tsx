import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { MBJackpotBannersList } from '@/app/components/lobby/MBJackpotBannersList'
import { MBReferFriendBlock } from '@/app/components/lobby/MBReferFriendBlock'
import { renderWithRouter } from '@/tests/test-utils'

describe('MegaBonanza lobby links', () => {
  it('links refer-a-friend terms to the logged-in SC refer-a-friend route', () => {
    renderWithRouter(<MBReferFriendBlock />)

    expect(screen.getByRole('link', { name: 'Promotion Terms Apply' })).toHaveAttribute('href', '/refer-friend')
  })

  it('links jackpot terms to the logged-in SC jackpot promotion route', () => {
    renderWithRouter(<MBJackpotBannersList />)

    expect(screen.getByRole('link', { name: 'Terms' })).toHaveAttribute('href', '/promotions/jackpot')
  })
})
