/**
 * Mock Livestream Data
 *
 * Provides mock data for the creator livestream feature.
 * Includes creator streams, chat messages, viewers, and Play Together sessions.
 *
 * @module data/mockLivestreamData
 */

import type {
  Livestream,
  StreamChatMessage,
  StreamViewer,
  PlayTogetherSession,
  PlayTogetherRoundStats,
} from '@/app/types/livestream'
import { createTimestampId } from '@/shared/utils/ids'

type RngFunction = () => number
import { DEFAULT_ALLOWED_WAGERS } from '@/app/types/livestream'
import type { Creator } from '@/app/types/creator'

const MOCK_LIVESTREAM_FIXTURE_NOW = Date.UTC(2030, 0, 1, 12)

/* -----------------------------------------------------------------------------
 * Mock Creators for Livestreams
 * -------------------------------------------------------------------------- */

const mockLiveCreators: Creator[] = [
  {
    code: 'stacey-creator-001',
    remoteCode: '1abcb0a0/1111190647711',
    handle: '@staceyslots',
    displayName: "Stacey's High Limit Slots",
    description: 'High stakes slots action every day! Join me for big wins and exciting gameplay.',
    avatarImageUrl: '/assets/images/creators/stacey.webp',
    bannerImageUrl: '/assets/images/creators/stacey-banner.webp',
    followersCount: 45230,
    referralsCount: 1234,
    visible: true,
    active: true,
    chatEnabled: true,
    chatGroupCode: 'stacey-stream-chat',
    socialLinks: [
      { platform: 'twitter', url: 'https://twitter.com/staceyslots', label: '@staceyslots' },
      { platform: 'youtube', url: 'https://youtube.com/@staceyslots', label: 'StaceySlots' },
    ],
  },
  {
    code: 'jackpot-jimmy-001',
    remoteCode: '2bcdb1b1/2222290748822',
    handle: '@jackpotjimmy',
    displayName: 'Jackpot Jimmy',
    description: 'Chasing jackpots and having fun! Come hang out with the community.',
    avatarImageUrl: '/assets/images/creators/jimmy.webp',
    bannerImageUrl: '/assets/images/creators/jimmy-banner.webp',
    followersCount: 23450,
    referralsCount: 567,
    visible: true,
    active: true,
    chatEnabled: true,
    chatGroupCode: 'jimmy-stream-chat',
  },
  {
    code: 'lucky-lisa-001',
    remoteCode: '3cde2c2c/3333390859933',
    handle: '@luckylisa',
    displayName: 'Lucky Lisa Gaming',
    description: 'Daily streams with great vibes. Lets win together!',
    avatarImageUrl: '/assets/images/creators/lisa.webp',
    bannerImageUrl: '/assets/images/creators/lisa-banner.webp',
    followersCount: 18900,
    referralsCount: 432,
    visible: true,
    active: true,
    chatEnabled: true,
    chatGroupCode: 'lisa-stream-chat',
  },
]

/* -----------------------------------------------------------------------------
 * Mock Chat Messages
 * -------------------------------------------------------------------------- */

