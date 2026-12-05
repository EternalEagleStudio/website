import { align, getAlignmentClasses, getAlignmentClassNames } from '../utils.mjs';
import { KEY as SEPARATOR } from './separator.mjs';
import * as C from '../../../i18n/constants.mjs';
import { deepClone } from '../../../helpers/object.mjs';
import { stripRendererClassNames } from '../../../helpers/rendererClassNames.mjs';
export const KEY = 'alignment';
/**
 * Reads the `className` the user holds on a cell. The class names a renderer appended are left out, so
 * a write built from it does not hand them over as the user's own.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {number} row The visual row index.
 * @param {number} col The visual column index.
 * @returns {object} A cell descriptor that holds the user's `className`.
 */ function getUserClassNameDescriptor(hot, row, col) {
    const cellMeta = hot.getCellMetaTransient(row, col);
    return {
        className: stripRendererClassNames(cellMeta, cellMeta.className)
    };
}
/**
 * Aligns the selected cells, as one user action (one undo step).
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {string} type `horizontal` or `vertical`.
 * @param {string} alignment The alignment class name.
 */ function applyAlignment(hot, type, alignment) {
    hot.runOperation('cell_alignment', ()=>{
        const selectedRange = hot.getSelectedRange() ?? [];
        // The snapshot holds the alignment class names only. A custom class is not part of the alignment state.
        const stateBefore = getAlignmentClasses(selectedRange, (row, col)=>getAlignmentClassNames(getUserClassNameDescriptor(hot, row, col).className));
        // The undo step holds plain copies: the ranges are the selection's own and change with it, and a hook
        // listener may edit the `stateBefore` it receives.
        hot._getOperationScope().describe({
            stateBefore: deepClone(stateBefore),
            range: deepClone(selectedRange),
            type,
            alignment
        });
        hot.runHooks('beforeCellAlignment', stateBefore, selectedRange, type, alignment);
        align(selectedRange, type, alignment, (row, col)=>getUserClassNameDescriptor(hot, row, col), (row, col, key, value)=>hot.setCellMeta(row, col, key, value));
        hot.render();
    }, 'ContextMenu.alignment');
}
/**
 * @returns {object}
 */ export default function alignmentItem() {
    return {
        key: KEY,
        name () {
            return this.getTranslatedPhrase(C.CONTEXTMENU_ITEMS_ALIGNMENT);
        },
        disabled () {
            if (this.countRows() === 0 || this.countCols() === 0) {
                return true;
            }
            const range = this.getSelectedRangeActive();
            if (!range) {
                return true;
            }
            if (range.isSingleHeader()) {
                return true;
            }
            return !(this.getSelectedRange() && !this.selection.isSelectedByCorner());
        },
        submenu: {
            items: [
                {
                    key: `${KEY}:left`,
                    name () {
                        return this.getTranslatedPhrase(C.CONTEXTMENU_ITEMS_ALIGNMENT_LEFT);
                    },
                    callback () {
                        applyAlignment(this, 'horizontal', 'htLeft');
                    },
                    disabled: false
                },
                {
                    key: `${KEY}:center`,
                    name () {
                        return this.getTranslatedPhrase(C.CONTEXTMENU_ITEMS_ALIGNMENT_CENTER);
                    },
                    callback () {
                        applyAlignment(this, 'horizontal', 'htCenter');
                    },
                    disabled: false
                },
                {
                    key: `${KEY}:right`,
                    name () {
                        return this.getTranslatedPhrase(C.CONTEXTMENU_ITEMS_ALIGNMENT_RIGHT);
                    },
                    callback () {
                        applyAlignment(this, 'horizontal', 'htRight');
                    },
                    disabled: false
                },
                {
                    key: `${KEY}:justify`,
                    name () {
                        return this.getTranslatedPhrase(C.CONTEXTMENU_ITEMS_ALIGNMENT_JUSTIFY);
                    },
                    callback () {
                        applyAlignment(this, 'horizontal', 'htJustify');
                    },
                    disabled: false
                },
                {
                    name: SEPARATOR
                },
                {
                    key: `${KEY}:top`,
                    name () {
                        return this.getTranslatedPhrase(C.CONTEXTMENU_ITEMS_ALIGNMENT_TOP);
                    },
                    callback () {
                        applyAlignment(this, 'vertical', 'htTop');
                    },
                    disabled: false
                },
                {
                    key: `${KEY}:middle`,
                    name () {
                        return this.getTranslatedPhrase(C.CONTEXTMENU_ITEMS_ALIGNMENT_MIDDLE);
                    },
                    callback () {
                        applyAlignment(this, 'vertical', 'htMiddle');
                    },
                    disabled: false
                },
                {
                    key: `${KEY}:bottom`,
                    name () {
                        return this.getTranslatedPhrase(C.CONTEXTMENU_ITEMS_ALIGNMENT_BOTTOM);
                    },
                    callback () {
                        applyAlignment(this, 'vertical', 'htBottom');
                    },
                    disabled: false
                }
            ]
        }
    };
}
