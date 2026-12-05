import type { HotInstance } from '../../../core/types';
/**
 * Returns the first grid-made link inside the selected cell's rendered element, or `null`.
 *
 * The rendered anchor is the single source of truth: every feature that links a cell
 * (`formulas.hyperlinks`, `autoLink`) marks its anchor with `ht-link`, so the command needs no
 * knowledge of which feature produced it. A cell that is not rendered has no anchor to read, so the
 * chord is left to the host application in that case.
 *
 * @param {Handsontable} hot The Handsontable instance.
 * @returns {HTMLAnchorElement|null} The anchor, or `null` when the selected cell holds no link.
 */
export declare function getSelectedCellLink(hot: HotInstance): HTMLAnchorElement | null;
export declare const command: {
    name: string;
    callback(hot: HotInstance): void;
};
