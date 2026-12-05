/**
 * Numeric attribute readers for the native adapter's parts. `Number()` is the wrong parser for a
 * file's attribute text: it accepts `''` (as 0), `'0x10'` (as 16), surrounding whitespace,
 * `'Infinity'` and any fraction or exponent, and a reader that takes its answer as a row index or a
 * span length then indexes `rows[1.5]` or walks to `Infinity`. These follow the XML Schema lexical
 * forms the OOXML schema declares instead.
 */
/**
 * Reads an `xsd:unsignedInt` attribute, or answers `null` when the text is not one. Leading zeros
 * are accepted, as the schema allows; more than 15 digits is never a count this adapter could use
 * and could lose integer precision, so it answers `null` too.
 */
export declare function parseUnsignedIntAttr(text: string | undefined): number | null;
/**
 * Reads a finite `xsd:double` attribute, or answers `null` when the text is not one (including an
 * empty one, a hexadecimal one, or one that overflows to `Infinity`).
 */
export declare function parseFiniteDoubleAttr(text: string | undefined): number | null;