const mockChatMessages: StreamChatMessage[] = [
  {
    id: 'msg-001',
    type: 'system',
    senderName: 'System',
    text: 'Welcome to the stream! Be respectful and have fun.',
    timestamp: MOCK_LIVESTREAM_FIXTURE_NOW - 300000,
  },
  {
    id: 'msg-002',
    type: 'message',
    senderName: 'SlotFan42',
    senderAvatar: '/assets/images/avatars/user1.webp',
    text: 'Hey everyone! Excited for todays stream',
    timestamp: MOCK_LIVESTREAM_FIXTURE_NOW - 280000,
    isSubscriber: true,
  },
  {
    id: 'msg-003',
    type: 'follow',
    senderName: 'NewPlayer2024',
    text: 'just followed the channel!',
    timestamp: MOCK_LIVESTREAM_FIXTURE_NOW - 260000,
  },
  {
    id: 'msg-004',
    type: 'message',
    senderName: 'BigWinBob',
    senderAvatar: '/assets/images/avatars/user2.webp',
    text: 'That last spin was insane!!! 🎰',
    timestamp: MOCK_LIVESTREAM_FIXTURE_NOW - 240000,
    isVip: true,
  },
  {
    id: 'msg-005',
    type: 'tip',
    senderName: 'GenerousGary',
    senderAvatar: '/assets/images/avatars/user3.webp',
    text: 'sent a tip!',
    timestamp: MOCK_LIVESTREAM_FIXTURE_NOW - 220000,
    amount: 100,
    currency: 'GC',
    isVip: true,
  },
  {
    id: 'msg-006',
    type: 'message',
    senderName: 'CasinoQueen',
    senderAvatar: '/assets/images/avatars/user4.webp',
    text: 'Love this game! What bet are you on?',
    timestamp: MOCK_LIVESTREAM_FIXTURE_NOW - 200000,
    isSubscriber: true,
  },
  {
    id: 'msg-007',
    type: 'message',
    senderName: 'LuckyLou',
    text: 'First time watching, this is awesome!',
    timestamp: MOCK_LIVESTREAM_FIXTURE_NOW - 180000,
  },
  {
    id: 'msg-008',
    type: 'gift',
    senderName: 'SuperFan99',
    senderAvatar: '/assets/images/avatars/user5.webp',
    text: 'sent a gift 🎁',
    timestamp: MOCK_LIVESTREAM_FIXTURE_NOW - 160000,
    amount: 500,
    currency: 'GC',
    isVip: true,
  },
  {
    id: 'msg-009',
    type: 'message',
    senderName: 'ModMike',
    senderAvatar: '/assets/images/avatars/mod.webp',
    text: 'Remember to follow for notifications when we go live!',
    timestamp: MOCK_LIVESTREAM_FIXTURE_NOW - 140000,
    isModerator: true,
  },
  {
    id: 'msg-010',
    type: 'message',
    senderName: 'SpinMaster',
    text: 'Play Together is so fun! Just joined the session',
    timestamp: MOCK_LIVESTREAM_FIXTURE_NOW - 120000,
    isSubscriber: true,
  },
  {
    id: 'msg-011',
    type: 'message',
    senderName: 'WinnerWendy',
    senderAvatar: '/assets/images/avatars/user6.webp',
    text: 'OMG that bonus round!!! 🔥🔥🔥',
    timestamp: MOCK_LIVESTREAM_FIXTURE_NOW - 100000,
  },
  {
    id: 'msg-012',
    type: 'message',
    senderName: 'ChillCharlie',
    text: 'Good vibes today, lets get some wins!',
    timestamp: MOCK_LIVESTREAM_FIXTURE_NOW - 80000,
  },
  {
    id: 'msg-013',
    type: 'follow',
    senderName: 'SlotsNewbie',
    text: 'just followed the channel!',
    timestamp: MOCK_LIVESTREAM_FIXTURE_NOW - 60000,
  },
  {
    id: 'msg-014',
    type: 'message',
    senderName: 'HighRoller88',
    senderAvatar: '/assets/images/avatars/user7.webp',
    text: 'Try Sweet Bonanza next!',
    timestamp: MOCK_LIVESTREAM_FIXTURE_NOW - 40000,
    isVip: true,
  },
  {
    id: 'msg-015',
    type: 'message',
    senderName: 'FunnyFrank',
    text: 'Chat moving so fast no one will see I love slots',
    timestamp: MOCK_LIVESTREAM_FIXTURE_NOW - 20000,
  },
]

/* -----------------------------------------------------------------------------
 * Mock Viewers
 * -------------------------------------------------------------------------- */

const mockViewers: StreamViewer[] = [
  {
    id: 'viewer-001',
    displayName: 'BigWinBob',
    avatarUrl: '/assets/images/avatars/user2.webp',
    isVip: true,
    isFollowing: true,
    joinedAt: MOCK_LIVESTREAM_FIXTURE_NOW - 3600000,
  },
  {
    id: 'viewer-002',
    displayName: 'GenerousGary',
    avatarUrl: '/assets/images/avatars/user3.webp',
    isVip: true,
    isFollowing: true,
    joinedAt: MOCK_LIVESTREAM_FIXTURE_NOW - 3200000,
  },
  {
    id: 'viewer-003',
    displayName: 'ModMike',
    avatarUrl: '/assets/images/avatars/mod.webp',
    isVip: false,
    isFollowing: true,
    joinedAt: MOCK_LIVESTREAM_FIXTURE_NOW - 3000000,
  },
  {
    id: 'viewer-004',
    displayName: 'CasinoQueen',
    avatarUrl: '/assets/images/avatars/user4.webp',
    isVip: false,
    isFollowing: true,
    joinedAt: MOCK_LIVESTREAM_FIXTURE_NOW - 2500000,
  },
  {
    id: 'viewer-005',
    displayName: 'SuperFan99',
    avatarUrl: '/assets/images/avatars/user5.webp',
    isVip: true,
    isFollowing: true,
    joinedAt: MOCK_LIVESTREAM_FIXTURE_NOW - 2000000,
  },
]

