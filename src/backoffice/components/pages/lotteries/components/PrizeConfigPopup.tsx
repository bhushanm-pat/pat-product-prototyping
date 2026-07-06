import React, { useState, useCallback, useEffect } from 'react'
import { Button, Input, NumberInput, Divider } from '@/backoffice/components/ui'
import { Modal } from '@/backoffice/retool/shared/ui'
import type { RewardConfig, RewardType, LotteryPrizeBucket } from '@/backoffice/data/games/lotteryTypes'
import {
  getPrizeBucketSummary,
  getPrizeReward,
  hasPrizeReward,
  togglePrizeReward,
  updatePrizeRewardField,
} from './prizeConfigHelpers'

interface PrizeConfigPopupProps {
  isOpen: boolean
  onClose: () => void
  onSave: (rewards: RewardConfig[]) => void
  bucket: LotteryPrizeBucket
}

const REWARD_TYPES: Array<{ type: RewardType; label: string; icon: string; exclusive: boolean; color: string }> = [
  { type: 'gc_coin', label: 'Gold Coins', icon: '🪙', exclusive: false, color: 'yellow' },
  { type: 'sc_coin', label: 'Sweepstake Coins', icon: '💰', exclusive: false, color: 'green' },
  { type: 'free_spin', label: 'Free Spins', icon: '🎰', exclusive: false, color: 'purple' },
  { type: 'xp_variant', label: 'XP Variant', icon: '⭐', exclusive: false, color: 'indigo' },
  { type: 'random_reward', label: 'Random Reward', icon: '🎁', exclusive: false, color: 'pink' },
  { type: 'lottery_ticket', label: 'Lottery Tickets', icon: '🎟️', exclusive: false, color: 'blue' },
  { type: 'purchase_offer', label: 'Purchase Offer', icon: '🏷️', exclusive: true, color: 'orange' },
]

