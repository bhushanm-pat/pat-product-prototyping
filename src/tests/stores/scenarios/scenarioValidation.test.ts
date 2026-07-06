import { describe, expect, it } from 'vitest'

import { isValidScenario } from '@/demo-ui/stores/scenarios/scenarioValidation'

describe('scenarioValidation', () => {
  it('rejects wallet snapshots with negative balances', () => {
    expect(isValidScenario(createScenario({ wallet: { gc: -1, sc: 100 } }))).toBe(false)
    expect(isValidScenario(createScenario({ wallet: { gc: 10000, sc: -0.01 } }))).toBe(false)
  })

  it('rejects negative or fractional replay counters', () => {
    expect(isValidScenario(createScenario({ ui: createUi({ replayTrigger: -1 }) }))).toBe(false)
    expect(isValidScenario(createScenario({ ui: createUi({ replayTrigger: 1.5 }) }))).toBe(false)
  })

  it('rejects unknown questline state ids', () => {
    expect(isValidScenario(createScenario({ questline: createQuestline({ headerState: 'removed' }) }))).toBe(false)
    expect(
      isValidScenario(createScenario({ questline: createQuestline({ questStates: { quest1: 'removed' } }) })),
    ).toBe(false)
  })

  it('accepts legacy snapshots without harness state', () => {
    expect(isValidScenario(createScenario({}))).toBe(true)
  })

  it('accepts harness snapshots with or without viewport state', () => {
    expect(
      isValidScenario(
        createScenario({
          harness: createHarness({
            backoffice: {
              accountTab: 'Rewards',
              activeView: 'RandomRewardInstancesView',
              generalInfoSubTab: 'Address',
              integrationsSubTab: 'TrustPilot',
              paymentView: 'RiskRedemptionView',
            },
          }),
        }),
      ),
    ).toBe(true)
    expect(
      isValidScenario(
        createScenario({
          harness: createHarness({
            routePathname: '/game/sweet-bonanza',
            viewport: {
              mode: 'fixedWidth',
              selectedDeviceId: 'iphone-16-pro',
              selectedFixedWidth: 414,
            },
          }),
        }),
      ),
    ).toBe(true)
  })

  it('rejects malformed harness state when present', () => {
    expect(
      isValidScenario(
        createScenario({
          harness: createHarness({ brand: 'removed-brand' }),
        }),
      ),
    ).toBe(false)
    expect(
      isValidScenario(
        createScenario({
          harness: createHarness({ layout: { ...createHarness().layout, rightPanelTab: 'removed-tab' } }),
        }),
      ),
    ).toBe(false)
    expect(
      isValidScenario(
        createScenario({
          harness: createHarness({ backoffice: { activeView: 'RemovedView' } }),
        }),
      ),
    ).toBe(false)
    expect(
      isValidScenario(
        createScenario({
          harness: createHarness({
            viewport: {
              mode: 'removed-mode',
              selectedDeviceId: 'iphone-16-pro',
              selectedFixedWidth: 414,
            },
          }),
        }),
      ),
    ).toBe(false)
    expect(
      isValidScenario(
        createScenario({
          harness: createHarness({
            viewport: {
              mode: 'fixedWidth',
              selectedDeviceId: 'iphone-16-pro',
              selectedFixedWidth: 0,
            },
          }),
        }),
      ),
    ).toBe(false)
    expect(
      isValidScenario(
        createScenario({
          harness: createHarness({
            viewport: {
              mode: 'fixedWidth',
              selectedDeviceId: 'iphone-16-pro',
              selectedFixedWidth: null,
            },
          }),
        }),
      ),
    ).toBe(false)
    expect(
      isValidScenario(
        createScenario({
          harness: createHarness({ backoffice: { ...createHarness().backoffice, accountTab: 'RemovedTab' } }),
        }),
      ),
    ).toBe(false)
    expect(
      isValidScenario(
        createScenario({
          harness: createHarness({ backoffice: { ...createHarness().backoffice, paymentView: 'RemovedView' } }),
        }),
      ),
    ).toBe(false)
    expect(
      isValidScenario(
        createScenario({
          harness: createHarness({ backoffice: { ...createHarness().backoffice, generalInfoSubTab: 'RemovedTab' } }),
        }),
      ),
    ).toBe(false)
    expect(
      isValidScenario(
        createScenario({
          harness: createHarness({ backoffice: { ...createHarness().backoffice, integrationsSubTab: 'RemovedTab' } }),
        }),
      ),
    ).toBe(false)
    expect(
      isValidScenario(
        createScenario({
          harness: createHarness({ routePathname: 'https://example.com/game' }),
        }),
      ),
    ).toBe(false)
  })

  it('validates optional Reward View preview snapshots', () => {
    expect(
      isValidScenario(
        createScenario({
          freeRewardPreview: {
            enabledTypes: ['xp_variant', 'collectible_pack', 'avatar'],
            isOpen: true,
            prizes: [{ code: 'preset-pack', featureKey: 'collectible_pack', data: { collectiblePackType: 'diamond' } }],
          },
        }),
      ),
    ).toBe(true)
    expect(
      isValidScenario(
        createScenario({
          freeRewardPreview: {
            enabledTypes: ['removed_reward'],
            isOpen: true,
            prizes: [],
          },
        }),
      ),
    ).toBe(false)
  })

  it('validates optional Tournament simulator snapshots', () => {
    expect(isValidScenario(createScenario({ tournaments: createTournamentSnapshot() }))).toBe(true)
    expect(
      isValidScenario(
        createScenario({
          tournaments: { ...createTournamentSnapshot(), activeTournamentCode: 'missing' },
        }),
      ),
    ).toBe(false)
    expect(
      isValidScenario(
        createScenario({
          tournaments: {
            ...createTournamentSnapshot(),
            tournaments: [{ ...createTournament(), status: 'BROKEN' }],
          },
        }),
      ),
    ).toBe(false)
  })

  it('validates optional Chain Offer simulator snapshots', () => {
    expect(isValidScenario(createScenario({ chainOffers: createChainOffersSnapshot() }))).toBe(true)
    expect(
      isValidScenario(
        createScenario({
          chainOffers: {
            ...createChainOffersSnapshot(),
            offers: [
              ['chain-a', { ...createChainOffer(), config: { ...createChainOffer().config, durationMinutes: 0 } }],
            ],
          },
        }),
      ),
    ).toBe(false)
  })

  it('validates optional Random Reward simulator snapshots', () => {
    expect(isValidScenario(createScenario({ randomRewards: createRandomRewardsSnapshot() }))).toBe(true)
    expect(
      isValidScenario(
        createScenario({
          randomRewards: {
            ...createRandomRewardsSnapshot(),
            selectedRewardId: 'missing-reward',
          },
        }),
      ),
    ).toBe(false)
    expect(
      isValidScenario(
        createScenario({
          randomRewards: {
            ...createRandomRewardsSnapshot(),
            rewards: [
              [
                'reward-a',
                {
                  ...createRandomReward(),
                  config: { ...createRandomReward().config, durationMinutes: 0 },
                },
              ],
            ],
          },
        }),
      ),
    ).toBe(false)
  })

  it('validates optional Lottery simulator snapshots', () => {
    expect(isValidScenario(createScenario({ lottery: createLotterySnapshot() }))).toBe(true)
    expect(
      isValidScenario(
        createScenario({
          lottery: {
            ...createLotterySnapshot(),
            forceWinPosition: 99,
          },
        }),
      ),
    ).toBe(false)
    expect(
      isValidScenario(
        createScenario({
          lottery: {
            ...createLotterySnapshot(),
            pendingDraw: { ...createPendingLotteryDraw(), ticketsUsed: -1 },
          },
        }),
      ),
    ).toBe(false)
  })

  it('validates optional Questline simulator registry snapshots', () => {
    expect(isValidScenario(createScenario({ questlines: createQuestlinesSnapshot() }))).toBe(true)
    expect(
      isValidScenario(
        createScenario({
          questlines: {
            ...createQuestlinesSnapshot(),
            questlines: [
              [
                'questline-a',
                {
                  ...createQuestlineRegistryEntry(),
                  config: { ...createQuestlineRegistryEntry().config, durationMinutes: 999 },
                },
              ],
            ],
          },
        }),
      ),
    ).toBe(false)
  })

  it('validates optional Collectibles card-pack snapshots', () => {
    expect(isValidScenario(createScenario({ collectibles: createCollectiblesSnapshot() }))).toBe(true)
    expect(
      isValidScenario(
        createScenario({
          collectibles: {
            cardPacks: {
              ...createCollectiblesSnapshot().cardPacks,
              queue: [{ id: 'pack-bad', packType: 'removed-pack', cardCount: 5 }],
            },
          },
        }),
      ),
    ).toBe(false)
  })

  it('validates optional Loyalty snapshots', () => {
    expect(isValidScenario(createScenario({ loyalty: createLoyaltySnapshot() }))).toBe(true)
    expect(
      isValidScenario(
        createScenario({
          loyalty: {
            ...createLoyaltySnapshot(),
            xp: -1,
          },
        }),
      ),
    ).toBe(false)
    expect(
      isValidScenario(
        createScenario({
          loyalty: {
            ...createLoyaltySnapshot(),
            previousLevelRank: 99,
          },
        }),
      ),
    ).toBe(false)
  })
})