/* -----------------------------------------------------------------------------
 * Mock Play Together Session - Production-like structure
 * -------------------------------------------------------------------------- */

/**
 * Generate mock multiplier history
 */
function generateMockMultiplierHistory(): PlayTogetherRoundStats[] {
  const history: PlayTogetherRoundStats[] = []
  const baseTime = MOCK_LIVESTREAM_FIXTURE_NOW - 1800000
  const multipliers = [1.2, 0, 3.5, 0, 0, 8.2, 1.1, 0, 15.4, 2.1, 0, 0, 5.8, 0, 42.5]

  multipliers.forEach((multiplier, index) => {
    history.push({
      multiplier,
      timestamp: baseTime + index * 60000,
      winPerCurrency: {
        GC: multiplier * 100,
        SC: multiplier * 2.5,
      },
    })
  })

  return history
}

const mockMultiplierHistory = generateMockMultiplierHistory()

const mockPlayTogetherSession: PlayTogetherSession = {
  id: 'pt-session-001',
  creatorCode: 'stacey-creator-001',
  status: 'active',
  gameCode: 'oa_sweet_bonanza',
  gameTitle: 'Sweet Bonanza',
  gameThumbnail: '/assets/images/game-thumbnails/oa_sweet_bonanza.webp',
  participantCount: 127,
  maxParticipants: 500,
  creatorBet: 2.5,
  userBet: 2.5,
  userRounds: 50,
  roundsPlayed: 15,
  totalBet: 37.5,
  totalWin: 125.5,
  currency: 'SC',
  startedAt: MOCK_LIVESTREAM_FIXTURE_NOW - 1800000, // 30 minutes ago
  lastWinAmount: 125.5,
  maxMultiplier: 42.5,
  multiplierHistory: mockMultiplierHistory,
  allowedWagers: DEFAULT_ALLOWED_WAGERS,
}

/* -----------------------------------------------------------------------------
 * Mock Livestreams
 * -------------------------------------------------------------------------- */

/** Safe indexed access into mockLiveCreators. Throws on out-of-bounds. */
function creatorAt(index: number): Creator {
  const c = mockLiveCreators[index]
  if (c === undefined) {
    throw new Error(`mockLiveCreators[${String(index)}] is undefined`)
  }
  return c
}

const mockLivestreams: Livestream[] = [
  {
    id: 'stream-001',
    creator: creatorAt(0),
    status: 'live',
    title: '🔥 HIGH LIMIT SLOTS - $100 SPINS! 💰',
    description: 'Going big today! Come watch the action and join Play Together!',
    category: 'Slots',
    viewerCount: 1247,
    peakViewerCount: 1583,
    startedAt: MOCK_LIVESTREAM_FIXTURE_NOW - 7200000, // 2 hours ago
    thumbnailUrl: '/assets/images/stream-thumbnails/stacey-live.webp',
    videoUrl: '/assets/videos/stream.mp4',
    chatEnabled: true,
    playTogether: mockPlayTogetherSession,
    recentMessages: mockChatMessages,
    featuredViewers: mockViewers,
  },
  {
    id: 'stream-002',
    creator: creatorAt(1),
    status: 'live',
    title: 'Jackpot Hunting Session! 🎰',
    description: 'Lets find some jackpots together!',
    category: 'Slots',
    viewerCount: 456,
    peakViewerCount: 612,
    startedAt: MOCK_LIVESTREAM_FIXTURE_NOW - 3600000, // 1 hour ago
    videoUrl: '/assets/videos/stream.mp4',
    chatEnabled: true,
    playTogether: {
      ...mockPlayTogetherSession,
      id: 'pt-session-002',
      creatorCode: 'jackpot-jimmy-001',
      gameCode: 'oa_gates_of_olympus',
      gameTitle: 'Gates of Olympus',
      gameThumbnail: '/assets/images/game-thumbnails/oa_gates_of_olympus.webp',
      participantCount: 89,
      creatorBet: 1.0,
      userBet: 1.0,
      maxMultiplier: 28.7,
    },
    recentMessages: mockChatMessages.slice(5, 15),
    featuredViewers: mockViewers.slice(0, 3),
  },
  {
    id: 'stream-003',
    creator: creatorAt(2),
    status: 'live',
    title: 'Chill Stream - Lets Win! 🍀',
    description: 'Relaxed vibes and good times. Come hang out!',
    category: 'Slots',
    viewerCount: 234,
    peakViewerCount: 298,
    startedAt: MOCK_LIVESTREAM_FIXTURE_NOW - 5400000, // 1.5 hours ago
    videoUrl: '/assets/videos/stream.mp4',
    chatEnabled: true,
    recentMessages: mockChatMessages.slice(0, 10),
    featuredViewers: mockViewers.slice(2, 5),
  },
]

