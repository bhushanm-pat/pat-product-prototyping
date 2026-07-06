import { describe, expect, it } from 'vitest'

import {
  createScenarioDisplayDescription,
  createScenarioSetupDescription,
  createScenarioVariantDescription,
  createScenarioVariantName,
  createSuggestedScenarioName,
} from '@/demo-ui/lib/scenarioNames'
import { scenarioMatchesSearch } from '@/demo-ui/lib/scenarioSearch'
import { DEFAULT_DIALOGS_SNAPSHOT } from '@/demo-ui/stores/scenarios/scenarioValidation'
import { SCENARIO_SCHEMA_VERSION, type StoreSnapshot } from '@/demo-ui/types/scenario'

describe('scenarioNames', () => {
  it('creates searchable variant names and descriptions from active setups', () => {
    expect(createScenarioVariantName({ name: 'Checkout copy baseline' })).toBe('Checkout copy baseline variant')
    expect(createScenarioVariantDescription({ name: 'Checkout copy baseline' })).toBe(
      'Variant forked from Checkout copy baseline.',
    )
    expect(
      createScenarioVariantDescription({
        description: 'Tests urgency copy against control.',
        name: 'Checkout copy baseline',
      }),
    ).toBe('Variant forked from Checkout copy baseline. Tests urgency copy against control.')
  })

  it('names Backoffice setups from their active category view', () => {
    expect(
      createSuggestedScenarioName({
        accountTab: 'Rewards',
        activeMode: 'bo',
        activeView: 'RandomRewardInstancesView',
        boCategory: 'account',
        rightPanelTab: 'chainoffer',
      }),
    ).toBe('Rewards BO demo')
    expect(
      createSuggestedScenarioName({
        accountTab: 'GeneralInfo',
        activeMode: 'bo',
        activeView: 'RandomRewardInstancesView',
        boCategory: 'account',
        generalInfoSubTab: 'Address',
        rightPanelTab: 'chainoffer',
      }),
    ).toBe('General Info · Address BO demo')
    expect(
      createSuggestedScenarioName({
        activeMode: 'bo',
        activeView: 'RandomRewardInstancesView',
        boCategory: 'payment',
        paymentView: 'RiskRedemptionView',
        rightPanelTab: 'chainoffer',
      }),
    ).toBe('Redemption Queues · Risk Redemption Queue BO demo')
  })

  it('adds persisted feature state hints to app setup descriptions', () => {
    expect(
      createScenarioSetupDescription({
        isActive: false,
        snapshot: {
          ...createSnapshot('questline'),
          questlines: {
            hasInitialized: true,
            userClearedAll: false,
            questlines: [
              [
                'questline-a',
                {
                  config: {
                    visualStyle: 'normal',
                    quests: [{ progressEvent: 'PLAY', target: 5, rewards: createDisabledRewards() }],
                    bonusReward: { ...createDisabledRewards(), gc: true },
                    durationMinutes: 5,
                    claimWindowMinutes: 0.5,
                  },
                  startedAt: 0,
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
                },
              ],
            ],
          },
        },
      }),
    ).toBe('PlayFame · App · Questlines · 1/1 quests · Light · 414px')

    expect(
      createScenarioSetupDescription({
        isActive: false,
        snapshot: {
          ...createSnapshot('chainoffer'),
          chainOffers: {
            hasInitialized: true,
            userClearedAll: false,
            offers: [
              [
                'offer-a',
                {
                  completed: false,
                  config: {
                    durationMinutes: 30,
                    offerType: 'CHAIN_OFFER',
                    items: [
                      { type: 'FREE', rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false } },
                    ],
                  },
                  expiresAt: 1,
                  items: [
                    {
                      backgroundImage: '/assets/images/chain-offers/background-1.webp',
                      id: 'item-1',
                      name: 'Free Gift 1',
                      position: 1,
                      rewards: [{ amount: 10000, label: '10,000 Gold Coins', type: 'GC' }],
                      status: 'UNLOCKED',
                      type: 'FREE',
                    },
                  ],
                  startedAt: 0,
                },
              ],
            ],
          },
        },
      }),
    ).toBe('PlayFame · App · Chain Offers · 1 inactive offer · Light · 414px')

    expect(
      createScenarioSetupDescription({
        isActive: false,
        snapshot: {
          ...createSnapshot('collectibles'),
          collectibles: {
            cardPacks: {
              queue: [
                { id: 'pack-1', packType: 'gold', cardCount: 5 },
                { id: 'pack-2', packType: 'diamond', cardCount: 6 },
              ],
              activePack: null,
              phase: 'closed',
            },
          },
        },
      }),
    ).toBe('PlayFame · App · Collectibles · 2 queued packs · Light · 414px')

    expect(
      createScenarioSetupDescription({
        isActive: false,
        snapshot: {
          ...createSnapshot('freereward-preview'),
          freeRewardPreview: {
            enabledTypes: ['xp_variant', 'collectible_pack', 'avatar'],
            isOpen: true,
            prizes: [
              { code: 'pack', featureKey: 'collectible_pack' },
              { code: 'avatar', featureKey: 'avatar' },
              { code: 'xp', featureKey: 'xp_variant' },
            ],
          },
        },
      }),
    ).toBe('PlayFame · App · Reward View · 3-prize combo · Light · 414px')

    expect(
      createScenarioSetupDescription({
        isActive: false,
        snapshot: {
          ...createSnapshot('randomreward'),
          randomRewards: {
            hasInitialized: true,
            selectedRewardId: 'reward-a',
            userClearedAll: false,
            rewards: [
              [
                'reward-a',
                {
                  id: 'reward-a',
                  config: {
                    theme: 'default',
                    name: 'Daily Spin',
                    durationMinutes: 30,
                    prizes: [
                      { type: 'GC', amount: 1000, label: '1,000 Gold Coins' },
                      { type: 'SC', amount: 1, label: '1 Sweepstake Coin' },
                      { type: 'FREE_SPINS', freeSpinsCount: 10, label: '10 Free Spins' },
                    ],
                  },
                  createdAt: 0,
                  expiresAt: 1,
                  status: 'expired',
                  prizes: [
                    { type: 'GC', amount: 1000, label: '1,000 Gold Coins' },
                    { type: 'SC', amount: 1, label: '1 Sweepstake Coin' },
                    { type: 'FREE_SPINS', freeSpinsCount: 10, label: '10 Free Spins' },
                  ],
                },
              ],
            ],
          },
        },
      }),
    ).toBe('PlayFame · App · Random Rewards · 1 inactive reward · Light · 414px')

    expect(
      createScenarioSetupDescription({
        isActive: false,
        snapshot: {
          ...createSnapshot('lottery'),
          lottery: {
            tickets: {
              regularTickets: 10,
              goldenTickets: 0,
              sessionTickets: 10,
              goldenProgress: 0,
              progressToNextTicket: 0,
            },
            pendingDraw: null,
            unclaimedReward: null,
            drawHistory: [],
            forceWinPosition: null,
            forceLose: false,
          },
        },
      }),
    ).toBe('PlayFame · App · Lottery · 10 tickets · Light · 414px')

    expect(
      createScenarioSetupDescription({
        isActive: false,
        snapshot: {
          ...createSnapshot('loyalty'),
          loyalty: {
            isLevelingUp: false,
            previousLevelRank: 1,
            xp: 9,
          },
        },
      }),
    ).toBe('PlayFame · App · Loyalty · Newcomer 90% · Light · 414px')

    expect(
      createScenarioSetupDescription({
        isActive: false,
        snapshot: {
          ...createSnapshot('tournaments'),
          tournaments: {
            activeTournamentCode: 'daily-race',
            tournaments: [
              {
                code: 'daily-race',
                config: { currency: 'SC', maxAmountOfRounds: null, minBetAmount: 1 },
                currentPlace: 4,
                currentScore: 5000,
                eligibleGameCodes: ['slots'],
                endDate: '2026-06-10T20:00:00.000Z',
                icon: '/tournaments/daily.png',
                joined: true,
                prizePool: { freeSpins: 0, gc: 0, sc: 1000 },
                prizes: [{ endPosition: 10, gcAmount: 0, scAmount: 100, startPosition: 1 }],
                startDate: '2026-06-10T08:00:00.000Z',
                status: 'RUNNING',
                title: 'Daily Race',
                totalJoins: 128,
              },
            ],
          },
        },
      }),
    ).toBe('PlayFame · App · Tournaments · Score 5,000 · Light · 414px')

    expect(
      createScenarioSetupDescription({
        isActive: false,
        snapshot: {
          ...createSnapshot('chainoffer'),
          harness: createBackofficeHarness('account', {
            accountTab: 'Rewards',
            activeView: 'RandomRewardInstancesView',
          }),
        },
      }),
    ).toBe('PlayFame · BO · Account · Rewards · Light · 414px')

    expect(
      createScenarioSetupDescription({
        isActive: false,
        snapshot: {
          ...createSnapshot('chainoffer'),
          harness: createBackofficeHarness('account', {
            accountTab: 'GeneralInfo',
            activeView: 'RandomRewardInstancesView',
            generalInfoSubTab: 'Address',
          }),
        },
      }),
    ).toBe('PlayFame · BO · Account · General Info · Address · Light · 414px')

    expect(
      createScenarioSetupDescription({
        isActive: false,
        snapshot: {
          ...createSnapshot('chainoffer'),
          harness: createBackofficeHarness('payment', {
            activeView: 'RandomRewardInstancesView',
            paymentView: 'RiskRedemptionView',
          }),
        },
      }),
    ).toBe('PlayFame · BO · Payment · Redemption Queues · Risk Redemption Queue · Light · 414px')
  })

  it('prepends optional prototype notes to saved setup descriptions', () => {
    expect(
      createScenarioDisplayDescription({
        isActive: true,
        scenario: {
          description: 'Baseline for checkout reward copy test.',
          snapshot: createSnapshot('randomreward'),
        },
      }),
    ).toBe('Baseline for checkout reward copy test. · Active · PlayFame · App · Random Rewards · Light · 414px')

    expect(
      createScenarioDisplayDescription({
        isActive: false,
        scenario: {
          description: '   ',
          snapshot: createSnapshot('randomreward'),
        },
      }),
    ).toBe('PlayFame · App · Random Rewards · Light · 414px')
  })

  it('matches setup search queries against prototype notes', () => {
    const scenario = {
      id: 'setup-note',
      name: 'Reward popup variant',
      description: 'Checkout reward copy baseline.',
      createdAt: 1,
      updatedAt: 1,
      snapshot: createSnapshot('randomreward'),
    }

    expect(scenarioMatchesSearch(scenario, false, 'checkout reward')).toBe(true)
    expect(scenarioMatchesSearch(scenario, false, 'payment risk')).toBe(false)
  })

  it('adds saved route context to app setup descriptions', () => {
    expect(
      createScenarioSetupDescription({
        isActive: false,
        snapshot: {
          ...createSnapshot('chainoffer'),
          harness: {
            ...createSnapshot('chainoffer').harness!,
            routePathname: '/game/sweet-bonanza',
          },
        },
      }),
    ).toBe('PlayFame · App · Chain Offers · Game · Sweet Bonanza · Light · 414px')

    expect(
      createScenarioSetupDescription({
        isActive: false,
        snapshot: {
          ...createSnapshot('chainoffer'),
          harness: {
            ...createSnapshot('chainoffer').harness!,
            routePathname: '/new-profile',
          },
        },
      }),
    ).toBe('PlayFame · App · Chain Offers · Route · New Profile · Light · 414px')
  })
})