function createScenario(snapshotOverrides: Record<string, unknown>) {
  return {
    id: 'scenario-wallet-validation',
    name: 'Wallet Validation',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    snapshot: {
      schemaVersion: 1,
      wallet: { gc: 10000, sc: 100 },
      ui: {
        ...createUi(),
      },
      questline: createQuestline(),
      animationParameters: {},
      ...snapshotOverrides,
    },
  }
}

function createQuestline(overrides: Record<string, unknown> = {}) {
  return {
    questStates: {},
    headerState: 'active',
    rewardsState: 'active',
    buttonState: 'default',
    isAnimating: false,
    ...overrides,
  }
}

function createUi(animationOverrides: Record<string, unknown> = {}) {
  return {
    dialogs: {
      chainOffer: false,
      questline: false,
      simpleQuest: false,
      figmaQuest: false,
      loyalty: false,
    },
    sidebar: { isOpen: false },
    animation: { selectedType: 'stagger-inview', replayTrigger: 0, ...animationOverrides },
  }
}

function createHarness(overrides: Record<string, unknown> = {}) {
  return {
    brand: 'playfame',
    layout: {
      activeMode: 'fe',
      boCategory: 'account',
      leftPanelTab: 'features',
      rightPanelTab: 'chainoffer',
      showLeftPanel: true,
      showRightPanel: false,
      theme: 'light',
      accent: 'magenta',
    },
    backoffice: {
      activeView: 'RandomRewardInstancesView',
    },
    ...overrides,
  }
}

