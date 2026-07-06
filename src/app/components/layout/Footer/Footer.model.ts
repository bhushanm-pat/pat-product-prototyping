export interface FooterLink {
  id: string
  text: string
}

export interface FooterBrandData {
  aboutLinks: FooterLink[]
  brandName: string
  gameCategoryLinks: FooterLink[]
  legalSuffix: string
  legalText: string
  legalText2: string
  noticeOwner: string
  phoneNumbers: string[]
  supportLayout: 'pills' | 'rows'
}

const FOOTER_DATA: Record<string, FooterBrandData> = {
  playfame: {
    brandName: 'PlayFame',
    aboutLinks: [
      { text: 'About PlayFame', id: 'about' },
      { text: 'Terms of Service', id: 'terms' },
      { text: 'Player Safety', id: 'safety' },
      { text: 'Privacy Policy', id: 'privacy' },
      { text: 'Sweepstakes Rules', id: 'sweepstakes' },
    ],
    gameCategoryLinks: [
      { text: 'All Games', id: 'all' },
      { text: 'New Games', id: 'new' },
      { text: 'Slots', id: 'slots' },
      { text: 'Jackpots', id: 'jackpots' },
      { text: 'Table Games', id: 'table' },
      { text: 'Fish Games', id: 'fish' },
    ],
    phoneNumbers: ['+1 (888) 555-0123', '+1 (888) 555-0124'],
    legalText: 'At PlayFame it is always free to enter and play with Sweepstake Coins. No purchase is necessary.',
    legalSuffix: 'See our Sweepstakes Rules and Terms of Service for details.',
    legalText2: 'Contests and sweepstakes are void where prohibited by law. Must be 18+ to participate.',
    noticeOwner: 'PlayFame is owned and operated by Patrianna Ltd., a company registered in Malta.',
    supportLayout: 'rows',
  },
  megabonanza: {
    brandName: 'MegaBonanza',
    aboutLinks: [
      { text: 'About MegaBonanza.com', id: 'about' },
      { text: 'Customer Support', id: 'support' },
      { text: 'Terms of Service', id: 'terms' },
      { text: 'Sweepstakes Rules', id: 'sweepstakes' },
      { text: 'Player Safety', id: 'safety' },
      { text: 'Privacy Policy', id: 'privacy' },
      { text: 'Partner with Us', id: 'partner' },
    ],
    gameCategoryLinks: [
      { text: 'Popular Games', id: 'popular' },
      { text: 'Hold & Win', id: 'hold-and-win' },
      { text: 'Classic', id: 'classic' },
      { text: 'Megaways', id: 'megaways' },
      { text: 'Cascading', id: 'cascading' },
      { text: 'New Releases', id: 'new' },
      { text: 'Slots', id: 'slots' },
      { text: 'Feature', id: 'feature' },
      { text: 'Exclusive GC Games', id: 'exclusive-gc' },
      { text: 'Unlimited Play', id: 'unlimited' },
    ],
    phoneNumbers: ['+1 (619) 568-2715'],
    legalText:
      'At MegaBonanza.com it is ALWAYS FREE to enter our Sweepstakes games. No Purchase Necessary. Void where prohibited by law. Find out more in our',
    legalSuffix: 'Sweepstakes Rules. Terms of Service apply.',
    legalText2: '',
    noticeOwner:
      'MegaBonanza.com is owned and operated by LuminaryPlay Operations Limited a company registered in the Isle of Man with registration 021860V and registered office at Third Floor, 34 Hope Street, Douglas, IM1 1AP, Isle of Man. MegaBonanza.com | All rights reserved.',
    supportLayout: 'pills',
  },
  ace: {
    brandName: 'Ace',
    aboutLinks: [
      { text: 'About Ace', id: 'about' },
      { text: 'Customer Support', id: 'support' },
      { text: 'Terms of Service', id: 'terms' },
      { text: 'Sweepstakes Rules', id: 'sweepstakes' },
      { text: 'Player Safety', id: 'safety' },
      { text: 'Privacy Policy', id: 'privacy' },
    ],
    gameCategoryLinks: [
      { text: 'Popular Games', id: 'popular' },
      { text: 'Hold & Win', id: 'hold-and-win' },
      { text: 'Classic', id: 'classic' },
      { text: 'Megaways', id: 'megaways' },
      { text: 'Cascading', id: 'cascading' },
      { text: 'New Games', id: 'new' },
      { text: 'Slingo', id: 'slingo' },
      { text: 'Arcade', id: 'arcade' },
      { text: 'Exclusive GC Games', id: 'exclusive-gc' },
      { text: 'Unlimited Play', id: 'unlimited' },
    ],
    phoneNumbers: ['+1 (619) 555-0164'],
    legalText: 'At Ace it is always free to enter and play with Sweepstakes Coins. No purchase is necessary.',
    legalSuffix: 'See our Sweepstakes Rules and Terms of Service for details.',
    legalText2: 'Contests and sweepstakes are void where prohibited by law. Must be 18+ to participate.',
    noticeOwner: 'Ace operates a social casino entertainment experience for eligible players.',
    supportLayout: 'rows',
  },
  spindoo: {
    brandName: 'Spindoo',
    aboutLinks: [
      { text: 'About Spindoo', id: 'about' },
      { text: 'Customer Support', id: 'support' },
      { text: 'Terms of Service', id: 'terms' },
      { text: 'Sweepstakes Rules', id: 'sweepstakes' },
      { text: 'Player Safety', id: 'safety' },
      { text: 'Privacy Policy', id: 'privacy' },
    ],
    gameCategoryLinks: [
      { text: 'Popular Games', id: 'popular' },
      { text: 'Hold & Win', id: 'hold-and-win' },
      { text: 'Classic', id: 'classic' },
      { text: 'Megaways', id: 'megaways' },
      { text: 'Cascading', id: 'cascading' },
      { text: 'New Slots', id: 'new' },
      { text: 'Arcade', id: 'arcade' },
      { text: 'Exclusive GC Games', id: 'exclusive-gc' },
      { text: 'Unlimited Play', id: 'unlimited' },
    ],
    phoneNumbers: ['+1 (619) 555-0115'],
    legalText: 'At Spindoo it is always free to enter and play with Sweepstakes Coins. No purchase is necessary.',
    legalSuffix: 'See our Sweepstakes Rules and Terms of Service for details.',
    legalText2: 'Contests and sweepstakes are void where prohibited by law. Must be 18+ to participate.',
    noticeOwner: 'Spindoo operates a social casino entertainment experience for eligible players.',
    supportLayout: 'rows',
  },
  jackpota: {
    brandName: 'Jackpota',
    aboutLinks: [
      { text: 'About Jackpota', id: 'about' },
      { text: 'Customer Support', id: 'support' },
      { text: 'Terms of Service', id: 'terms' },
      { text: 'Sweepstakes Rules', id: 'sweepstakes' },
      { text: 'Player Safety', id: 'safety' },
      { text: 'Privacy Policy', id: 'privacy' },
    ],
    gameCategoryLinks: [
      { text: 'Popular Games', id: 'popular' },
      { text: 'Jackpota Exclusive', id: 'exclusive' },
      { text: 'Hold & Win', id: 'hold-and-win' },
      { text: 'Classic', id: 'classic' },
      { text: 'Megaways', id: 'megaways' },
      { text: 'New Games', id: 'new' },
      { text: 'Arcade', id: 'arcade' },
      { text: 'Unlimited Play', id: 'unlimited' },
    ],
    phoneNumbers: ['+1 (619) 555-0177'],
    legalText: 'At Jackpota it is always free to enter and play with Sweepstakes Coins. No purchase is necessary.',
    legalSuffix: 'See our Sweepstakes Rules and Terms of Service for details.',
    legalText2: 'Contests and sweepstakes are void where prohibited by law. Must be 18+ to participate.',
    noticeOwner: 'Jackpota operates a social casino entertainment experience for eligible players.',
    supportLayout: 'rows',
  },
}

/**
 * Returns footer data for a brand, falling back to PlayFame for unknown brands.
 */
export function getFooterData(brandId: string): FooterBrandData {
  const fallback = FOOTER_DATA.playfame
  if (!fallback) {
    throw new Error('Missing footer data for playfame')
  }
  return FOOTER_DATA[brandId] ?? fallback
}

/**
 * Formats a displayed phone number as a `tel:` link target.
 */
export function getFooterPhoneHref(phone: string): string {
  return `tel:${phone.replace(/\D/g, '')}`
}
