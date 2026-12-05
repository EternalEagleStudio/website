export { substitute } from './templateString';
/**
 * Convert string to upper case first letter.
 *
 * @param {string} string String to convert.
 * @returns {string}
 */
export declare function toUpperCaseFirst(string: string): string;
/**
 * Compare strings case insensitively.
 *
 * @param {...string} strings Strings to compare.
 * @returns {boolean}
 */
export declare function equalsIgnoreCase(...strings: string[]): boolean;
/**
 * Generates a random hex string. Used as namespace for Handsontable instance events.
 *
 * @returns {string} Returns 16-long character random string (eq. `'92b1bfc74ec4'`).
 */
export declare function randomString(): string;
/**
 * Checks if a string is a valid JSON object.
 *
 * @param {string} string The string to check.
 * @returns {boolean}
 */
export declare function isJSON(string: string): boolean;
/**
 * Checks if value is valid percent.
 *
 * @param {string} value The value to check.
 * @returns {boolean}
 */
export declare function isPercentValue(value: string): boolean;
/**
 * Decodes HTML character references in a string.
 *
 * UI copy that carries tags used to be stripped with `stripTags()` and then assigned to
 * `innerHTML`, so the HTML parser decoded any character references on the way in: a title written
 * as `&lt;` displayed as `<`. Those surfaces now build DOM and write through `textContent`, which
 * decodes nothing, so this reproduces that step and keeps what those messages render unchanged.
 *
 * Covers the named references that appear in authored copy plus decimal and hexadecimal numeric
 * ones. The full HTML entity table is roughly two thousand names, and reproducing it would mean
 * shipping the table; a reference outside this set is left as written. Numeric references have no
 * such limit, so `&#8212;` resolves whether or not `&mdash;` is listed.
 *
 * Two limits of that table are worth knowing, because the parser this imitates has neither:
 *
 * - The lookup is **case-sensitive**. HTML5 also defines a handful of names in upper case, so
 *   `&AMP;`, `&COPY;` and `&REG;` are valid references the parser decoded and this leaves as
 *   written. Use the lower-case spelling in authored copy.
 * - A name outside `NAMED_ENTITIES` stays literal. `a &hearts; b` used to render `a ♥ b` and now
 *   renders as written.
 *
 * Reachable as `Handsontable.helper.decodeHtmlEntities()`, because `src/index.ts` spreads the
 * string helpers into the public barrel, so both limits above are part of the published contract.
 *
 * @param {string} string String to decode.
 * @returns {string}
 */
export declare function decodeHtmlEntities(string: string): string;
/**
 * Strips HTML tags from a string and decodes any character references left behind.
 *
 * This is what a surface needs when it renders authored copy as text: it reproduces what assigning
 * the string to `innerHTML` and reading `textContent` back used to produce, without going near a
 * sink. Use it wherever `stripTags()` output is written through `textContent`.
 *
 * @param {string} string String to convert.
 * @returns {string}
 */
export declare function htmlToPlainText(string: string): string;
/**
 * Strip any HTML tag from the string.
 *
 * @param {string} string String to cut HTML from.
 * @returns {string}
 */
export declare function stripTags(string: string): string;
/**
 * Escapes the characters that carry meaning in HTML, so the string renders as the text it is.
 *
 * Prefer this over {@link stripTags} for a value interpolated into a markup string: `stripTags`
 * drops everything between a `<` and the next `>`, so a title such as `'Loaded 5 < 10 rows'` loses
 * half of itself, while escaping blocks the markup and keeps the text whole.
 *
 * @param {string} string String to escape.
 * @returns {string}
 */
export declare function escapeHtml(string: string): string;
/**
 * Converts camel case to hyphens in a string.
 *
 * @param {string} str - The string to convert.
 * @returns {string} - The converted string.
 */
export declare function toHyphen(str: string): string;
/**
 * Lowercases a string in a locale-aware and performant way.
 *
 * The built-in `toLocaleLowerCase(locale)` is correct but slow — passing an explicit
 * locale forces the JavaScript engine to use its full international library on every
 * call, even for languages like German or French where the result would be exactly the
 * same as plain `toLowerCase()`. This function checks first whether the given locale
 * actually changes anything, and falls back to the faster `toLowerCase()` when it does
 * not. The check result is cached, so the overhead is paid only once per locale.
 *
 * Invalid or empty locale tags (such as `''` or `'en_US'` with an underscore instead
 * of a hyphen) are handled gracefully instead of throwing an error.
 *
 * @param {string} value The string to lowercase.
 * @param {string} [locale] A BCP 47 locale tag such as `'tr-TR'` or `'en-US'`,
 *   or `undefined` to use the host default.
 * @returns {string} The lowercased string.
 */
export declare function localeLowerCase(value: string, locale?: string): string;
/**
 * Splits a string into the characters a reader sees. These are grapheme clusters, so a flag, a skin
 * tone emoji, a family emoji, or a letter with a combining mark is one character, not two or seven.
 *
 * @param {string} text The text to split.
 * @returns {string[]} The characters.
 */
export declare function splitIntoCharacters(text: string): string[];
/**
 * Counts the characters a reader sees in a string (see {@link splitIntoCharacters}), where
 * `String#length` counts UTF-16 code units.
 *
 * @param {string} value The string to measure.
 * @returns {number}
 */
export declare function getCharacterLength(value: string): number;
/**
 * Removes up to `count` characters that end right before the given UTF-16 index. A character is
 * never split. Stops early when it reaches the start of the string.
 *
 * @param {string} value The source string.
 * @param {number} index The UTF-16 index that the removed range ends at (exclusive).
 * @param {number} count The number of characters to remove.
 * @returns {object} The shortened string (`value`) and the UTF-16 index (`index`) that now sits where
 * the removed range began.
 */
export declare function removeCharactersBefore(value: string, index: number, count: number): {
    value: string;
    index: number;
};