function createTournamentSnapshot() {
  return {
    activeTournamentCode: 'daily-race',
    tournaments: [createTournament()],
  }
}

function createTournament() {
  return {
    code: 'daily-race',
    title: 'Daily Race',
    icon: '/tournaments/daily.png',
    startDate: '2026-06-10T08:00:00.000Z',
    endDate: '2026-06-10T20:00:00.000Z',
    status: 'RUNNING',
    joined: true,
    totalJoins: 128,
    currentPlace: 12,
    currentScore: 5_000,
    config: { minBetAmount: 1, maxAmountOfRounds: null, currency: 'SC' },
    prizes: [{ startPosition: 1, endPosition: 10, scAmount: 100, gcAmount: 0 }],
    prizePool: { sc: 1000, gc: 0, freeSpins: 0 },
    eligibleGameCodes: ['slots'],
  }
}

function createChainOffersSnapshot() {
  return {
    hasInitialized: true,
    userClearedAll: false,
    offers: [['chain-a', createChainOffer()]],
  }
}

function createChainOffer() {
  return {
    config: {
      durationMinutes: 30,
      offerType: 'CHAIN_OFFER',
      items: [{ type: 'FREE', rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false } }],
    },
    startedAt: 1,
    expiresAt: 2,
    completed: false,
    items: [
      {
        id: 'item-1',
        name: 'Free Gift 1',
        position: 1,
        type: 'FREE',
        status: 'UNLOCKED',
        rewards: [{ type: 'GC', amount: 10000 }],
        backgroundImage: '/assets/images/chain-offers/background-1.webp',
      },
    ],
  }
}

