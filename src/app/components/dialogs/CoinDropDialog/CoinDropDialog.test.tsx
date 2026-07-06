/**
 * CoinDropDialog Component Tests
 *
 * Covers the claim popup flow: pending view with GC/SC amounts, claim click
 * crediting the wallet, the claimed success state, dismissal without payout,
 * and the fail-closed brand guard.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { LazyMotion, domAnimation } from 'motion/react'
import { CoinDropDialog } from '@/app/components/dialogs/CoinDropDialog/CoinDropDialog'
import { COIN_DROP_PRESETS } from '@/app/data/prototypes/coinDrop'
import { useCoinDropStore } from '@/app/stores/features/prototypes/useCoinDropStore'
import { useInboxStore } from '@/app/stores/features/useInboxStore'
import { useWalletStore } from '@/app/stores/core/useWalletStore'

vi.mock('@/app/providers')
vi.mock('@/app/brands', () => ({ useBrandId: () => 'jackpota' }))

const [GC_PRESET, COMBO_PRESET] = COIN_DROP_PRESETS
if (!GC_PRESET || !COMBO_PRESET) throw new Error('expected at least two coin drop presets')

function renderDialog() {
  return render(
    <LazyMotion features={domAnimation}>
      <CoinDropDialog />
    </LazyMotion>,
  )
}

function firstGrant() {
  const grant = useCoinDropStore.getState().grants[0]
  if (!grant) throw new Error('expected a recorded grant')
  return grant
}

describe('CoinDropDialog', () => {
  beforeEach(() => {
    useCoinDropStore.getState().reset()
    useInboxStore.getState().reset()
    useWalletStore.getState().reset()
  })

  afterEach(() => {
    useCoinDropStore.getState().reset()
    useInboxStore.getState().reset()
    useWalletStore.getState().reset()
  })

  it('shows the pending drop with both amounts and claims via button click', () => {
    const gcBefore = useWalletStore.getState().gc
    const scBefore = useWalletStore.getState().sc
    useCoinDropStore.getState().grant('jackpota', COMBO_PRESET)

    renderDialog()

    expect(screen.getByRole('heading', { name: 'Coins Drop!' })).toBeInTheDocument()
    expect(screen.getByText(`${COMBO_PRESET.gc.toLocaleString()} GC`)).toBeInTheDocument()
    expect(screen.getByText(`${COMBO_PRESET.sc.toLocaleString()} SC`)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Claim now' }))

    expect(useWalletStore.getState().gc).toBe(gcBefore + COMBO_PRESET.gc)
    expect(useWalletStore.getState().sc).toBe(scBefore + COMBO_PRESET.sc)
    expect(screen.getByRole('heading', { name: 'Added to your wallet!' })).toBeInTheDocument()
  })

  it('closes via Done after claiming', () => {
    useCoinDropStore.getState().grant('jackpota', GC_PRESET)
    renderDialog()

    fireEvent.click(screen.getByRole('button', { name: 'Claim now' }))
    fireEvent.click(screen.getByRole('button', { name: 'Done' }))

    expect(useCoinDropStore.getState().dialogCode).toBeNull()
    expect(screen.queryByTestId('coin-drop-dialog')).not.toBeInTheDocument()
  })

  it('dismissing without claiming pays nothing and keeps the drop pending', () => {
    const gcBefore = useWalletStore.getState().gc
    useCoinDropStore.getState().grant('jackpota', GC_PRESET)
    renderDialog()

    fireEvent.click(screen.getByTestId('modal-close-modal'))

    expect(useWalletStore.getState().gc).toBe(gcBefore)
    expect(firstGrant().claimedAt).toBeNull()
    expect(useCoinDropStore.getState().dialogCode).toBeNull()
  })

  it('renders nothing when the staged grant belongs to another brand', () => {
    useCoinDropStore.getState().grant('megabonanza', GC_PRESET)
    renderDialog()

    expect(screen.queryByTestId('coin-drop-dialog')).not.toBeInTheDocument()
  })
})
