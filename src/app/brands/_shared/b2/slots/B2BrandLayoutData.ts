import type { BrandId } from '@/app/brands/_types'

export type B2BrandIconName =
  | 'bell'
  | 'cards'
  | 'dice'
  | 'gift'
  | 'grid'
  | 'heart'
  | 'home'
  | 'menu'
  | 'rocket'
  | 'search'
  | 'shield'
  | 'spade'
  | 'sparkles'
  | 'star'
  | 'store'
  | 'ticket'
  | 'trophy'
  | 'user'
  | 'zap'

export interface B2BrandNavLink {
  id: string
  label: string
  href: string
  icon: B2BrandIconName
  badge?: string
}

export interface B2BrandBanner {
  id: string
  eyebrow: string
  title: string
  copy: string
  href: string
  icon: B2BrandIconName
  variant: 'primary' | 'secondary' | 'tertiary'
  image?: string
}

export interface B2BrandPromotion {
  id: string
  title: string
  eyebrow: string
  copy: string
  cta: string
  image?: string
}

export interface B2BrandBottomActionIcons {
  search: string
  notifications: string
  menu: string
}

export interface B2BrandBottomActionBadges {
  notifications?: string
  menu?: string
}

export interface B2BrandProfileData {
  accountId: string
  personalInfo: {
    firstName: string
    lastName: string
    email: string
    dateOfBirth: string
    phone: string
    address: string
    city: string
    state: string
    zipCode: string
    country: string
  }
  communicationPrefs: {
    email: boolean
    push: boolean
    sms: boolean
  }
}

export interface B2BrandLayoutConfig {
  brandId: BrandId
  testIdPrefix: string
  showLoyaltyEntry: boolean
  supportEmail: string
  bottomActionIcons: B2BrandBottomActionIcons
  bottomActionBadges: B2BrandBottomActionBadges
  categoryLinks: B2BrandNavLink[]
  drawerPrimaryLinks: B2BrandNavLink[]
  drawerGameLinks: B2BrandNavLink[]
  drawerPromoLinks: B2BrandNavLink[]
  banners: B2BrandBanner[]
  promotions: B2BrandPromotion[]
  profile: B2BrandProfileData
}

const SPINDOO_PROFILE: B2BrandProfileData = {
  accountId: 'spindoo/spin-13579',
  personalInfo: {
    firstName: 'Sofia',
    lastName: 'Calder',
    email: 'sofia.calder@example.com',
    dateOfBirth: '01/15/1990',
    phone: '+1 (619) 555-0115',
    address: '88 Spin Street',
    city: 'Las Vegas',
    state: 'NV',
    zipCode: '89118',
    country: 'United States',
  },
  communicationPrefs: { email: true, push: true, sms: false },
}

const ACE_PROFILE: B2BrandProfileData = {
  accountId: 'ace/ace-97531',
  personalInfo: {
    firstName: 'Ava',
    lastName: 'Sterling',
    email: 'ava.sterling@example.com',
    dateOfBirth: '01/15/1990',
    phone: '+1 (619) 555-0164',
    address: '101 Ace Drive',
    city: 'Las Vegas',
    state: 'NV',
    zipCode: '89119',
    country: 'United States',
  },
  communicationPrefs: { email: true, push: true, sms: false },
}

const SPINDOO_CATEGORY_NAV: B2BrandNavLink[] = [
  { id: 'home', label: 'Social Casino', href: '/home', icon: 'home' },
  { id: 'recommend', label: 'Recommended Games', href: '/games/slots/best-for-you', icon: 'star' },
  { id: 'top', label: 'Popular Games', href: '/games/slots/popular', icon: 'sparkles' },
  { id: 'HAW', label: 'Hold and Win', href: '/games/slots/hold-and-win', icon: 'ticket' },
  { id: 'TRF', label: 'Cascading Reels', href: '/games/slots/cascading-n-tumble', icon: 'sparkles' },
  { id: 'new', label: 'New Slots', href: '/games/slots/newest', icon: 'star' },
  { id: 'slots', label: 'Slots', href: '/games/slots', icon: 'grid' },
  { id: 'PTF', label: 'Play the Feature', href: '/games/slots/play-the-feature', icon: 'gift' },
  { id: 'GCT', label: 'Exclusive GC Games', href: '/games/slots/exclusive-gc', icon: 'cards' },
  { id: 'infinite', label: 'Unlimited Play', href: '/games/slots/unlimited-play', icon: 'grid' },
]

