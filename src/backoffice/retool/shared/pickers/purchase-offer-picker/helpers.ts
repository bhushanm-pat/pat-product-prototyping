/**
 * Purchase-offer-specific helpers. Everything generic (highlight, summary,
 * availability, pager math, dirty counts) now lives in
 * `@/backoffice/retool/shared/pickers/common`; only the BigDecimal-preserving price formatter
 * stays here because its two-dp-with-trailing-zeros contract is domain
 * logic (prod admin DTOs ship amounts like `"1000.000"` as strings).
 */

/** Format a BigDecimal-as-string price to 2dp without losing precision via
 *  Number coercion. Falls back to the raw input if it isn't a clean decimal. */
export function formatPrice(price: string): string {
  if (!/^-?\d+(\.\d+)?$/.test(price)) return price
  const [intPart, fracPart = ''] = price.split('.')
  const padded = (fracPart + '00').slice(0, 2)
  return `${intPart}.${padded}`
}