function createRandomRewardsSnapshot() {
  return {
    hasInitialized: true,
    selectedRewardId: 'reward-a',
    userClearedAll: false,
    rewards: [['reward-a', createRandomReward()]],
  }
}

function createRandomReward() {
  return {
    id: 'reward-a',
    config: {
      theme: 'default',
      name: 'Daily Spin',
      description: 'Spin the wheel to win.',
      durationMinutes: 30,
      prizes: [
        { type: 'GC', amount: 1000, label: '1,000 Gold Coins', weight: 34 },
        { type: 'SC', amount: 1, label: '1 Sweepstake Coin', weight: 33 },
        { type: 'FREE_SPINS', freeSpinsCount: 10, label: '10 Free Spins', weight: 33 },
      ],
      showSpinAnimation: true,
    },
    createdAt: 1,
    expiresAt: 2,
    status: 'available',
    prizes: [
      { type: 'GC', amount: 1000, label: '1,000 Gold Coins' },
      { type: 'SC', amount: 1, label: '1 Sweepstake Coin' },
      { type: 'FREE_SPINS', freeSpinsCount: 10, label: '10 Free Spins' },
    ],
  }
}

function createLotterySnapshot() {
  return {
    tickets: {
      regularTickets: 25,
      goldenTickets: 2,
      sessionTickets: 25,
      goldenProgress: 0.5,
      progressToNextTicket: 0,
    },
    pendingDraw: createPendingLotteryDraw(),
    unclaimedReward: null,
    drawHistory: [],
    forceWinPosition: null,
    forceLose: false,
  }
}

function createPendingLotteryDraw() {
  return {
    periodId: 'period-a',
    drawTime: 1,
    result: createLotteryWonResult(),
    winners: [createLotteryWinner()],
    prizePool: 100000,
    scPrizePool: 100,
    freeSpinsPerWinner: 10,
    currency: 'GC',
    ticketsUsed: 25,
    goldenTicketsUsed: 2,
  }
}

function createLotteryWonResult() {
  return {
    type: 'won',
    position: 1,
    amount: 100000,
    scAmount: 100,
    freeSpins: 10,
  }
}

function createLotteryWinner() {
  return {
    position: 1,
    displayName: 'You',
    amount: 100000,
    scAmount: 100,
    freeSpins: 10,
    isCurrentUser: true,
  }
}

function createQuestlinesSnapshot() {
  return {
    hasInitialized: true,
    userClearedAll: false,
    questlines: [['questline-a', createQuestlineRegistryEntry()]],
  }
}

function createQuestlineRegistryEntry() {
  return {
    config: {
      visualStyle: 'normal',
      quests: [{ progressEvent: 'PLAY', target: 5, rewards: createDisabledRewards() }],
      bonusReward: { ...createDisabledRewards(), gc: true },
      durationMinutes: 5,
      claimWindowMinutes: 0.5,
    },
    startedAt: 1,
    expiresAt: Date.now() + 300000,
    allQuestsCompletedAt: 0,
    quests: [
      {
        progressCurrent: 5,
        progressTarget: 5,
        progressEvent: 'PLAY',
        status: 'unclaimed',
        title: 'Spin Master',
        description: 'Play 5 Spins',
        rewards: [],
      },
    ],
    bonusReward: {
      claimed: false,
      rewards: [{ type: 'GC', amount: 1000 }],
    },
  }
}

function createDisabledRewards() {
  return {
    gc: false,
    sc: false,
    freeSpins: false,
    collectiblePack: false,
  }
}

function createCollectiblesSnapshot() {
  return {
    cardPacks: {
      queue: [
        { id: 'pack-1', packType: 'gold', cardCount: 5 },
        { id: 'pack-2', packType: 'diamond', cardCount: 6 },
      ],
      activePack: null,
      phase: 'closed',
    },
  }
}

function createLoyaltySnapshot() {
  return {
    isLevelingUp: false,
    previousLevelRank: 1,
    xp: 9,
  }
}
