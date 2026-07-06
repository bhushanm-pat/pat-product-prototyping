import type { LobbyCategory } from '../getLobbyGames'
import mockMBLobbyData from './mockMBLobbyData.json'

const sourceCategories = mockMBLobbyData.categories as LobbyCategory[]
const JACKPOTA_THUMBNAIL_BASE = '/assets/images/jackpota/game-thumbnails'

const jackpotaThumbnail = (fileName: string) => `${JACKPOTA_THUMBNAIL_BASE}/${fileName}`

const THUMBNAIL_ALIASES: Record<string, string> = {
  blev_gravity_blackjack: jackpotaThumbnail('blive_launch_rng_jpota_crash.webp'),
  blev_plinko: jackpotaThumbnail('evo_5973.webp'),
  SlingoStarburst: jackpotaThumbnail('DerbyRush.webp'),
  SlingoRainbow: jackpotaThumbnail('lbs_LS_CAW_US_94.webp'),
  SlingoSweet: jackpotaThumbnail('oa_tiger_gems.webp'),
  ClassicFruit: jackpotaThumbnail('oa_aztec_fire.webp'),
  TripleCherry: jackpotaThumbnail('rp_673.webp'),
  RetroSevens: jackpotaThumbnail('rp_31.webp'),
  BonusBuyBonanza: jackpotaThumbnail('pls_pirate_chest_hold_and_win.webp'),
  FeatureDropGold: jackpotaThumbnail('pls_royal_coins_2_hold_and_win.webp'),
  BuyBonusRoyale: jackpotaThumbnail('pls_lion_gems_hold_and_win.webp'),
  CascadeKingdom: jackpotaThumbnail('smill_19041.webp'),
  TumbleGems: jackpotaThumbnail('evo_6086.webp'),
  AvalancheGold: jackpotaThumbnail('S-HT02.webp'),
  InfiniteSpins: jackpotaThumbnail('lbs_LS_CAW_US_94.webp'),
  EndlessGold: jackpotaThumbnail('evo_5973.webp'),
  FreePlayFiesta: jackpotaThumbnail('ygg_10638.webp'),
  GoldenRampage: jackpotaThumbnail('oa_hit_more_gold.webp'),
  WildWestReels: jackpotaThumbnail('rp_31.webp'),
  NeonNights777: jackpotaThumbnail('kg_5009.webp'),
  pls_wolf_power_megaways: jackpotaThumbnail('BookOfCatsMegaways.webp'),
  blive_launch_main_ssbj_01: jackpotaThumbnail('blive_launch_rng_jpota_crash.webp'),
  blive_launch_rom_gbbj_1: jackpotaThumbnail('blive_launch_rng_jpota_crash.webp'),
  blive_launch_rom_sport_crash_1: jackpotaThumbnail('blive_launch_rng_jpota_crash.webp'),
  conquerbabylon_94: jackpotaThumbnail('BookOfCatsMegaways.webp'),
  BonanzaBillionXtreme: jackpotaThumbnail('lbs_LS_CAW_US_94.webp'),
  blive_launch_instant_doors_94: jackpotaThumbnail('evo_5973.webp'),
  blive_launch_instant_gravity_plinko: jackpotaThumbnail('evo_5973.webp'),
  oa_coin_lamp: jackpotaThumbnail('oa_coin_up_hot_fire.webp'),
  fug_electrocoinlink: jackpotaThumbnail('pls_royal_coins_2_hold_and_win.webp'),
  plt_gpas_gtfbb1_pop: jackpotaThumbnail('mgm_SMG_123SoccerLinkMergeVF.webp'),
  pls_four_pots_riches_super_wheel: jackpotaThumbnail('pls_4_pots_riches_hw.webp'),
  'octo_crack-and-smash-the-piggy-bank': jackpotaThumbnail('pls_4_pots_riches_hw.webp'),
  'octo_3-eternal-drums-rhythm-of-fortune': jackpotaThumbnail('evo_6477.webp'),
  fug_trinitygoldlink: jackpotaThumbnail('rlx.ka.ka.threepotodyssey-hnw.webp'),
  oa_coin_volcano: jackpotaThumbnail('oa_hit_more_gold.webp'),
  sgm_sg_083_pap_94: jackpotaThumbnail('evo_6435.webp'),
}

function withJackpotaThumbnail(product: LobbyCategory['products'][number]): LobbyCategory['products'][number] {
  return {
    ...product,
    thumbnailPath:
      product.thumbnailPath ?? THUMBNAIL_ALIASES[product.code] ?? jackpotaThumbnail(`${product.code}.webp`),
  }
}

