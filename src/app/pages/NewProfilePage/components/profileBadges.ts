import {
  Bell,
  Crown,
  Dices,
  Link2,
  Mail,
  Medal,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Trophy,
  UserRound,
  type LucideIcon,
} from 'lucide-react'

export interface ProfileBadgeInput {
  kycVerified: boolean
  emailVerified: boolean
  createdAt: string
  hasPlayedGames: boolean
  loyaltyRank: number | null
  oauthLinked: boolean
  isInfluencer: boolean
  newsletterSubscribed: boolean
}

export type BadgeVariant = 'green' | 'gray' | 'gold' | 'silver' | 'purple' | 'pink' | 'blue' | 'teal' | 'default'

export interface Badge {
  id: string
  label: string
  icon: LucideIcon
  variant: BadgeVariant
}

const MAX_BADGES = 4
const DAYS_MS = 1000 * 60 * 60 * 24

function getAccountAgeDays(createdAt: string, nowMs: number): number {
  const created = new Date(createdAt)
  if (Number.isNaN(created.getTime())) return 0
  return Math.max(0, Math.floor((nowMs - created.getTime()) / DAYS_MS))
}

function getAgeBadge(ageDays: number): Badge {
  if (ageDays < 14) {
    return { id: 'new-member', label: 'New Member', icon: Sparkles, variant: 'gold' }
  }
  if (ageDays < 180) {
    return { id: 'regular', label: 'Regular', icon: UserRound, variant: 'default' }
  }
  if (ageDays < 730) {
    return { id: 'veteran', label: 'Veteran', icon: Medal, variant: 'silver' }
  }
  return { id: 'og', label: 'OG', icon: Trophy, variant: 'gold' }
}

/** Computes up to 4 badge chips from user data, in priority order. */
export function computeProfileBadges(input: ProfileBadgeInput, nowMs = Date.now()): Badge[] {
  const candidates: Badge[] = []

  // Priority 1: Verified / Unverified (exactly one)
  if (input.kycVerified) {
    candidates.push({ id: 'verified', label: 'Verified', icon: ShieldCheck, variant: 'green' })
  } else {
    candidates.push({ id: 'unverified', label: 'Unverified', icon: ShieldAlert, variant: 'gray' })
  }

  // Priority 2: Age badge (exactly one)
  candidates.push(getAgeBadge(getAccountAgeDays(input.createdAt, nowMs)))

  // Priority 3: Creator
  if (input.isInfluencer) {
    candidates.push({ id: 'creator', label: 'Creator', icon: Star, variant: 'pink' })
  }

  // Priority 4: High Roller
  if (input.loyaltyRank != null && input.loyaltyRank >= 5) {
    candidates.push({ id: 'high-roller', label: 'High Roller', icon: Crown, variant: 'gold' })
  }

  // Priority 5: First Spin
  if (input.hasPlayedGames) {
    candidates.push({ id: 'first-spin', label: 'First Spin', icon: Dices, variant: 'purple' })
  }

  // Priority 6: Social Butterfly
  if (input.oauthLinked) {
    candidates.push({ id: 'social-butterfly', label: 'Social Butterfly', icon: Link2, variant: 'blue' })
  }

  // Priority 7: Email Confirmed
  if (input.emailVerified) {
    candidates.push({ id: 'email-confirmed', label: 'Email Confirmed', icon: Mail, variant: 'blue' })
  }

  // Priority 8: Newsletter Sub
  if (input.newsletterSubscribed) {
    candidates.push({ id: 'newsletter-sub', label: 'Newsletter Sub', icon: Bell, variant: 'teal' })
  }

  return candidates.slice(0, MAX_BADGES)
}
