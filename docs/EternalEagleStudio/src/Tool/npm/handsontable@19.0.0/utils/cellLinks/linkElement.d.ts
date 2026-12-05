/**
 * Class every anchor the grid itself renders into a data cell carries. It is the opt-in marker for
 * the link styles (the base stylesheet deliberately leaves user-rendered anchors alone, #4363), the
 * selector the Alt+Enter command reads, and the selector that lets one feature clear another
 * feature's anchor before wrapping the same cell.
 */
export declare const LINK_CLASS_NAME = "ht-link";
/**
 * Class the wrapper of a hidden `mailto:`/`tel:` scheme prefix carries. The stylesheet hides any
 * element with this class; `hideSchemePrefix` is the only place that creates one.
 */
export declare const LINK_SCHEME_CLASS_NAME = "ht-link-scheme";
/**
 * Where a cell link opens.
 */
export type LinkTarget = '_blank' | '_self';
/**
 * Options for `createLinkElement`.
 */
export interface LinkElementOptions {
    /**
     * The resolved absolute URL. Callers pass the output of `resolveLinkUrl`, never raw cell text.
     */
    href: string;
    /**
     * Where the link opens.
     */
    target: LinkTarget;
    /**
     * Extra class names, appended after `ht-link`.
     */
    classNames?: readonly string[];
}
/**
 * Builds an empty cell-link anchor. `rel` and `tabIndex` are fixed: the anchor must never leak the
 * opener, and cell content stays out of the grid's tab order (Alt+Enter is the keyboard path).
 *
 * @param {Document} doc The document that owns the grid.
 * @param {LinkElementOptions} options The link options.
 * @returns {HTMLAnchorElement} The anchor, with no children yet.
 */
export declare function createLinkElement(doc: Document, { href, target, classNames }: LinkElementOptions): HTMLAnchorElement;
/**
 * Moves a cell's whole rendered content into an anchor, then appends the anchor as the sole child of
 * the cell's content root: the engine's `.htCellClip` wrapper when the row has an exact height,
 * otherwise `TD` itself (`getCellContentRoot`). Two call sites share this - `linkifyCell`'s
 * whole-cell mode and the Formulas plugin's `HYPERLINK` wrap - because wrapping `TD` directly would
 * rebuild an exact-height row's clipping wrapper on every render pass, and any node left outside it
 * would grow the row back to its content height.
 *
 * @param {HTMLTableCellElement} TD The rendered cell element.
 * @param {HTMLAnchorElement} link The anchor to wrap the content in. Not yet attached anywhere.
 */
export declare function wrapCellContent(TD: HTMLTableCellElement, link: HTMLAnchorElement): void;
/**
 * Hides the `mailto:`/`tel:` scheme prefix of an anchor's rendered text, wrapping it in a
 * `span.ht-link-scheme` that the stylesheet hides. The prefix stays in the DOM instead of being
 * removed: the caller re-tokenizes `TD.textContent` on every render pass, and a text that lost
 * `mailto:` or `tel:` would no longer look like a linkable scheme on the next pass. `href` and
 * `textContent` never change - only DOM nodes move.
 *
 * @param {HTMLAnchorElement} link The anchor to hide the scheme prefix of.
 * @returns {boolean} `true` when the prefix was wrapped; `false` when the anchor's `href` is not a
 * `mailto:`/`tel:` link, or its leading text does not carry that scheme.
 */
export declare function hideSchemePrefix(link: HTMLAnchorElement): boolean;
/**
 * Unwraps every anchor under `root` that matches `selector`, including anchors nested in each other
 * by an older render pass, and merges the text nodes each unwrap leaves behind. Merging matters: the
 * next decoration pass tokenizes text node by text node, so a URL split across two nodes would be
 * missed.
 *
 * The matching anchors are collected in one `querySelectorAll` pass instead of being re-queried from
 * `root` after every removal, which made the whole call quadratic in the number of matches. A single
 * snapshot still handles anchors nested inside each other correctly: `querySelectorAll` returns
 * document order, so an outer anchor is unwrapped before the inner one it contained, and the inner
 * one - still connected, just reparented - is already in the list to be unwrapped in its own turn.
 *
 * @param {Element} root The element to clean, usually a TD or the grid's root element.
 * @param {string} selector The anchor selector, e.g. `a.ht-link`.
 * @returns {number} The number of anchors removed.
 */
export declare function unwrapLinks(root: Element, selector: string): number;
