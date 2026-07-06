/**
 * Brand slot type definitions.
 *
 * Brand slots represent permanent brand baseline components. Prototype surfaces
 * mount beside host layouts and use support predicates; they do not override
 * brand slots through a variant registry.
 *
 * @module brands/_slotTypes
 */

import type { ComponentType } from 'react'
import type { ReactNode } from 'react'

import type { LoyaltyDialogProps } from '@/app/types/loyalty.d'
import type { ProcessedShopOffer } from '@/app/types/shop'
import type { ShopNewConfig, ShopNewOffer, SpecialOfferConfig } from '@/app/types/shopNew'

/** Props passed to the brand-owned game header slot. */
export interface BrandGameHeaderSlotProps {
  /** Current game code/id for contextual header behavior. */
  gameCode?: string
  /** Handler invoked when the loyalty entry point is selected. */
  onLoyaltyClick?: () => void
}

export type BrandPageShellHeaderMode = 'default' | 'title' | 'none'

/** Props passed to brand-owned page shell slots. */
export interface BrandPageShellSlotProps {
  /** Page content. */
  children: ReactNode
  /** Header title for brands/pages that use title headers. */
  title?: string
  /** Whether title headers show a back button. */
  showBack?: boolean
  /** PlayFame keeps several prototype pages without title headers. */
  playfameHeader?: BrandPageShellHeaderMode
  /** Optional right-side title header content for brands that support it. */
  rightElement?: ReactNode
  /** Active tab in the PlayFame bottom navigation. */
  activeNav?: 'promotions' | 'shop'
}

/** Props passed to brand-owned shop page slots. */
export interface BrandShopPageSlotProps {
  /** Handler invoked when user selects an offer to purchase. */
  onBuy: (offer: ProcessedShopOffer) => void
}

/** Props passed to brand-owned shop storefront slots (rebuilt /shop surface). */
export interface BrandShopStorefrontSlotProps {
  /** Segmented shop configuration (packages, featured offers, daily reward). */
  config: ShopNewConfig
  /** Currently selected package, or null when nothing is selected. */
  selectedOffer: ShopNewOffer | null
  /** Opens checkout for a Gold Coin package. */
  onBuy: (offer: ShopNewOffer) => void
  /** Marks a package as the active selection (storefronts may ignore this). */
  onSelect: (offer: ShopNewOffer) => void
  /** Clears the active selection. */
  onClearSelection: () => void
  /** Opens checkout for a featured special offer. */
  onSpecialOfferBuy: (config: SpecialOfferConfig) => void
}

/** Props passed to brand-owned daily-bonus / daily-login dialog slots. */
export interface BrandDailyBonusDialogSlotProps {
  /** Whether the daily reward dialog is open. */
  isOpen: boolean
  /** Closes the dialog. */
  onClose: () => void
}

/** Props passed to brand-owned profile page slots. */
export type BrandProfilePageSlotProps = Record<string, never>

/** Props passed to brand-owned promotions page slots. */
export interface BrandPromotionsPageSlotProps {
  /** Optional promotion slug from `/promotions/:id`. */
  promoId?: string
}

/** Props passed to every brand slot. */
export interface BrandSlotProps {
  /** Mobile lobby page baseline. */
  lobby: Record<string, never>
  /** Generic mobile page shell baseline. */
  'page-shell': BrandPageShellSlotProps
  /** In-game header baseline. */
  'game-header': BrandGameHeaderSlotProps
  /** Loyalty dialog baseline. */
  'loyalty-dialog': LoyaltyDialogProps
  /** Daily reward / daily-login dialog baseline. */
  'daily-bonus-dialog': BrandDailyBonusDialogSlotProps
  /** Gold Coins shop page baseline. */
  'shop-page': BrandShopPageSlotProps
  /** Rebuilt Gold Coins storefront baseline (/shop, /gold-coins). */
  'shop-storefront': BrandShopStorefrontSlotProps
  /** Logged-in user profile/settings page baseline. */
  'profile-page': BrandProfilePageSlotProps
  /** Promotions landing/detail page baseline. */
  'promotions-page': BrandPromotionsPageSlotProps
  /** Games category/listing page baseline. */
  'games-category-page': Record<string, never>
}

/** Supported permanent brand component slot identifiers. */
export type BrandSlotId = keyof BrandSlotProps

/** Component type for a specific brand slot. */
export type BrandSlotComponent<TSlotId extends BrandSlotId> = ComponentType<BrandSlotProps[TSlotId]>

/** Complete permanent baseline component set for one brand. */
export type BrandSlotRegistry = {
  [TSlotId in BrandSlotId]: BrandSlotComponent<TSlotId>
}
