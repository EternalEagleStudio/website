import { type LinkScheme, type LinkTarget } from '../../utils/cellLinks';
/**
 * Class every `autoLink` anchor carries next to the shared `ht-link`. It is the selector the plugin
 * uses to find and unwrap its own anchors, so another feature's anchors are never touched.
 */
export declare const AUTO_LINK_CLASS_NAME = "ht-auto-link";
/**
 * Options for one `linkifyCell` pass, resolved from the plugin and cell settings.
 */
export interface LinkifyOptions {
    /**
     * The document URL that URLs are resolved against.
     */
    baseUrl: string;
    /**
     * Where the links open.
     */
    target: LinkTarget;
    /**
     * The allowed URL schemes.
     */
    schemes: readonly LinkScheme[];
    /**
     * `true` links URLs inside longer text; `false` links only a cell whose whole text is one URL.
     */
    inline: boolean;
    /**
     * `true` links only URLs that carry a scheme (`http`, `https`, `mailto`, `tel`). `false` also links
     * bare domains (`example.com`, as `https`) and bare email addresses (`jane@example.com`, as
     * `mailto`), validated against the bundled IANA top-level domain list.
     */
    strict: boolean;
    /**
     * Extra class names for every anchor.
     */
    classNames: readonly string[];
}
/**
 * Unwraps every `autoLink` anchor under `root`.
 *
 * @param {Element} root A cell, or the grid's root element.
 * @returns {number} The number of anchors removed.
 */
export declare function unlinkifyCell(root: Element): number;
/**
 * Decorates a rendered cell: removes this feature's anchors from the previous pass, then links the
 * URLs found in the current rendered text. A cell that already holds any other anchor (a `HYPERLINK`
 * cell, an `html` cell with a user link, a custom renderer's link) is left alone.
 *
 * @param {HTMLTableCellElement} TD The rendered cell element.
 * @param {LinkifyOptions} options The pass options.
 */
export declare function linkifyCell(TD: HTMLTableCellElement, options: LinkifyOptions): void;