const productionTrendingProducts: LobbyCategory['products'] = [
  {
    code: 'boom_68a6e22635f01e30635287bb',
    title: "Jackpota's Diamonds",
    supplierCode: 'booming-games',
    tags: ['exclusive'],
  },
  {
    code: 'enjoygaming_fire_express_2',
    title: 'Fire Express 2: Hold and Win',
    supplierCode: 'enjoygaming',
    tags: ['new'],
  },
  {
    code: 'kg_5009',
    title: 'Voltage Blitz Rapid',
    supplierCode: 'koala-games',
    tags: [],
  },
  {
    code: 'rp_31',
    title: "Pirate's Booty",
    supplierCode: 'rubyplay',
    tags: [],
  },
  {
    code: 'lbs_LS_CAW_US_94',
    title: 'Whirl Win',
    supplierCode: 'light-and-wonder',
    tags: ['new'],
  },
  {
    code: 'evl_duckhuntersdx100',
    title: 'Duck Hunters',
    supplierCode: 'evolution',
    tags: [],
  },
  {
    code: 'evl_mental2dx1000000',
    title: 'Mental 2',
    supplierCode: 'evolution',
    tags: [],
  },
].map(withJackpotaThumbnail)

const screenshotRecentlyPlayedProducts: LobbyCategory['products'] = [
  productionTrendingProducts[2],
  productionTrendingProducts[0],
  productionTrendingProducts[1],
].filter((product): product is LobbyCategory['products'][number] => Boolean(product))

const productionForYouProducts: LobbyCategory['products'] = [
  { code: 'evo_5973', title: 'Treasure Snipes', supplierCode: 'evoplay', tags: [] },
  { code: 'S-HT02', title: 'Hammer of Thunder', supplierCode: 'spadegaming', tags: [] },
  { code: 'smill_19041', title: 'Sands Of Eternity 2', supplierCode: 'slotmill', tags: [] },
  { code: 'oa_coin_up_hot_fire', title: 'Coin UP: Hot Fire', supplierCode: '3oaksgaming', tags: [] },
  { code: 'evo_6086', title: 'Ultra Coin Magnetic', supplierCode: 'evoplay', tags: [] },
  { code: 'rp_673', title: 'Diamond Explosion Patriots', supplierCode: 'rubyplay', tags: [] },
  { code: 'n2_101007', title: '5 Sevens Hold & Win', supplierCode: 'n2', tags: [] },
  { code: 'oa_tiger_gems', title: 'Tiger Gems', supplierCode: '3oaksgaming', tags: [] },
].map(withJackpotaThumbnail)

const productionNewGamesProducts: LobbyCategory['products'] = [
  { code: 'ygg_10638', title: 'Lucky Ryan', supplierCode: 'yggdrasil', tags: ['new'] },
  { code: 'evo_6497', title: 'Juicy Fruit Coins Hold and Win', supplierCode: 'evoplay', tags: ['new'] },
  { code: 'skillz_AB94', title: 'Alchemy Blast', supplierCode: 'skillzzgaming', tags: ['new'] },
  { code: 'lbs_LS_CAW_US_94', title: 'Whirl Win', supplierCode: 'light-and-wonder', tags: ['new'] },
  {
    code: 'rlx.ka.ka.threepotodyssey-hnw',
    title: '3 Pot Odyssey Hold and Win',
    supplierCode: 'kalamba',
    tags: ['new', 'exclusive'],
  },
  { code: 'ygg_10400', title: 'Devour the Weak', supplierCode: 'yggdrasil', tags: ['new'] },
  { code: 'n2_101079', title: 'Wild West Express', supplierCode: 'n2', tags: ['new'] },
].map(withJackpotaThumbnail)

const productionExclusiveProducts: LobbyCategory['products'] = [
  { code: 'evo_6346', title: 'Jackpota Buffalo Beats', supplierCode: 'evoplay', tags: ['exclusive'] },
  { code: 'evo_6477', title: 'Three Jackpota Pots', supplierCode: 'evoplay', tags: ['exclusive'] },
  { code: 'evo_6435', title: 'Jackpota Peppers', supplierCode: 'evoplay', tags: ['exclusive'] },
  { code: 'evo_6347', title: 'Jackpota Lucky Cat', supplierCode: 'evoplay', tags: ['exclusive'] },
  {
    code: 'rlx.ka.ka.threepotodyssey-hnw',
    title: '3 Pot Odyssey Hold and Win',
    supplierCode: 'kalamba',
    tags: ['new', 'exclusive'],
  },
  { code: 'blive_launch_rng_jpota_crash', title: 'Jackpota Crash', supplierCode: 'blive', tags: ['exclusive'] },
  { code: 'evo_6337', title: 'Jackpota 777 Hold & Win', supplierCode: 'evoplay', tags: ['exclusive'] },
].map(withJackpotaThumbnail)

const worldCupLuckyWinsProducts: LobbyCategory['products'] = [
  {
    code: 'mgm_SMG_123SoccerLinkMergeVF',
    title: '123 Soccer Link&Merge VF',
    supplierCode: 'microgaming',
    tags: [],
  },
  { code: 'DerbyRush', title: 'Derby Rush', supplierCode: 'avatarux', tags: ['exclusive'] },
  { code: 'ygg_10327', title: 'Firekick! MultiMax', supplierCode: 'yggdrasil', tags: [] },
  { code: 'uroc_CAR_5x4_VICTORY', title: 'Victory Sunday', supplierCode: 'uroc', tags: [] },
].map(withJackpotaThumbnail)