/**
 * Renders the Prize Config Popup mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const PrizeConfigPopup: React.FC<PrizeConfigPopupProps> = ({ isOpen, onClose, onSave, bucket }) => {
  const [rewards, setRewards] = useState<RewardConfig[]>([])

  // Initialize with bucket rewards when opening
  useEffect(() => {
    if (isOpen) {
      setRewards([...bucket.rewards])
    }
  }, [isOpen, bucket.rewards])

  const hasReward = useCallback(
    (type: RewardType) => {
      return hasPrizeReward(rewards, type)
    },
    [rewards],
  )

  const getReward = useCallback(
    (type: RewardType): RewardConfig | undefined => {
      return getPrizeReward(rewards, type)
    },
    [rewards],
  )

  const toggleReward = useCallback((type: RewardType) => {
    setRewards((prev) => togglePrizeReward(prev, type))
  }, [])

  const updateReward = useCallback((type: RewardType, field: string, value: unknown) => {
    setRewards((prev) => updatePrizeRewardField(prev, type, field, value))
  }, [])

  const handleSave = useCallback(() => {
    onSave(rewards)
    onClose()
  }, [rewards, onSave, onClose])

  const handleCancel = useCallback(() => {
    setRewards([...bucket.rewards])
    onClose()
  }, [bucket.rewards, onClose])

  const hasPurchaseOffer = hasReward('purchase_offer')
  const bucketSummary = getPrizeBucketSummary(bucket, rewards.length)

  return (
    <Modal
      open={isOpen}
      onDismiss={handleCancel}
      title={`Configure Rewards: ${bucket.displayName}`}
      size='lg'
      data-testid='prize-config-popup'
      actions={
        <>
          <Button data-testid='prize-config-popup-cancel' variant='secondary' onClick={handleCancel}>
            Cancel
          </Button>
          <Button data-testid='prize-config-popup-save' variant='primary' onClick={handleSave}>
            Save Rewards
          </Button>
        </>
      }
    >
      <div className='flex flex-col gap-6'>
        {/* Bucket Info */}
        <div className='p-3 bg-bo-surface-secondary rounded-lg'>
          <div className='grid grid-cols-3 gap-4 text-sm'>
            <div>
              <span className='text-bo-text-secondary'>Position Range:</span>
              <span className='ml-2 font-medium text-bo-text-primary'>{bucketSummary.positionRange}</span>
            </div>
            <div>
              <span className='text-bo-text-secondary'>Total Positions:</span>
              <span className='ml-2 font-medium text-bo-text-primary'>{bucketSummary.totalPositions}</span>
            </div>
            <div>
              <span className='text-bo-text-secondary'>Selected Rewards:</span>
              <span className='ml-2 font-medium text-bo-text-primary'>{bucketSummary.selectedRewards}</span>
            </div>
          </div>
        </div>

        {/* Reward Type Selection */}
        <div className='flex flex-col gap-3'>
          <div className='flex items-center justify-between'>
            <span className='text-sm font-medium text-bo-text-secondary uppercase tracking-wider'>
              Select Reward Types
            </span>
            <span className='text-xs text-bo-text-muted'>Click to toggle</span>
          </div>
          <Divider variant='subtle' />

          <div className='grid grid-cols-2 sm:grid-cols-4 gap-2'>
            {REWARD_TYPES.map(({ type, label, icon, exclusive }) => {
              const isActive = hasReward(type)
              const isDisabled = exclusive ? hasPurchaseOffer && !isActive : hasPurchaseOffer

              return (
                <Button
                  data-testid='prize-config-popup-toggle-reward'
                  key={type}
                  variant={isActive ? 'primary' : 'ghost'}
                  onClick={() => {
                    toggleReward(type)
                  }}
                  disabled={isDisabled}
                  className={`
                    flex items-center gap-2 text-sm font-medium
                    ${
                      isActive
                        ? 'ring-2 ring-bo-primary ring-offset-1'
                        : !isDisabled
                          ? 'bg-bo-gray-100 text-bo-text-primary hover:bg-bo-gray-200'
                          : 'bg-bo-gray-100'
                    }
                  `}
                >
                  <span>{icon}</span>
                  <span className='truncate'>{label}</span>
                  {exclusive && <span className='text-xs opacity-75'>(excl)</span>}
                </Button>
              )
            })}
          </div>

          <p className='text-xs text-bo-text-muted'>
            Note: "Purchase Offer" is exclusive and cannot be combined with other reward types.
          </p>
        </div>

        {/* Reward Configurations */}
        {rewards.length > 0 && (
          <div className='flex flex-col gap-4'>
            <div className='flex flex-col gap-3'>
              <span className='text-sm font-medium text-bo-text-secondary uppercase tracking-wider'>
                Configure Rewards
              </span>
              <Divider variant='subtle' />
            </div>

            <div className='flex flex-col gap-4 max-h-80 overflow-y-auto pr-2'>
              {/* GC Coin */}
              {getReward('gc_coin') && (
                <div className='p-4 bg-bo-amber-500/10 rounded-lg border border-bo-amber-500/20'>
                  <div className='flex items-center gap-2 mb-3'>
                    <span className='text-lg'>🪙</span>
                    <span className='text-sm font-medium text-bo-amber-500'>Gold Coins</span>
                  </div>
                  <NumberInput
                    label='Amount'
                    value={(getReward('gc_coin') as { amount: number } | undefined)?.amount ?? 0}
                    onChange={(v) => {
                      updateReward('gc_coin', 'amount', typeof v === 'number' ? v : 0)
                    }}
                    min={1}
                  />
                </div>
              )}

              {/* SC Coin */}
              {getReward('sc_coin') && (
                <div className='p-4 bg-bo-success/10 rounded-lg border border-bo-success/20'>
                  <div className='flex items-center gap-2 mb-3'>
                    <span className='text-lg'>💰</span>
                    <span className='text-sm font-medium text-bo-success'>Sweepstake Coins</span>
                  </div>
                  <NumberInput
                    label='Amount'
                    value={(getReward('sc_coin') as { amount: number } | undefined)?.amount ?? 0}
                    onChange={(v) => {
                      updateReward('sc_coin', 'amount', typeof v === 'number' ? v : 0)
                    }}
                    min={0.01}
                    step={0.01}
                  />
                </div>
              )}

              {/* Free Spin */}
              {getReward('free_spin') && (
                <div className='p-4 bg-bo-primary/10 rounded-lg border border-bo-primary/20'>
                  <div className='flex items-center gap-2 mb-3'>
                    <span className='text-lg'>🎰</span>
                    <span className='text-sm font-medium text-bo-primary'>Free Spins</span>
                  </div>
                  <div className='grid grid-cols-2 gap-4'>
                    <Input
                      label='Game Code'
                      value={(getReward('free_spin') as { gameCode: string } | undefined)?.gameCode ?? ''}
                      onChange={(e) => {
                        updateReward('free_spin', 'gameCode', e.target.value)
                      }}
                      placeholder='e.g., sweet-bonanza'
                    />
                    <Input
                      label='Bonus Code Prefix'
                      value={(getReward('free_spin') as { bonusCodePrefix: string } | undefined)?.bonusCodePrefix ?? ''}
                      onChange={(e) => {
                        updateReward('free_spin', 'bonusCodePrefix', e.target.value)
                      }}
                      placeholder='e.g., LOTTERY'
                    />
                    <NumberInput
                      label='Spin Count'
                      value={(getReward('free_spin') as { count: number } | undefined)?.count ?? 10}
                      onChange={(v) => {
                        updateReward('free_spin', 'count', typeof v === 'number' ? v : 10)
                      }}
                      min={1}
                    />
                    <NumberInput
                      label='Bet Value'
                      value={(getReward('free_spin') as { betValue: number } | undefined)?.betValue ?? 0.1}
                      onChange={(v) => {
                        updateReward('free_spin', 'betValue', typeof v === 'number' ? v : 0.1)
                      }}
                      min={0.01}
                      step={0.01}
                    />
                  </div>
                </div>
              )}

              {/* XP Variant */}
              {getReward('xp_variant') && (
                <div className='p-4 bg-bo-blue-50 rounded-lg border border-bo-blue-100'>
                  <div className='flex items-center gap-2 mb-3'>
                    <span className='text-lg'>⭐</span>
                    <span className='text-sm font-medium text-bo-blue-700'>XP Variant</span>
                  </div>
                  <div className='grid grid-cols-2 gap-4'>
                    <Input
                      label='Variant Code'
                      value={(getReward('xp_variant') as { variantCode: string } | undefined)?.variantCode ?? ''}
                      onChange={(e) => {
                        updateReward('xp_variant', 'variantCode', e.target.value)
                      }}
                      placeholder='e.g., lottery_bonus'
                    />
                    <NumberInput
                      label='XP Amount'
                      value={(getReward('xp_variant') as { xpAmount: number } | undefined)?.xpAmount ?? 100}
                      onChange={(v) => {
                        updateReward('xp_variant', 'xpAmount', typeof v === 'number' ? v : 100)
                      }}
                      min={1}
                    />
                  </div>
                </div>
              )}

              {/* Random Reward */}
              {getReward('random_reward') && (
                <div className='p-4 bg-bo-primary/10 rounded-lg border border-bo-primary/20'>
                  <div className='flex items-center gap-2 mb-3'>
                    <span className='text-lg'>🎁</span>
                    <span className='text-sm font-medium text-bo-primary'>Random Reward</span>
                  </div>
                  <Input
                    label='Template Code'
                    value={(getReward('random_reward') as { templateCode: string } | undefined)?.templateCode ?? ''}
                    onChange={(e) => {
                      updateReward('random_reward', 'templateCode', e.target.value)
                    }}
                    placeholder='e.g., lottery_random_reward'
                  />
                </div>
              )}

              {/* Lottery Ticket */}
              {getReward('lottery_ticket') && (
                <div className='p-4 bg-bo-blue-50 rounded-lg border border-bo-blue-100'>
                  <div className='flex items-center gap-2 mb-3'>
                    <span className='text-lg'>🎟️</span>
                    <span className='text-sm font-medium text-bo-blue-700'>Lottery Tickets</span>
                  </div>
                  <div className='grid grid-cols-3 gap-4'>
                    <Input
                      label='Lottery Code'
                      value={(getReward('lottery_ticket') as { lotteryCode: string } | undefined)?.lotteryCode ?? ''}
                      onChange={(e) => {
                        updateReward('lottery_ticket', 'lotteryCode', e.target.value)
                      }}
                      placeholder='e.g., daily-draw'
                    />
                    <NumberInput
                      label='Regular Tickets'
                      value={
                        (getReward('lottery_ticket') as { regularTickets: number } | undefined)?.regularTickets ?? 10
                      }
                      onChange={(v) => {
                        updateReward('lottery_ticket', 'regularTickets', typeof v === 'number' ? v : 10)
                      }}
                      min={1}
                    />
                    <NumberInput
                      label='Golden Tickets'
                      value={
                        (getReward('lottery_ticket') as { goldenTickets?: number } | undefined)?.goldenTickets ?? 0
                      }
                      onChange={(v) => {
                        updateReward('lottery_ticket', 'goldenTickets', typeof v === 'number' ? v : 0)
                      }}
                      min={0}
                    />
                  </div>
                </div>
              )}

              {/* Purchase Offer */}
              {getReward('purchase_offer') && (
                <div className='p-4 bg-bo-amber-500/10 rounded-lg border border-bo-amber-500/20'>
                  <div className='flex items-center gap-2 mb-3'>
                    <span className='text-lg'>🏷️</span>
                    <span className='text-sm font-medium text-bo-amber-500'>Purchase Offer (Exclusive)</span>
                  </div>
                  <div className='grid grid-cols-2 gap-4'>
                    <Input
                      label='Offer Code'
                      value={(getReward('purchase_offer') as { offerCode: string } | undefined)?.offerCode ?? ''}
                      onChange={(e) => {
                        updateReward('purchase_offer', 'offerCode', e.target.value)
                      }}
                      placeholder='e.g., WINNER50'
                    />
                    <NumberInput
                      label='Discount %'
                      value={
                        (getReward('purchase_offer') as { discountPercentage: number } | undefined)
                          ?.discountPercentage ?? 50
                      }
                      onChange={(v) => {
                        updateReward('purchase_offer', 'discountPercentage', typeof v === 'number' ? v : 50)
                      }}
                      min={1}
                      max={100}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Empty State */}
        {rewards.length === 0 && (
          <div className='flex items-center justify-center h-32 bg-bo-gray-50 rounded-lg border border-dashed border-bo-border-default'>
            <div className='text-center text-bo-text-muted'>
              <p>No rewards selected</p>
              <p className='text-sm mt-1'>Click on reward types above to add them</p>
            </div>
          </div>
        )}
      </div>
    </Modal>
  )
}
