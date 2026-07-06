/**
 * URL validation primitives shared across feature editors. Pure TypeScript;
 * no React, no Retool SDK. The predicates and `requireX` builders consolidate
 * what was duplicated across seven editor `validation.ts` files with subtly
 * mismatched rules — see ADR-0001 / `docs/reports/<feature>-schema.md`.
 *
 * Two protocol classes live in prod:
 *   - HTTPS-only (chain-offer-theme, loyalty-system, xp-variant,
 *     random-reward-template, questline-template)
 *   - HTTP-or-HTTPS (random-reward-theme, payments offer-template)
 * Plus an HTTPS-image variant that also constrains the file extension
 * (loyalty-system, xp-variant).
 *
 * Each editor's exact error text is preserved by passing `messages` overrides
 * — never silently flatten distinct prod messages into a single string.
 */

const HTTPS_PROTOCOL_RE = /^https:\/\//
const HTTP_OR_HTTPS_PROTOCOL_RE = /^https?:\/\//i
const HTTPS_IMAGE_RE = /^https:\/\/.+\.(jpe?g|png|svg|gif)(?:[?#].*)?$/i

/** True when `s` starts with the literal `https://` prefix. */
export function isHttpsUrl(s: string): boolean {
  return HTTPS_PROTOCOL_RE.test(s)
}

/** True when `s` starts with `http://` or `https://` (case-insensitive). */
export function isHttpOrHttpsUrl(s: string): boolean {
  return HTTP_OR_HTTPS_PROTOCOL_RE.test(s)
}

/**
 * True when `s` is an HTTPS URL whose path ends with one of the prod
 * image extensions (`jpg`/`jpeg`/`png`/`svg`/`gif`), with optional
 * `?…`/`#…` suffix.
 */
export function isHttpsImageUrl(s: string): boolean {
  return HTTPS_IMAGE_RE.test(s)
}

/** Per-rule message overrides for the `requireX` URL helpers. */
export interface UrlMessages {
  /** Returned when value is empty and `required` is true. */
  required?: string
  /** Returned when value violates the protocol predicate. */
  protocol?: string
  /** Returned when value exceeds `maxLen` characters. */
  tooLong?: string
}

/** Options controlling presence, length cap, and per-rule message text. */
export interface UrlOptions {
  /** Empty value rejects when true; defaults to false. */
  required?: boolean
  /** Maximum allowed string length; omitted = no cap. */
  maxLen?: number
  /** Field label injected into the default message templates. */
  label: string
  /** Override one or more default rule messages. */
  messages?: UrlMessages
}

/** Internal predicate + default protocol-message pair for one URL variant. */
interface UrlImpl {
  isOk: (s: string) => boolean
  defaultProtocolMessage: (label: string) => string
}

const HTTPS_IMPL: UrlImpl = {
  isOk: isHttpsUrl,
  defaultProtocolMessage: (label) => `${label} must start with https://`,
}

const HTTP_OR_HTTPS_IMPL: UrlImpl = {
  isOk: isHttpOrHttpsUrl,
  defaultProtocolMessage: (label) => `${label} must start with http:// or https://.`,
}

const HTTPS_IMAGE_IMPL: UrlImpl = {
  isOk: isHttpsImageUrl,
  defaultProtocolMessage: (label) => `${label} must be https:// and end in .jpg, .jpeg, .png, .svg or .gif`,
}

/** Shared body of the three `requireX` helpers — applies presence, length, then protocol checks. */
function check(value: string | null | undefined, opts: UrlOptions, impl: UrlImpl): string | undefined {
  const required = opts.required ?? false
  if (value === null || value === undefined || value.length === 0) {
    if (!required) return undefined
    return opts.messages?.required ?? `${opts.label} is required.`
  }
  if (opts.maxLen !== undefined && value.length > opts.maxLen) {
    return opts.messages?.tooLong ?? `${opts.label} must be at most ${String(opts.maxLen)} characters.`
  }
  if (!impl.isOk(value)) {
    return opts.messages?.protocol ?? impl.defaultProtocolMessage(opts.label)
  }
  return undefined
}

/**
 * Validate `value` is an `https://` URL. Empty rejects only when
 * `opts.required` is true. `opts.maxLen` enforces a length cap.
 */
export function requireHttpsUrl(value: string | null | undefined, opts: UrlOptions): string | undefined {
  return check(value, opts, HTTPS_IMPL)
}

/**
 * Validate `value` is an `http://` or `https://` URL. Empty rejects only
 * when `opts.required` is true. `opts.maxLen` enforces a length cap.
 */
export function requireHttpOrHttpsUrl(value: string | null | undefined, opts: UrlOptions): string | undefined {
  return check(value, opts, HTTP_OR_HTTPS_IMPL)
}

/**
 * Validate `value` is an `https://` URL whose path ends in one of
 * `.jpg/.jpeg/.png/.svg/.gif`. Empty rejects only when `opts.required`
 * is true. `opts.maxLen` enforces a length cap.
 */
export function requireHttpsImageUrl(value: string | null | undefined, opts: UrlOptions): string | undefined {
  return check(value, opts, HTTPS_IMAGE_IMPL)
}
