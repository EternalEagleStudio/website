import type { HotInstance } from '../../core/types';
import { META_COMMENT, type CommentObject } from './constants';
/**
 * Get the horizontal anchor width used to place the comments editor.
 *
 * For merged cells, use the rendered TD width (the full merged width) instead of
 * the base column width so the editor opens at the merged cell's right edge.
 *
 * @param {number} metaColspan The colspan value from the cell meta (1 for non-merged cells).
 * @param {HTMLTableCellElement} TD The rendered table cell.
 * @param {number} renderableColumnWidth Width of the renderable column.
 * @returns {number}
 */
export declare function getEditorAnchorWidth(metaColspan: number, TD: HTMLTableCellElement, renderableColumnWidth: number): number;
/**
 * Get the height the comments editor takes when the comment has no saved size.
 *
 * A range that spans more than one row gets the height of its rendered cell, so the editor does not
 * stick out below the range or end short of it. Any other cell keeps the default height.
 *
 * @param {number} rowspan The number of rows the rendered cell spans (1 for non-merged cells).
 * @param {number} cellHeight Height of the rendered table cell.
 * @returns {number | undefined} The height in pixels, or `undefined` when the default applies.
 */
export declare function getEditorAnchorHeight(rowspan: number, cellHeight: number): number | undefined;
/**
 * Get how far the top edge of the active selection border reaches above a cell's own top edge.
 *
 * The border is drawn around the active highlight, `0` to a pixel outside the cell's box: the border moves back onto
 * the cell's top edge under a column header, on a cell that draws its own top border, and under an overlay. Reading
 * the drawn border instead of repeating those conditions keeps the editor flush with what the user sees. It answers
 * `0` when the cell is not the active highlight (a comment opened by a hover, or a selection elsewhere).
 *
 * @param {HTMLTableCellElement} TD The rendered table cell the editor is anchored to.
 * @param {number} maxOverhang The most, in pixels, the answer can be.
 * @returns {number} The gap in pixels, from `0` to `maxOverhang`.
 */
export declare function getSelectionBorderOverhang(TD: HTMLTableCellElement, maxOverhang: number): number;
/**
 * The cell meta fields the comment menu items read.
 */
export type CommentCellMeta = {
    [META_COMMENT]?: CommentObject;
    hidden?: boolean;
};
/**
 * Checks whether a cell's meta holds a comment the user can act on. A hidden cell under a merged block
 * does not count, and neither does comment meta without a value, which earlier versions of the
 * "Read-only comment" item's click left on cells without a comment.
 *
 * @param {object} cellMeta The cell meta.
 * @returns {boolean}
 */
export declare function hasCommentInMeta(cellMeta: CommentCellMeta): boolean;
/**
 * Checks whether a cell holds a comment the user can act on (see `hasCommentInMeta()`).
 *
 * Read transiently rather than through `plugin.getCommentMeta()`, which resolves via `getCellMeta`.
 * The comment menu items walk the whole selection on every menu draw, so the materializing read would
 * retain one meta object per visited cell for the grid's life – the pattern `handsontable/AGENTS.md`
 * bans for a range loop.
 *
 * @param {Core} hot The Handsontable instance.
 * @param {number} row The visual row index.
 * @param {number} col The visual column index.
 * @returns {boolean}
 */
export declare function hasCommentAtCell(hot: HotInstance, row: number, col: number): boolean;