const ACE_CATEGORY_NAV: B2BrandNavLink[] = [
  { id: 'home', label: 'Discover', href: '/home', icon: 'home' },
  { id: 'recommend', label: 'Recommended Games', href: '/games/slots/best-for-you', icon: 'star' },
  { id: 'top', label: 'Popular Games', href: '/games/slots/popular', icon: 'sparkles' },
  { id: 'HAW', label: 'Hold and Win', href: '/games/slots/hold-and-win', icon: 'ticket' },
  { id: 'TRF', label: 'Cascading Reels', href: '/games/slots/cascading-n-tumble', icon: 'sparkles' },
  { id: 'new', label: 'New Games', href: '/games/slots/newest', icon: 'star' },
  { id: 'slots', label: 'Slots', href: '/games/slots', icon: 'grid' },
  { id: 'PTF', label: 'Play the Feature', href: '/games/slots/play-the-feature', icon: 'gift' },
  { id: 'GCT', label: 'Exclusive GC Games', href: '/games/slots/exclusive-gc', icon: 'shield' },
  { id: 'infinite', label: 'Unlimited Play', href: '/games/slots/unlimited-play', icon: 'grid' },
]

const SPINDOO_DRAWER_CATEGORIES: B2BrandNavLink[] = [
  { id: 'recommend', label: 'Best For You', href: '/games/slots/best-for-you', icon: 'star' },
  { id: 'top', label: 'Top', href: '/games/slots/popular', icon: 'sparkles' },
  { id: 'last_played', label: 'Recently Played', href: '/games/slots/recently-played', icon: 'ticket' },
  { id: 'recnew', label: 'Recommended New', href: '/games/slots/recommended-new', icon: 'star' },
  { id: 'SNW', label: 'Spins & Wins', href: '/games/slots/spins-and-wins', icon: 'zap' },
  { id: 'PJP', label: 'Jackpot Play', href: '/games/slots/jackpot-play', icon: 'trophy' },
  { id: 'HAW', label: 'Hold & Win', href: '/games/slots/hold-and-win', icon: 'ticket' },
  { id: 'Cla', label: 'Classic', href: '/games/slots/classic-games', icon: 'spade' },
  { id: 'Meg', label: 'Megaways', href: '/games/slots/megaways', icon: 'rocket' },
  { id: 'TRF', label: 'Cascading', href: '/games/slots/cascading-n-tumble', icon: 'sparkles' },
  { id: 'new', label: 'New', href: '/games/slots/newest', icon: 'star' },
  { id: 'slots', label: 'Slots', href: '/games/slots', icon: 'grid' },
  { id: 'PTF', label: 'Feature', href: '/games/slots/play-the-feature', icon: 'gift' },
  { id: 'ARC', label: 'Arcade', href: '/games/arcade', icon: 'dice' },
  { id: 'GCT', label: 'Exclusive GC', href: '/games/slots/exclusive-gc', icon: 'cards' },
  { id: 'infinite', label: 'Unlimited Play', href: '/games/slots/unlimited-play', icon: 'grid' },
]

