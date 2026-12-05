/**
 * The locale the inference falls back to. It is fixed rather than read from the host, so the same
 * data infers the same way in every browser.
 */
export declare const DEFAULT_LOCALE = "en-US";
/**
 * Returns `locale` when both `Intl.NumberFormat` and `Intl.DateTimeFormat` support it, and
 * `DEFAULT_LOCALE` otherwise. A malformed tag throws a `RangeError`, and an unknown but well-formed
 * one (`zz`) makes `Intl` fall back to the host's own locale, so both are replaced here.
 */
export declare function resolveLocale(locale: unknown): string;
/**
 * The decimal separator the locale writes, read from `Intl.NumberFormat`. Any separator other than a
 * comma is treated as a dot, since the value grammar knows those two only.
 */
export declare function getLocaleDecimalSeparator(locale: string): '.' | ',';
/**
 * The order the locale writes a numeric day and month in, read from `Intl.DateTimeFormat` without
 * the year: with it, a year-first locale such as `sv-SE` prints `2026-03-12` and hides that it puts
 * the day first everywhere else (`12/3`). A locale that writes month before day (`ja-JP`) answers
 * `MDY`.
 */
export declare function getLocaleDateOrder(locale: string): 'DMY' | 'MDY';
/**
 * The region of the locale (`CA` for `en-CA`, `US` for a bare `en`), or an empty string when it has
 * none.
 */
export declare function getLocaleRegion(locale: string): string;
/**
 * The ISO 4217 code a currency symbol stands for in a region: `$` is CAD in Canada and `kr` is NOK
 * in Norway, while a symbol only one currency uses maps to that currency anywhere. An ISO code
 * written in the value (`12.00 USD`) is its own code.
 */
export declare function resolveCurrencyCode(symbol: string, region: string): string;
