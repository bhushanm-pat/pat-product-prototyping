export type WelcomeBonusType = 'FS' | 'GC' | 'SC'

export interface WelcomeBonusVisual {
  color: string
  icon: string
  label: string
}

export interface WelcomeBonus {
  type: WelcomeBonusType
  amount: number
}

export interface WelcomeBonusSegment {
  amountLabel: string
  color: string
  id: string
  separator: string
  type: WelcomeBonusType
}

export interface LegalLink {
  href: string
  label: string
}

export interface SparklePosition {
  delay: number
  id: number
  left: string
  top: string
}

const SPARKLE_COUNT = 8

type RngFunction = () => number

export const WELCOME_BONUS_CONFIG: Record<WelcomeBonusType, WelcomeBonusVisual> = {
  GC: {
    label: 'Gold Coins',
    icon: '/assets/images/rewards/gold-coins.webp',
    color: 'var(--color-gold)',
  },
  SC: {
    label: 'Sweepstake Coins',
    icon: '/assets/images/rewards/sweeps-coins.webp',
    color: 'var(--color-success)',
  },
  FS: {
    label: 'Free Spins',
    icon: '/assets/images/rewards/free-spins.webp',
    color: 'var(--color-cyan-400)',
  },
}

export const PLAYFAME_LEGAL_LINKS: LegalLink[] = [
  { label: 'Sweepstakes Rules', href: 'https://www.playfame.com/sweepstakes-rules' },
  { label: 'Terms of Use', href: 'https://www.playfame.com/terms' },
  { label: 'Privacy Policy', href: 'https://www.playfame.com/privacy' },
]

export const LEGAL_LINKS_BY_BRAND: Record<string, LegalLink[]> = {
  playfame: PLAYFAME_LEGAL_LINKS,
  megabonanza: [
    { label: 'Sweepstakes Rules', href: 'https://www.megabonanza.com/sweepstakes-rules' },
    { label: 'Terms of Use', href: 'https://www.megabonanza.com/terms' },
    { label: 'Privacy Policy', href: 'https://www.megabonanza.com/privacy' },
  ],
  jackpota: [
    { label: 'Sweepstakes Rules', href: 'https://www.jackpota.com/sweepstakes-rules' },
    { label: 'Terms of Use', href: 'https://www.jackpota.com/terms' },
    { label: 'Privacy Policy', href: 'https://www.jackpota.com/privacy' },
  ],
  spindoo: [
    { label: 'Sweepstakes Rules', href: 'https://www.spindoo.us/sweepstakes-rules' },
    { label: 'Terms of Use', href: 'https://www.spindoo.us/terms' },
    { label: 'Privacy Policy', href: 'https://www.spindoo.us/privacy' },
  ],
  ace: [
    { label: 'Sweepstakes Rules', href: 'https://www.ace.com/sweepstakes-rules' },
    { label: 'Terms of Use', href: 'https://www.ace.com/terms-of-service' },
    { label: 'Privacy Policy', href: 'https://www.ace.com/privacy' },
  ],
}

/**
 * Returns legal links for a brand, falling back to PlayFame links for prototype coverage.
 */
export function getWelcomeLegalLinks(brandId: string): LegalLink[] {
  return LEGAL_LINKS_BY_BRAND[brandId] ?? PLAYFAME_LEGAL_LINKS
}

/**
 * Returns the compact brand mark text shown inside the modal logo.
 */
export function getWelcomeBrandAbbrev(abbreviation: string | undefined): string {
  return abbreviation ?? 'PF'
}

/**
 * Builds formatted welcome-bonus text segments with English list punctuation.
 */
export function createWelcomeBonusSegments(welcomeBonus: readonly WelcomeBonus[]): WelcomeBonusSegment[] {
  return welcomeBonus.map((bonus, index) => {
    const config = WELCOME_BONUS_CONFIG[bonus.type]

    return {
      id: `${bonus.type}-${String(index)}`,
      amountLabel: bonus.amount.toLocaleString(),
      color: config.color,
      separator: getWelcomeBonusSeparator(index, welcomeBonus.length),
      type: bonus.type,
    }
  })
}

function getWelcomeBonusSeparator(index: number, total: number): string {
  if (index === total - 1) return ''
  if (index === total - 2) return ' and '
  return ', '
}

/**
 * Creates fixed sparkle positions for one modal mount.
 */
export function createWelcomeSparkles(rng: RngFunction = Math.random): SparklePosition[] {
  return Array.from({ length: SPARKLE_COUNT }, (_, id) => ({
    id,
    left: `${String(10 + rng() * 80)}%`,
    top: `${String(10 + rng() * 30)}%`,
    delay: id * 0.3,
  }))
}
