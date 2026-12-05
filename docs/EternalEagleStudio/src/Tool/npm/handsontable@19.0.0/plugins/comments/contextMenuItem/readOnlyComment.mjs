import * as C from '../../../i18n/constants.mjs';
import { checkSelectionConsistency, getSelectionCheckState } from '../../../utils/menu/utils.mjs';
import { hasCommentAtCell, hasCommentInMeta } from '../utils.mjs';
import { META_COMMENT, META_READONLY } from '../constants.mjs';
/**
 * Reads whether a cell's comment is read-only, or `null` when the cell does not take part: a hidden
 * cell under a merged block, or a cell holding no comment (see `hasCommentInMeta()`).
 *
 * @param {Core} hot The Handsontable instance.
 * @param {number} row The visual row index.
 * @param {number} col The visual column index.
 * @returns {boolean|null}
 */ function getCommentReadOnlyState(hot, row, col) {
    // One transient read serves both the check and the flag; the click asks twice per cell.
    const cellMeta = hot.getCellMetaTransient(row, col);
    if (!hasCommentInMeta(cellMeta)) {
        return null;
    }
    return !!cellMeta[META_COMMENT][META_READONLY];
}
/**
 * @param {Comments} plugin The Comments plugin instance.
 * @returns {object}
 */ export default function readOnlyCommentItem(plugin) {
    return {
        key: 'commentsReadOnly',
        name () {
            return this.getTranslatedPhrase(C.CONTEXTMENU_ITEMS_READ_ONLY_COMMENT);
        },
        checked () {
            return getSelectionCheckState(this.getSelectedRange() ?? [], (row, col)=>getCommentReadOnlyState(this, row, col));
        },
        callback () {
            const range = this.getSelectedRangeActive();
            if (!range) {
                return;
            }
            // One state for every comment, as `make_read_only` does, so a mixed mark clears on click: any
            // read-only comment makes them all writable, otherwise they all become read-only.
            const atLeastOneReadOnly = checkSelectionConsistency([
                range
            ], (row, col)=>getCommentReadOnlyState(this, row, col) === true);
            // Every cell's change is one undo step together.
            plugin.runOperation('comment', ()=>range.forAll((row, column)=>{
                    if (row >= 0 && column >= 0 && getCommentReadOnlyState(this, row, column) !== null) {
                        plugin.updateCommentMeta(row, column, {
                            [META_READONLY]: !atLeastOneReadOnly
                        });
                    }
                }));
        },
        disabled () {
            const range = this.getSelectedRangeActive();
            if (!range || range.highlight.isHeader() || this.selection.isEntireRowSelected() && this.selection.isEntireColumnSelected() || this.countRenderedRows() === 0 || this.countRenderedCols() === 0) {
                return true;
            }
            // The callback toggles every comment in the range, so the item stays available while any
            // cell in it has one, not only the highlighted cell.
            return !checkSelectionConsistency([
                range
            ], (row, col)=>hasCommentAtCell(this, row, col));
        }
    };
}