/* -----------------------------------------------------------------------------
 * Data Access Functions
 * -------------------------------------------------------------------------- */

/**
 * Get a livestream by creator handle
 */
export function getLivestreamByHandle(handle: string): Livestream | null {
  // Remove @ if present
  const normalizedHandle = handle.startsWith('@') ? handle : `@${handle}`
  return mockLivestreams.find((stream) => stream.creator.handle === normalizedHandle) ?? null
}

/**
 * Get a livestream by ID
 */
export function getLivestreamById(id: string): Livestream | null {
  return mockLivestreams.find((stream) => stream.id === id) ?? null
}

/**
 * Get all live streams
 */
export function getAllLivestreams(): Livestream[] {
  return mockLivestreams.filter((stream) => stream.status === 'live')
}

/**
 * Get mock chat messages for a stream
 */
export function getMockChatMessages(): StreamChatMessage[] {
  return [...mockChatMessages]
}

/**
 * Get mock viewers for a stream
 */
export function getMockViewers(): StreamViewer[] {
  return [...mockViewers]
}

/**
 * Get mock Play Together session
 */
export function getMockPlayTogetherSession(): PlayTogetherSession {
  return { ...mockPlayTogetherSession }
}

/**
 * Generate a new mock chat message
 */
export function generateMockMessage(
  senderName: string,
  text: string,
  rng: RngFunction = Math.random,
): StreamChatMessage {
  const timestamp = Date.now()

  return {
    id: createTimestampId('msg', { now: () => timestamp, rng, suffixLength: 7 }),
    type: 'message',
    senderName,
    text,
    timestamp,
  }
}

/**
 * Get random chat messages for simulation
 */
const randomMessages = [
  'Nice win! 🎉',
  'Lets go!!! 🔥',
  'This game is fire!',
  'Love this stream!',
  'How much is the bet?',
  'Can we see bonus round?',
  'HUGE WIN incoming!',
  'Chat is vibing today',
  'First time here, love it!',
  'Play Together is awesome!',
  'Greetings from Brazil! 🇧🇷',
  'Good luck everyone!',
  'These graphics are amazing',
  'Next game suggestion?',
  'Been watching for 2 hours!',
]

const randomNames = [
  'SlotsFan2024',
  'LuckyPlayer',
  'CasinoKing',
  'WinnerWinner',
  'SpinMaster',
  'JackpotHunter',
  'BonusChaser',
  'BigBetBob',
  'SmallBetSally',
  'ChillVibes',
  'NewbieGamer',
  'ProPlayer99',
  'StreamWatcher',
  'ChatHero',
  'GoodLuckCharm',
]

/**
 * Generate a random simulated chat message
 */
export function generateRandomChatMessage(rng: RngFunction = Math.random): StreamChatMessage {
  const timestamp = Date.now()
  const randomText = randomMessages[Math.floor(rng() * randomMessages.length)] ?? 'Nice win!'
  const randomName = randomNames[Math.floor(rng() * randomNames.length)] ?? 'Player'
  const isVip = rng() < 0.1
  const isSubscriber = rng() < 0.3

  return {
    id: createTimestampId('msg', { now: () => timestamp, rng, suffixLength: 7 }),
    type: 'message',
    senderName: randomName,
    text: randomText,
    timestamp,
    isVip,
    isSubscriber,
  }
}

/**
 * Export mock creators for use elsewhere
 */
export { mockLiveCreators }