function source(code: string): LobbyCategory {
  const category = sourceCategories.find((item) => item.code === code)
  const fallback = sourceCategories[0]
  if (!fallback) {
    throw new Error('Missing source lobby categories for Jackpota mock data')
  }
  return category ?? fallback
}

function category(
  sourceCode: string,
  overrides: Omit<LobbyCategory, 'products'> & { products?: LobbyCategory['products'] },
) {
  const base = source(sourceCode)
  const products = overrides.products ?? base.products

  return {
    ...base,
    ...overrides,
    products: products.map(withJackpotaThumbnail),
  } satisfies LobbyCategory
}

const mockJackpotaLobbyData = {
  categories: [
    category('recommend', {
      code: 'top',
      title: 'Trending',
      icon: 'fire',
      type: 'default',
      style: 'default',
      lines: 1,
      index: 0,
      products: productionTrendingProducts,
    }),
    category('recommend', {
      code: 'recommend',
      title: 'For You',
      icon: 'star-double',
      type: 'default',
      style: 'heading',
      lines: 2,
      index: 1,
      products: productionForYouProducts,
    }),
    category('new', {
      code: 'new',
      title: 'New Games',
      icon: 'new',
      type: 'default',
      style: 'default',
      lines: 1,
      index: 2,
      products: productionNewGamesProducts,
    }),
    category('exclusive', {
      code: 'JPTEXCL',
      title: 'Jackpota Exclusive',
      icon: 'JPTEXCL',
      type: 'default',
      style: 'small',
      lines: 1,
      index: 3,
      products: productionExclusiveProducts,
    }),
    category('top-10-state', {
      code: 'world-cup-lucky-wins',
      title: 'World Cup Lucky Wins',
      icon: 'fire',
      type: 'default',
      style: 'default',
      lines: 1,
      index: 4,
      products: worldCupLuckyWinsProducts,
    }),
    category('recently-played', {
      code: 'last_played',
      title: 'Recently Played',
      icon: 'access-time',
      type: 'default',
      style: 'small',
      lines: 1,
      index: 5,
      products: screenshotRecentlyPlayedProducts,
    }),
    category('hold-and-win', {
      code: 'HAW',
      title: 'Hold & Win',
      icon: 'wheel',
      type: 'default',
      style: 'small',
      lines: 1,
      index: 6,
    }),
    category('classic-games', {
      code: 'Cla',
      title: 'Classic Games',
      icon: 'rocket',
      type: 'default',
      style: 'small',
      lines: 1,
      index: 7,
    }),
    category('slots', {
      code: '3potsmania',
      title: '3 Pots Mania',
      icon: '3potsmania',
      type: 'default',
      style: 'small',
      lines: 1,
      index: 8,
    }),
    category('live-casino', {
      code: 'LIVE',
      title: 'Live Casino',
      icon: 'social_casino',
      type: 'default',
      style: 'large',
      lines: 1,
      index: 9,
    }),
    category('megaways', {
      code: 'Meg',
      title: 'Megaways',
      icon: 'megaways',
      type: 'default',
      style: 'small',
      lines: 1,
      index: 10,
    }),
    category('arcade', {
      code: 'ARC',
      title: 'Arcade',
      icon: 'arcade',
      type: 'default',
      style: 'small',
      lines: 1,
      index: 11,
    }),
    category('unlimited-play', {
      code: 'infinite',
      title: 'Unlimited Play',
      icon: 'auto-mode',
      type: 'default',
      style: 'small',
      lines: 1,
      index: 12,
    }),
    category('play-the-feature', {
      code: 'SNW',
      title: 'Spins & Wins',
      icon: 'spins-and-wins',
      type: 'default',
      style: 'small',
      lines: 1,
      index: 13,
    }),
    category('cascading-n-tumble', {
      code: 'TRF',
      title: 'Cascading',
      icon: 'hold',
      type: 'default',
      style: 'small',
      lines: 1,
      index: 13,
    }),
    category('play-the-feature', {
      code: 'PTF',
      title: 'Play the Feature',
      icon: 'feature',
      type: 'default',
      style: 'small',
      lines: 1,
      index: 14,
    }),
    category('exclusive', {
      code: 'GCT',
      title: 'Exclusive GC',
      icon: 'top',
      type: 'default',
      style: 'small',
      lines: 1,
      index: 15,
    }),
    category('slots', {
      code: 'slots',
      title: 'Slots',
      icon: 'slots',
      type: 'default',
      style: 'small',
      lines: 1,
      index: 16,
    }),
  ],
}

export default mockJackpotaLobbyData
