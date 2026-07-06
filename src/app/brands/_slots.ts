/**
 * Brand slot registry.
 *
 * Permanent brand baselines are resolved here. Brands are independent
 * baselines, never variants of each other.
 *
 * @module brands/_slots
 */

import type { BrandId } from '@/app/brands/_types'
import type { BrandSlotComponent, BrandSlotId, BrandSlotProps, BrandSlotRegistry } from '@/app/brands/_slotTypes'
import { useBrandId } from '@/app/brands/_context'
import { lazyComponent, type LazyComponentModule } from '@/app/utils/lazyComponent'

function lazyBrandSlot<TSlotId extends BrandSlotId>(
  load: () => Promise<LazyComponentModule<BrandSlotProps[TSlotId]>>,
): BrandSlotComponent<TSlotId> {
  return lazyComponent(load)
}

const megaBonanzaLoyaltySlot = lazyBrandSlot<'loyalty-dialog'>(() =>
  import('@/app/brands/megabonanza/slots/MegaBonanzaLoyalty').then(({ MegaBonanzaLoyalty }) => ({
    default: MegaBonanzaLoyalty,
  })),
)

const sharedStorefrontSlot = lazyBrandSlot<'shop-storefront'>(() =>
  import('@/app/components/shop-new/SharedStorefront/SharedStorefront').then(({ SharedStorefront }) => ({
    default: SharedStorefront,
  })),
)

const defaultDailyBonusDialogSlot = lazyBrandSlot<'daily-bonus-dialog'>(() =>
  import('@/app/components/dialogs/DailyBonusDialog/DailyBonusDialogSlot').then(({ DailyBonusDialogSlot }) => ({
    default: DailyBonusDialogSlot,
  })),
)

const megaBonanzaDailyLoginSlot = lazyBrandSlot<'daily-bonus-dialog'>(() =>
  import('@/app/brands/megabonanza/slots/MBDailyLoginRewardDialog').then(({ MBDailyLoginRewardDialog }) => ({
    default: MBDailyLoginRewardDialog,
  })),
)

const jackpotaDailyLoginSlot = lazyBrandSlot<'daily-bonus-dialog'>(() =>
  import('@/app/brands/jackpota/slots/JackpotaDailyLoginRewardDialog').then(({ JackpotaDailyLoginRewardDialog }) => ({
    default: JackpotaDailyLoginRewardDialog,
  })),
)

