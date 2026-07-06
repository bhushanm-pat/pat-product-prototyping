import type { ChainOfferFigmaTheme } from '@/backoffice/data/offers/chainOfferThemeTypes'

export interface ChainOfferThemeRow {
  editId: number
  id: string
  name: string
  offerCount: string
  created: string
  modified: string
}

/**
 * Builds display-ready Chain Offer Theme list rows.
 */
export const getChainOfferThemeRows = (themes: readonly ChainOfferFigmaTheme[]): ChainOfferThemeRow[] =>
  themes.map((theme) => ({
    editId: theme.id,
    id: String(theme.id),
    name: theme.name,
    offerCount: String(theme.offers.length),
    created: new Date(theme.createdAt).toLocaleDateString(),
    modified: new Date(theme.modifiedAt).toLocaleDateString(),
  }))
