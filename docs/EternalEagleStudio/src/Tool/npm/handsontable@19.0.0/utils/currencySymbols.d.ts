/**
 * Currency symbols mapped to their ISO 4217 codes. The XLSX import reads them out of number formats
 * and the raw-value column type inference reads them off cell values, so both share this one table.
 * Longer symbols are matched first (see `CURRENCY_SYMBOLS`), so `R$` never reads as `$`.
 */
export declare const CURRENCY_SYMBOL_TO_CODE: Record<string, string>;
/**
 * Whether the text is a currency code from `CURRENCY_CODES`, in upper case.
 */
export declare function isCurrencyCode(text: string): boolean;
/**
 * `CURRENCY_SYMBOL_TO_CODE`'s symbols, longest first, so a multi-character symbol wins over a
 * single-character one that is its suffix.
 */
export declare const CURRENCY_SYMBOLS: string[];