const BRAND_BASELINE_SLOTS = {
  playfame: {
    lobby: lazyBrandSlot<'lobby'>(() =>
      import('@/app/components/lobby/LobbyLayout').then(({ LobbyLayout }) => ({ default: LobbyLayout })),
    ),
    'page-shell': lazyBrandSlot<'page-shell'>(() =>
      import('@/app/brands/playfame/slots/PlayFamePageShell').then(({ PlayFamePageShell }) => ({
        default: PlayFamePageShell,
      })),
    ),
    'game-header': lazyBrandSlot<'game-header'>(() =>
      import('@/app/components/game/GameViewHeader').then(({ GameViewHeader }) => ({ default: GameViewHeader })),
    ),
    'loyalty-dialog': lazyBrandSlot<'loyalty-dialog'>(() =>
      import('@/app/components/dialogs/LoyaltyDialog/LoyaltyDialog').then(({ LoyaltyDialog }) => ({
        default: LoyaltyDialog,
      })),
    ),
    'daily-bonus-dialog': defaultDailyBonusDialogSlot,
    'shop-page': lazyBrandSlot<'shop-page'>(() =>
      import('@/app/brands/playfame/slots/PlayFameShopPage').then(({ PlayFameShopPage }) => ({
        default: PlayFameShopPage,
      })),
    ),
    'shop-storefront': sharedStorefrontSlot,
    'profile-page': lazyBrandSlot<'profile-page'>(() =>
      import('@/app/brands/playfame/slots/PlayFameProfilePage').then(({ PlayFameProfilePage }) => ({
        default: PlayFameProfilePage,
      })),
    ),
    'promotions-page': lazyBrandSlot<'promotions-page'>(() =>
      import('@/app/brands/playfame/slots/PlayFamePromotionsPage').then(({ PlayFamePromotionsPage }) => ({
        default: PlayFamePromotionsPage,
      })),
    ),
    'games-category-page': lazyBrandSlot<'games-category-page'>(() =>
      import('@/app/brands/playfame/slots/PlayFameGamesCategoryPage').then(({ PlayFameGamesCategoryPage }) => ({
        default: PlayFameGamesCategoryPage,
      })),
    ),
  },
  megabonanza: {
    lobby: lazyBrandSlot<'lobby'>(() =>
      import('@/app/components/lobby/MBLobbyLayout').then(({ MBLobbyLayout }) => ({ default: MBLobbyLayout })),
    ),
    'page-shell': lazyBrandSlot<'page-shell'>(() =>
      import('@/app/brands/megabonanza/slots/MegaBonanzaPageShell').then(({ MegaBonanzaPageShell }) => ({
        default: MegaBonanzaPageShell,
      })),
    ),
    'game-header': lazyBrandSlot<'game-header'>(() =>
      import('@/app/brands/megabonanza/slots/MBGameHeader').then(({ MBGameHeader }) => ({ default: MBGameHeader })),
    ),
    'loyalty-dialog': megaBonanzaLoyaltySlot,
    'daily-bonus-dialog': megaBonanzaDailyLoginSlot,
    'shop-page': lazyBrandSlot<'shop-page'>(() =>
      import('@/app/brands/megabonanza/slots/MegaBonanzaShopPage').then(({ MegaBonanzaShopPage }) => ({
        default: MegaBonanzaShopPage,
      })),
    ),
    'shop-storefront': lazyBrandSlot<'shop-storefront'>(() =>
      import('@/app/components/shop-new/mb-storefront/MBStorefront').then(({ MBStorefront }) => ({
        default: MBStorefront,
      })),
    ),
    'profile-page': lazyBrandSlot<'profile-page'>(() =>
      import('@/app/brands/megabonanza/slots/MegaBonanzaProfilePage').then(({ MegaBonanzaProfilePage }) => ({
        default: MegaBonanzaProfilePage,
      })),
    ),
    'promotions-page': lazyBrandSlot<'promotions-page'>(() =>
      import('@/app/brands/megabonanza/slots/MegaBonanzaPromotionsPage').then(({ MegaBonanzaPromotionsPage }) => ({
        default: MegaBonanzaPromotionsPage,
      })),
    ),
    'games-category-page': lazyBrandSlot<'games-category-page'>(() =>
      import('@/app/brands/megabonanza/slots/MegaBonanzaGamesCategoryPage').then(
        ({ MegaBonanzaGamesCategoryPage }) => ({
          default: MegaBonanzaGamesCategoryPage,
        }),
      ),
    ),
  },
  jackpota: {
    lobby: lazyBrandSlot<'lobby'>(() =>
      import('@/app/brands/jackpota/slots/JackpotaLobbyLayout').then(({ JackpotaLobbyLayout }) => ({
        default: JackpotaLobbyLayout,
      })),
    ),
    'page-shell': lazyBrandSlot<'page-shell'>(() =>
      import('@/app/brands/jackpota/slots/JackpotaPageShell').then(({ JackpotaPageShell }) => ({
        default: JackpotaPageShell,
      })),
    ),
    'game-header': lazyBrandSlot<'game-header'>(() =>
      import('@/app/brands/jackpota/slots/JackpotaGameHeader').then(({ JackpotaGameHeader }) => ({
        default: JackpotaGameHeader,
      })),
    ),
    'loyalty-dialog': megaBonanzaLoyaltySlot,
    'daily-bonus-dialog': jackpotaDailyLoginSlot,
    'shop-page': lazyBrandSlot<'shop-page'>(() =>
      import('@/app/brands/jackpota/slots/JackpotaShopPage').then(({ JackpotaShopPage }) => ({
        default: JackpotaShopPage,
      })),
    ),
    'shop-storefront': lazyBrandSlot<'shop-storefront'>(() =>
      import('@/app/components/shop-new/jackpota-storefront/JackpotaStorefront').then(({ JackpotaStorefront }) => ({
        default: JackpotaStorefront,
      })),
    ),
    'profile-page': lazyBrandSlot<'profile-page'>(() =>
      import('@/app/brands/jackpota/slots/JackpotaProfilePage').then(({ JackpotaProfilePage }) => ({
        default: JackpotaProfilePage,
      })),
    ),
    'promotions-page': lazyBrandSlot<'promotions-page'>(() =>
      import('@/app/brands/jackpota/slots/JackpotaPromotionsPage').then(({ JackpotaPromotionsPage }) => ({
        default: JackpotaPromotionsPage,
      })),
    ),
    'games-category-page': lazyBrandSlot<'games-category-page'>(() =>
      import('@/app/brands/jackpota/slots/JackpotaGamesCategoryPage').then(({ JackpotaGamesCategoryPage }) => ({
        default: JackpotaGamesCategoryPage,
      })),
    ),
  },
  spindoo: {
    lobby: lazyBrandSlot<'lobby'>(() =>
      import('@/app/brands/spindoo/slots/SpindooLobbyLayout').then(({ SpindooLobbyLayout }) => ({
        default: SpindooLobbyLayout,
      })),
    ),
    'page-shell': lazyBrandSlot<'page-shell'>(() =>
      import('@/app/brands/spindoo/slots/SpindooPageShell').then(({ SpindooPageShell }) => ({
        default: SpindooPageShell,
      })),
    ),
    'game-header': lazyBrandSlot<'game-header'>(() =>
      import('@/app/brands/spindoo/slots/SpindooGameHeader').then(({ SpindooGameHeader }) => ({
        default: SpindooGameHeader,
      })),
    ),
    'loyalty-dialog': megaBonanzaLoyaltySlot,
    'daily-bonus-dialog': defaultDailyBonusDialogSlot,
    'shop-page': lazyBrandSlot<'shop-page'>(() =>
      import('@/app/brands/spindoo/slots/SpindooShopPage').then(({ SpindooShopPage }) => ({
        default: SpindooShopPage,
      })),
    ),
    'shop-storefront': sharedStorefrontSlot,
    'profile-page': lazyBrandSlot<'profile-page'>(() =>
      import('@/app/brands/spindoo/slots/SpindooProfilePage').then(({ SpindooProfilePage }) => ({
        default: SpindooProfilePage,
      })),
    ),
    'promotions-page': lazyBrandSlot<'promotions-page'>(() =>
      import('@/app/brands/spindoo/slots/SpindooPromotionsPage').then(({ SpindooPromotionsPage }) => ({
        default: SpindooPromotionsPage,
      })),
    ),
    'games-category-page': lazyBrandSlot<'games-category-page'>(() =>
      import('@/app/brands/spindoo/slots/SpindooGamesCategoryPage').then(({ SpindooGamesCategoryPage }) => ({
        default: SpindooGamesCategoryPage,
      })),
    ),
  },
  ace: {
    lobby: lazyBrandSlot<'lobby'>(() =>
      import('@/app/brands/ace/slots/AceLobbyLayout').then(({ AceLobbyLayout }) => ({
        default: AceLobbyLayout,
      })),
    ),
    'page-shell': lazyBrandSlot<'page-shell'>(() =>
      import('@/app/brands/ace/slots/AcePageShell').then(({ AcePageShell }) => ({
        default: AcePageShell,
      })),
    ),
    'game-header': lazyBrandSlot<'game-header'>(() =>
      import('@/app/brands/ace/slots/AceGameHeader').then(({ AceGameHeader }) => ({
        default: AceGameHeader,
      })),
    ),
    'loyalty-dialog': megaBonanzaLoyaltySlot,
    'daily-bonus-dialog': defaultDailyBonusDialogSlot,
    'shop-page': lazyBrandSlot<'shop-page'>(() =>
      import('@/app/brands/ace/slots/AceShopPage').then(({ AceShopPage }) => ({
        default: AceShopPage,
      })),
    ),
    'shop-storefront': sharedStorefrontSlot,
    'profile-page': lazyBrandSlot<'profile-page'>(() =>
      import('@/app/brands/ace/slots/AceProfilePage').then(({ AceProfilePage }) => ({
        default: AceProfilePage,
      })),
    ),
    'promotions-page': lazyBrandSlot<'promotions-page'>(() =>
      import('@/app/brands/ace/slots/AcePromotionsPage').then(({ AcePromotionsPage }) => ({
        default: AcePromotionsPage,
      })),
    ),
    'games-category-page': lazyBrandSlot<'games-category-page'>(() =>
      import('@/app/brands/ace/slots/AceGamesCategoryPage').then(({ AceGamesCategoryPage }) => ({
        default: AceGamesCategoryPage,
      })),
    ),
  },
} as const satisfies Record<BrandId, BrandSlotRegistry>

/**
 * Resolve a permanent brand baseline component.
 *
 * @param brandId - Brand whose baseline slot should be resolved
 * @param slotId - Slot to resolve
 * @returns Component registered for the brand slot
 *
 * @example
 * ```tsx
 * const Lobby = getBrandBaselineSlot('playfame', 'lobby')
 * ```
 */
export function getBrandBaselineSlot<TSlotId extends BrandSlotId>(
  brandId: BrandId,
  slotId: TSlotId,
): BrandSlotComponent<TSlotId> {
  const brandSlots = BRAND_BASELINE_SLOTS[brandId] as BrandSlotRegistry
  return brandSlots[slotId]
}

/**
 * Resolve active component for a brand slot.
 *
 * @param slotId - Brand slot to resolve
 * @returns Active slot component for the current brand
 *
 * @example
 * ```tsx
 * const Lobby = useBrandSlot('lobby')
 * return Lobby ? <Lobby /> : null
 * ```
 */
export function useBrandSlot<TSlotId extends BrandSlotId>(slotId: TSlotId): BrandSlotComponent<TSlotId> | null {
  const brandId = useBrandId()
  return getBrandBaselineSlot(brandId, slotId)
}
