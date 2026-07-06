/**
 * Frontier Trail set definitions — MegaBonanza wild-west season content.
 *
 * Split from cardCollections.ts to keep that module within line budget.
 * Cards are listed in rarity-pattern order [1,1,1,2,2,3,3,4,5]; index 8 is
 * the 5-star legendary.
 */

import type { CardCollectionSetConfig } from './cardCollections'

const SET_ICONS = '/assets/images/set-icons'
const SET_HEADERS = '/assets/images/set-headers'

const FRONTIER_CARDS = '/assets/images/cards/sets/frontier'

export const FRONTIER_TRAIL_SETS: readonly CardCollectionSetConfig[] = [
  {
    code: 'lawmans-locker',
    name: "Lawman's Locker",
    image: `${SET_ICONS}/frontier-lawman.webp`,
    baseColor: 'rgb(196 124 52)',
    headerImage: `${SET_HEADERS}/frontier-lawman.webp`,
    cardCount: 9,
    rewardsSummary: '5K GC',
    cards: [
      { name: 'Tin Star', image: `${FRONTIER_CARDS}/lawman/card-0.webp` },
      { name: 'Iron Cuffs', image: `${FRONTIER_CARDS}/lawman/card-1.webp` },
      { name: 'Jail Key', image: `${FRONTIER_CARDS}/lawman/card-2.webp` },
      { name: "Lawman's Hat", image: `${FRONTIER_CARDS}/lawman/card-3.webp` },
      { name: 'Leather Holster', image: `${FRONTIER_CARDS}/lawman/card-4.webp` },
      { name: 'Badge Wallet', image: `${FRONTIER_CARDS}/lawman/card-5.webp` },
      { name: 'Silver Spur', image: `${FRONTIER_CARDS}/lawman/card-6.webp` },
      { name: "Marshal's Lantern", image: `${FRONTIER_CARDS}/lawman/card-7.webp` },
      { name: 'Golden Star', image: `${FRONTIER_CARDS}/lawman/card-8.webp` },
    ],
  },
  {
    code: 'gold-rush',
    name: 'Gold Rush',
    image: `${SET_ICONS}/frontier-goldrush.webp`,
    baseColor: 'rgb(228 168 32)',
    headerImage: `${SET_HEADERS}/frontier-goldrush.webp`,
    cardCount: 9,
    rewardsSummary: '10K GC, 1 Free SC',
    cards: [
      { name: "Prospector's Pan", image: `${FRONTIER_CARDS}/goldrush/card-0.webp` },
      { name: 'Gold Nugget', image: `${FRONTIER_CARDS}/goldrush/card-1.webp` },
      { name: 'Trusty Pickaxe', image: `${FRONTIER_CARDS}/goldrush/card-2.webp` },
      { name: 'Sluice Box', image: `${FRONTIER_CARDS}/goldrush/card-3.webp` },
      { name: 'Assay Scale', image: `${FRONTIER_CARDS}/goldrush/card-4.webp` },
      { name: 'Claim Deed', image: `${FRONTIER_CARDS}/goldrush/card-5.webp` },
      { name: 'Ore Cart', image: `${FRONTIER_CARDS}/goldrush/card-6.webp` },
      { name: 'Plunger Box', image: `${FRONTIER_CARDS}/goldrush/card-7.webp` },
      { name: 'Mother Lode', image: `${FRONTIER_CARDS}/goldrush/card-8.webp` },
    ],
  },
  {
    code: 'saloon-nights',
    name: 'Saloon Nights',
    image: `${SET_ICONS}/frontier-saloon.webp`,
    baseColor: 'rgb(146 64 38)',
    headerImage: `${SET_HEADERS}/frontier-saloon.webp`,
    cardCount: 9,
    rewardsSummary: '15K GC, 2 Free SC, 9 Free Spins',
    cards: [
      { name: 'Player Piano', image: `${FRONTIER_CARDS}/saloon/card-0.webp` },
      { name: 'Poker Chips', image: `${FRONTIER_CARDS}/saloon/card-1.webp` },
      { name: 'Whiskey Barrel', image: `${FRONTIER_CARDS}/saloon/card-2.webp` },
      { name: 'Swinging Doors', image: `${FRONTIER_CARDS}/saloon/card-3.webp` },
      { name: 'Phonograph', image: `${FRONTIER_CARDS}/saloon/card-4.webp` },
      { name: 'Dartboard', image: `${FRONTIER_CARDS}/saloon/card-5.webp` },
      { name: 'Saloon Sign', image: `${FRONTIER_CARDS}/saloon/card-6.webp` },
      { name: 'Mustache Cup', image: `${FRONTIER_CARDS}/saloon/card-7.webp` },
      { name: 'Crystal Chandelier', image: `${FRONTIER_CARDS}/saloon/card-8.webp` },
    ],
  },
  {
    code: 'trailblazers-kit',
    name: "Trailblazer's Kit",
    image: `${SET_ICONS}/frontier-trail.webp`,
    baseColor: 'rgb(94 142 90)',
    headerImage: `${SET_HEADERS}/frontier-trail.webp`,
    cardCount: 9,
    rewardsSummary: '20K GC, 3 Free SC, 12 Free Spins, 200 XP',
    cards: [
      { name: 'Tin Canteen', image: `${FRONTIER_CARDS}/trail/card-0.webp` },
      { name: 'Brass Compass', image: `${FRONTIER_CARDS}/trail/card-1.webp` },
      { name: 'Trail Boots', image: `${FRONTIER_CARDS}/trail/card-2.webp` },
      { name: 'Rawhide Lasso', image: `${FRONTIER_CARDS}/trail/card-3.webp` },
      { name: 'Bedroll', image: `${FRONTIER_CARDS}/trail/card-4.webp` },
      { name: 'Camp Kettle', image: `${FRONTIER_CARDS}/trail/card-5.webp` },
      { name: 'Trail Map', image: `${FRONTIER_CARDS}/trail/card-6.webp` },
      { name: 'Harmonica', image: `${FRONTIER_CARDS}/trail/card-7.webp` },
      { name: 'Covered Wagon', image: `${FRONTIER_CARDS}/trail/card-8.webp` },
    ],
  },
  {
    code: 'wanted-outlaws',
    name: 'Wanted Outlaws',
    image: `${SET_ICONS}/frontier-outlaws.webp`,
    baseColor: 'rgb(92 78 130)',
    headerImage: `${SET_HEADERS}/frontier-outlaws.webp`,
    cardCount: 9,
    rewardsSummary: '25K GC',
    cards: [
      { name: 'Wanted Poster', image: `${FRONTIER_CARDS}/outlaws/card-0.webp` },
      { name: 'Red Bandana', image: `${FRONTIER_CARDS}/outlaws/card-1.webp` },
      { name: 'Outlaw Hat', image: `${FRONTIER_CARDS}/outlaws/card-2.webp` },
      { name: 'Saddlebag', image: `${FRONTIER_CARDS}/outlaws/card-3.webp` },
      { name: 'Outlaw Locket', image: `${FRONTIER_CARDS}/outlaws/card-4.webp` },
      { name: 'Duster Coat', image: `${FRONTIER_CARDS}/outlaws/card-5.webp` },
      { name: 'Lucky Horseshoe', image: `${FRONTIER_CARDS}/outlaws/card-6.webp` },
      { name: 'Telegraph Key', image: `${FRONTIER_CARDS}/outlaws/card-7.webp` },
      { name: 'Midnight Bandit', image: `${FRONTIER_CARDS}/outlaws/card-8.webp` },
    ],
  },
  {
    code: 'frontier-legends',
    name: 'Frontier Legends',
    image: `${SET_ICONS}/frontier-legends.webp`,
    baseColor: 'rgb(46 70 110)',
    headerImage: `${SET_HEADERS}/frontier-legends.webp`,
    cardCount: 9,
    rewardsSummary: '30K GC, 4 Free SC',
    cards: [
      { name: 'Thunderbird Totem', image: `${FRONTIER_CARDS}/legends/card-0.webp` },
      { name: 'White Buffalo', image: `${FRONTIER_CARDS}/legends/card-1.webp` },
      { name: 'Ghost Town Sign', image: `${FRONTIER_CARDS}/legends/card-2.webp` },
      { name: 'Six-String Legend', image: `${FRONTIER_CARDS}/legends/card-3.webp` },
      { name: 'Golden Spike', image: `${FRONTIER_CARDS}/legends/card-4.webp` },
      { name: 'Eternal Tumbleweed', image: `${FRONTIER_CARDS}/legends/card-5.webp` },
      { name: 'Mesa at Dusk', image: `${FRONTIER_CARDS}/legends/card-6.webp` },
      { name: 'Midnight Pocket Watch', image: `${FRONTIER_CARDS}/legends/card-7.webp` },
      { name: 'Golden Stagecoach', image: `${FRONTIER_CARDS}/legends/card-8.webp` },
    ],
  },
]
