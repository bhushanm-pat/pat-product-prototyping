export interface JackpotaCategoryLink {
  id: string
  label: string
  href: string
  icon: string
}

export interface JackpotaDrawerLink {
  label: string
  href?: string
  icon: string
  badge?: string
}

const JACKPOTA_MENU_ICON_BASE = '/assets/images/jackpota/menu'

const menuIcon = (fileName: string) => `${JACKPOTA_MENU_ICON_BASE}/${fileName}`

export const JACKPOTA_GC_ICON = '/assets/images/jackpota/currencies/gc/coin-single.svg'
export const JACKPOTA_SC_ICON = '/assets/images/jackpota/currencies/sc/coin-single.svg'
export const JACKPOTA_GIFT_ICON = '/assets/images/jackpota/icons/gift_icon_mobile.png'
export const JACKPOTA_REWARD_ICON = '/assets/images/jackpota/rewards/reward.svg'
export const JACKPOTA_REWARD_EMPTY_ICON = '/assets/images/jackpota/rewards/reserve.png'
export const JACKPOTA_REWARD_ARROW_ICON = '/assets/images/jackpota/rewards/arrow-right.svg'
export const JACKPOTA_ACCORDION_ICON = menuIcon('accordion_down2.svg')
export const JACKPOTA_MENU_ARROW_ICON = menuIcon('arrow_down.svg')
export const JACKPOTA_RECENT_ICON = menuIcon('access-time.svg')
export const JACKPOTA_FAVORITE_ICON = menuIcon('favorite.svg')
export const JACKPOTA_SOCIAL_CASINO_ICON = menuIcon('slots.svg')
export const JACKPOTA_BOTTOM_SEARCH_ICON = menuIcon('search.png')
export const JACKPOTA_BOTTOM_BELL_ICON = menuIcon('bell-icon-bot-nav.svg')
export const JACKPOTA_BOTTOM_MENU_ICON = menuIcon('menu.svg')
export const JACKPOTA_BOTTOM_CLOSE_ICON = menuIcon('close.png')

export const JACKPOTA_CATEGORY_LINKS: JackpotaCategoryLink[] = [
  { id: 'home', label: 'Home', href: '/home', icon: menuIcon('home.svg') },
  { id: 'recommend', label: 'For You', href: '/games/slots/best-for-you', icon: menuIcon('star-double.svg') },
  { id: 'slots', label: 'All Games', href: '/games/slots', icon: menuIcon('slots.svg') },
  { id: 'top', label: 'Popular', href: '/games/slots/popular', icon: menuIcon('fire.svg') },
  { id: 'new', label: 'New Games', href: '/games/slots/newest', icon: menuIcon('new.svg') },
  { id: 'JPTEXCL', label: 'Jackpota Exclusive', href: '/games/slots/jackpotaexclusive', icon: menuIcon('diamond.svg') },
  { id: 'HAW', label: 'Hold and Win', href: '/games/slots/hold-and-win', icon: menuIcon('wheel.svg') },
  { id: 'Cla', label: 'Classic', href: '/games/slots/classic-games', icon: menuIcon('rocket.svg') },
  { id: '3potsmania', label: '3 Pots Mania', href: '/games/slots/3potsmania', icon: menuIcon('3potsmania.svg') },
  { id: 'LIVE', label: 'Social Live Casino', href: '/games/live-dealer', icon: menuIcon('social_casino.svg') },
  { id: 'Meg', label: 'Megaways', href: '/games/slots/megaways', icon: menuIcon('megaways.svg') },
  { id: 'ARC', label: 'Arcade', href: '/games/arcade', icon: menuIcon('arcade.svg') },
  { id: 'infinite', label: 'Unlimited Play', href: '/games/slots/unlimited-play', icon: menuIcon('auto-mode.svg') },
]

export const DRAWER_PRIMARY_LINKS: JackpotaDrawerLink[] = [
  { label: 'Home', href: '/home', icon: menuIcon('home.svg') },
  { label: 'For You', href: '/games/slots/best-for-you', icon: menuIcon('star-double.svg') },
]

export const DRAWER_SOCIAL_CASINO_LINKS: JackpotaDrawerLink[] = [
  { label: 'All Games', href: '/games/slots', icon: menuIcon('slots.svg') },
  { label: 'Popular', href: '/games/slots/popular', icon: menuIcon('fire.svg') },
  { label: 'New Games', href: '/games/slots/newest', icon: menuIcon('new.svg') },
  { label: 'Jackpota Exclusive', href: '/games/slots/jackpotaexclusive', icon: menuIcon('diamond.svg') },
  { label: 'Hold and Win', href: '/games/slots/hold-and-win', icon: menuIcon('wheel.svg') },
  { label: 'Classic', href: '/games/slots/classic-games', icon: menuIcon('rocket.svg') },
  { label: '3 Pots Mania', href: '/games/slots/3potsmania', icon: menuIcon('3potsmania.svg') },
  { label: 'Social Live Casino', href: '/games/live-dealer', icon: menuIcon('social_casino.svg') },
  { label: 'Megaways', href: '/games/slots/megaways', icon: menuIcon('megaways.svg') },
  { label: 'Arcade', href: '/games/arcade', icon: menuIcon('arcade.svg') },
  { label: 'Unlimited Play', href: '/games/slots/unlimited-play', icon: menuIcon('auto-mode.svg') },
]

export const DRAWER_PROMO_LINKS: JackpotaDrawerLink[] = [
  { label: 'Add to Home', icon: menuIcon('install_app.svg') },
  { label: 'Promotions', href: '/promotions', icon: menuIcon('promo.svg'), badge: '4' },
  { label: 'Earn GC 200k + SC 100 free', href: '/refer-friend', icon: menuIcon('refer.svg') },
  { label: 'Support', href: 'https://support.jackpota.com/hc/en-us/requests/new', icon: menuIcon('support.svg') },
]

export const DRAWER_ACCOUNT_LINKS: JackpotaDrawerLink[] = [
  { label: 'Transaction History', href: '/transactions', icon: menuIcon('wallet.svg') },
  { label: 'My Account', href: '/my-profile', icon: menuIcon('profile.svg') },
  { label: 'New Profile', href: '/new-profile', icon: menuIcon('profile.svg') },
]
