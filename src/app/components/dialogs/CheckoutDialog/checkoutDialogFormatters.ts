import { formatCurrency, formatLocale, formatPrice } from '@/app/utils/formatUtils'

/**
 * Formats whole-number checkout amounts with locale separators.
 */
export function formatCheckoutNumber(value: number): string {
  return formatLocale(value)
}

/**
 * Formats Free SC grants using shop convention: whole grants omit decimals.
 */
export function formatCheckoutSC(value: number): string {
  if (value % 1 === 0) return formatLocale(value)
  return formatCurrency(value, 'SC')
}

/**
 * Formats checkout prices with the payment currency symbol.
 */
export function formatCheckoutPrice(price: number, currency: string): string {
  return formatPrice(price, currency)
}