const ACE_DRAWER_CATEGORIES: B2BrandNavLink[] = [
  { id: 'recommend', label: 'Best For You', href: '/games/slots/best-for-you', icon: 'star' },
  { id: 'top', label: 'Top', href: '/games/slots/popular', icon: 'sparkles' },
  { id: 'last_played', label: 'Recently Played', href: '/games/slots/recently-played', icon: 'ticket' },
  { id: 'recnew', label: 'Recommended New', href: '/games/slots/recommended-new', icon: 'star' },
  { id: 'SNW', label: 'Spins & Wins', href: '/games/slots/spins-and-wins', icon: 'zap' },
  { id: 'HAW', label: 'Hold & Win', href: '/games/slots/hold-and-win', icon: 'ticket' },
  { id: 'Cla', label: 'Classic', href: '/games/slots/classic-games', icon: 'spade' },
  { id: 'Meg', label: 'Megaways', href: '/games/slots/megaways', icon: 'rocket' },
  { id: 'TRF', label: 'Cascading', href: '/games/slots/cascading-n-tumble', icon: 'sparkles' },
  { id: 'new', label: 'New', href: '/games/slots/newest', icon: 'star' },
  { id: 'slots', label: 'Slots', href: '/games/slots', icon: 'grid' },
  { id: 'SLINGO', label: 'Slingo', href: '/games/slingo', icon: 'cards' },
  { id: 'PTF', label: 'Feature', href: '/games/slots/play-the-feature', icon: 'gift' },
  { id: 'ARC', label: 'Arcade', href: '/games/arcade', icon: 'dice' },
  { id: 'GCT', label: 'Exclusive GC', href: '/games/slots/exclusive-gc', icon: 'shield' },
  { id: 'infinite', label: 'Unlimited Play', href: '/games/slots/unlimited-play', icon: 'grid' },
]

export const SPINDOO_B2_CONFIG: B2BrandLayoutConfig = {
  brandId: 'spindoo',
  testIdPrefix: 'spindoo',
  showLoyaltyEntry: true,
  supportEmail: 'support@spindoo.us',
  bottomActionIcons: {
    search: '/assets/images/spindoo/ui/search.svg',
    notifications: '/assets/images/spindoo/ui/bell.png',
    menu: '/assets/images/spindoo/ui/menu.png',
  },
  bottomActionBadges: { notifications: '3', menu: '7' },
  categoryLinks: SPINDOO_CATEGORY_NAV,
  drawerPrimaryLinks: [
    { id: 'home', label: 'Home', href: '/home', icon: 'home' },
    { id: 'shop', label: 'Gold Coins', href: '/gold-coins', icon: 'store' },
    { id: 'promotions', label: 'Promotions', href: '/promotions', icon: 'gift', badge: '3' },
  ],
  drawerGameLinks: SPINDOO_DRAWER_CATEGORIES,
  drawerPromoLinks: [
    { id: 'refer', label: 'Refer a Friend', href: '/refer-friend', icon: 'ticket' },
    { id: 'profile', label: 'My Profile', href: '/my-profile', icon: 'user' },
    { id: 'new-profile', label: 'New Profile', href: '/new-profile', icon: 'sparkles' },
    { id: 'support', label: 'Support', href: 'https://support.spindoo.us/hc/en-us/requests/new', icon: 'shield' },
  ],
  banners: [
    {
      id: 'vip-offer',
      eyebrow: 'VIP Offer',
      title: '99,999 GC + 99 Free SC',
      copy: '1 VIP Wheel Spin for $69.99.',
      href: '/gold-coins',
      icon: 'gift',
      variant: 'primary',
      image: '/assets/images/spindoo/banners-vip.png',
    },
    {
      id: 'mega-offer',
      eyebrow: 'Mega Offer',
      title: '33,333 GC + 22 Free SC',
      copy: '1 Mega Wheel Spin for $9.99.',
      href: '/gold-coins',
      icon: 'trophy',
      variant: 'secondary',
      image: '/assets/images/spindoo/banners-mega.png',
    },
    {
      id: 'sc-splash',
      eyebrow: 'SC Splash',
      title: '907.5 SC Prize Drop',
      copy: 'Join the SC prize drop this weekend.',
      href: '/promotions/summer-splash',
      icon: 'zap',
      variant: 'tertiary',
      image: '/assets/images/spindoo/banners-splash.png',
    },
  ],
  promotions: [
    {
      id: 'vip-offer',
      eyebrow: 'VIP Offer',
      title: '99,999 GC + 99 Free SC',
      copy: '1 VIP Wheel Spin for $69.99.',
      cta: 'Get Coins',
      image: '/assets/images/spindoo/banners-vip.png',
    },
    {
      id: 'mega-offer',
      eyebrow: 'Mega Offer',
      title: '33,333 GC + 22 Free SC',
      copy: '1 Mega Wheel Spin for $9.99.',
      cta: 'Get Coins',
      image: '/assets/images/spindoo/banners-mega.png',
    },
    {
      id: 'sc-splash',
      eyebrow: 'SC Splash',
      title: '907.5 SC Prize Drop',
      copy: 'Join the SC prize drop this weekend.',
      cta: 'Read More',
      image: '/assets/images/spindoo/banners-splash.png',
    },
  ],
  profile: SPINDOO_PROFILE,
}