function createSnapshot(
  rightPanelTab: NonNullable<StoreSnapshot['harness']>['layout']['rightPanelTab'],
): StoreSnapshot {
  return {
    schemaVersion: SCENARIO_SCHEMA_VERSION,
    wallet: { gc: 0, sc: 0 },
    ui: {
      dialogs: { ...DEFAULT_DIALOGS_SNAPSHOT },
      sidebar: { isOpen: false },
      animation: { replayTrigger: 0, selectedType: 'stagger-inview' },
    },
    questline: {
      buttonState: 'default',
      headerState: 'active',
      isAnimating: false,
      questStates: {},
      rewardsState: 'active',
    },
    animationParameters: {},
    harness: {
      brand: 'playfame',
      backoffice: { activeView: 'RandomRewardInstancesView' },
      layout: {
        accent: 'magenta',
        activeMode: 'fe',
        boCategory: 'account',
        leftPanelTab: 'features',
        rightPanelTab,
        showLeftPanel: true,
        showRightPanel: true,
        theme: 'light',
      },
      viewport: {
        mode: 'fixedWidth',
        selectedDeviceId: 'iphone-16-pro',
        selectedFixedWidth: 414,
      },
    },
  }
}

function createBackofficeHarness(
  boCategory: NonNullable<StoreSnapshot['harness']>['layout']['boCategory'],
  backoffice: NonNullable<StoreSnapshot['harness']>['backoffice'],
): NonNullable<StoreSnapshot['harness']> {
  return {
    brand: 'playfame',
    layout: {
      activeMode: 'bo',
      accent: 'magenta',
      boCategory,
      leftPanelTab: 'features',
      rightPanelTab: 'chainoffer',
      showLeftPanel: false,
      showRightPanel: false,
      theme: 'light',
    },
    backoffice,
    viewport: {
      mode: 'fixedWidth',
      selectedDeviceId: 'iphone-16-pro',
      selectedFixedWidth: 414,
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
