import type { HotInstance } from '../core/types';
/**
 * Converts Handsontable into HTMLTableElement.
 *
 * @param {Core} instance The Handsontable instance.
 * @returns {string} OuterHTML of the HTMLTableElement.
 */
export declare function instanceToHTML(instance: HotInstance): string;
/**
 * Converts a Handsontable instance into an `HTMLTableElement`, built as DOM nodes.
 *
 * The element used to be produced by feeding `instanceToHTML()` to `insertAdjacentHTML`, which is
 * a Trusted Types sink: `toTableElement()` threw under `require-trusted-types-for 'script'`.
 * Building the nodes touches no sink.
 *
 * The result matches parsing `instanceToHTML()` node for node, which
 * `src/utils/__tests__/parseTable.unit.ts` pins by comparing the two. That is why the cell text is
 * written the way it is: `instanceToHTML` escapes `<`/`>` and then encodes spaces as `&nbsp;` and
 * tabs as `&#9;`, so the parsed text carried non-breaking spaces and real tabs. Newlines became
 * `<br>` elements each followed by a newline. The encoder writes "\r\n" after the tag, but the HTML
 * parser normalizes CRLF to LF in text, so the DOM the string form produced carried a bare "\n" -
 * which is what this builds. That test caught the difference.
 *
 * The match has one documented limit, on cell text only: `decodeHtmlEntities()` knows a fixed set
 * of named references where the parser knows the whole HTML5 table, so a cell holding
 * `a &hearts; b` used to come back decoded and now stays literal. Numeric references are unaffected.
 *
 * @param {object} instance The Handsontable instance.
 * @param {Document} rootDocument The document to build the nodes in.
 * @returns {HTMLTableElement} The table element.
 */
export declare function instanceToTableElement(instance: HotInstance, rootDocument: Document): HTMLTableElement;
/**
 * Converts 2D array into HTMLTableElement.
 *
 * @param {Array} input Input array which will be converted to HTMLTable.
 * @returns {string} OuterHTML of the HTMLTableElement.
 */
export declare function _dataToHTML(input: unknown[][]): string;
/**
 * Replaces each `<td>...</td>` in the HTML string with a normalized version that keeps only
 * text-like content (strips nested tables, VML/shapes, etc.). Uses matching close-tag search
 * so that nested `<td>` (e.g. from Excel paste with shapes) do not truncate the payload.
 * Exported so clipboard HTML can be normalized before sanitization.
 *
 * @param {string} html Raw HTML (e.g. from clipboard text/html).
 * @returns {string} HTML with each cell replaced by opening tag + stripped text + `</td>`.
 */
export declare function replaceTdCellsWithTextContent(html: string): string;
/**
 * Converts HTMLTable or string into Handsontable configuration object.
 *
 * @param {Element|string} element Node element which should contain `<table>...</table>`. May also
 * be a `TrustedHTML`, which is what a page enforcing Trusted Types gets back from its sanitizer;
 * it is handed to the parser untouched.
 * @param {Document} [rootDocument] The document window owner.
 * @param {object} [options] Parsing options.
 * @param {boolean} [options.normalize=true] Whether to run `replaceTdCellsWithTextContent()` on the
 * markup first. Pass `false` for a payload that must not be rewritten - the clipboard path passes
 * `typeof value === 'string'`, so a sanitizer's string output is still flattened here while a
 * `TrustedHTML` is left alone, because a string rewrite would strip the trust the parser needs.
 * @returns {object} Return configuration object. Contains keys as DefaultSettings.
 */
export declare function htmlToGridSettings(element: HTMLTableElement | string | {
    toString(): string;
}, rootDocument?: Document, options?: {
    normalize?: boolean;
}): Record<string, unknown> | undefined;