export const ACE_B2_CONFIG: B2BrandLayoutConfig = {
  brandId: 'ace',
  testIdPrefix: 'ace',
  showLoyaltyEntry: false,
  supportEmail: 'support@ace.com',
  bottomActionIcons: {
    search: '/assets/images/ace/ui/search.png',
    notifications: '/assets/images/ace/ui/bell.svg',
    menu: '/assets/images/ace/ui/menu.png',
  },
  bottomActionBadges: { notifications: '2' },
  categoryLinks: ACE_CATEGORY_NAV,
  drawerPrimaryLinks: [
    { id: 'home', label: 'Home', href: '/home', icon: 'home' },
    { id: 'shop', label: 'Gold Coins', href: '/gold-coins', icon: 'store' },
    { id: 'promotions', label: 'Promotions', href: '/promotions', icon: 'gift', badge: '3' },
  ],
  drawerGameLinks: ACE_DRAWER_CATEGORIES,
  drawerPromoLinks: [
    { id: 'refer', label: 'Refer a Friend', href: '/refer-friend', icon: 'ticket' },
    { id: 'profile', label: 'My Profile', href: '/my-profile', icon: 'user' },
    { id: 'new-profile', label: 'New Profile', href: '/new-profile', icon: 'sparkles' },
    { id: 'support', label: 'Support', href: 'https://support.ace.com/hc/en-us/requests/new', icon: 'shield' },
  ],
  banners: [
    {
      id: 'vip-deal',
      eyebrow: 'VIP Deal',
      title: 'Rock It With Ace',
      copy: 'GC 250,000 for $74.99 + Free SC 100.',
      href: '/gold-coins',
      icon: 'spade',
      variant: 'primary',
      image: '/assets/images/ace/banner-main.jpg',
    },
    {
      id: 'welcome-offer',
      eyebrow: 'Welcome Offer',
      title: 'Game On',
      copy: 'GC 50,000 for $9.99 + Free SC 25.',
      href: '/gold-coins',
      icon: 'cards',
      variant: 'secondary',
      image: '/assets/images/ace/banner-game-on.jpg',
    },
    {
      id: 'loyalty-club',
      eyebrow: 'Loyalty Club',
      title: 'Time To Shine',
      copy: 'Rewards get brighter.',
      href: '/promotions/daily-rewards',
      icon: 'gift',
      variant: 'tertiary',
      image: '/assets/images/ace/banner-loyalty.png',
    },
  ],
  promotions: [
    {
      id: 'vip-deal',
      eyebrow: 'VIP Deal',
      title: 'Rock It With Ace',
      copy: 'GC 250,000 for $74.99 + Free SC 100.',
      cta: 'Get Coins',
      image: '/assets/images/ace/banner-main.jpg',
    },
    {
      id: 'welcome-offer',
      eyebrow: 'Welcome Offer',
      title: 'Game On',
      copy: 'GC 50,000 for $9.99 + Free SC 25.',
      cta: 'Get Coins',
      image: '/assets/images/ace/banner-game-on.jpg',
    },
    {
      id: 'loyalty-club',
      eyebrow: 'Loyalty Club',
      title: 'Time To Shine',
      copy: 'Rewards get brighter.',
      cta: 'Read More',
      image: '/assets/images/ace/banner-loyalty.png',
    },
  ],
  profile: ACE_PROFILE,
}
