"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "createMenuItemRenderer", {
    enumerable: true,
    get: function() {
        return createMenuItemRenderer;
    }
});
const _utils = require("./utils");
const _element = require("../../../helpers/dom/element");
const _a11y = require("../../../helpers/a11y");
const _sanitizer = require("../../../utils/sanitizer");
const _icons = require("../../../themes/engine/icons");
/**
 * The mark a checked menu item is prefixed with. Kept as a character code, as the label string it
 * replaced was - see https://github.com/handsontable/handsontable/issues/1946.
 */ const CHECK_MARK = String.fromCharCode(10003);
/**
 * The mark a partly-checked menu item is prefixed with – an en dash, the conventional glyph for a
 * checkbox that is neither on nor off. Both marks are hidden by `font-size: 0` wherever the themes
 * paint the real one from an icon mask, so this is the text a bare, unthemed menu falls back to.
 */ const MIXED_MARK = String.fromCharCode(8211);
function createMenuItemRenderer(mainTableHot) {
    /**
   * Menu item renderer.
   *
   * @private
   * @param {Core} menuHot The Handsontable instance.
   * @param {HTMLCellElement} TD The rendered cell element.
   * @param {number} row The visual index.
   * @param {number} col The visual index.
   * @param {string} prop The column property if used.
   * @param {string} value The cell value.
   * @param {object} cellProperties The cell meta object (see {@link Core#getCellMeta}).
   */ return (menuHot, TD, row, col, prop, value, cellProperties)=>{
        const item = menuHot.getSourceDataAtRow(row);
        const wrapper = mainTableHot.rootDocument.createElement('div');
        const itemValue = typeof value === 'function' ? value.call(mainTableHot) : value;
        const ariaLabel = typeof item.ariaLabel === 'function' ? item.ariaLabel.call(mainTableHot) : item.ariaLabel;
        const ariaChecked = typeof item.ariaChecked === 'function' ? item.ariaChecked.call(mainTableHot) : item.ariaChecked;
        const checkedState = (0, _utils.getItemCheckedState)(item, mainTableHot);
        // Read once per render: a `disabled()` callback may walk the whole selection (the comment items
        // do), and the ARIA attributes and the class below all need the same answer.
        const isDisabled = (0, _utils.isItemDisabled)(item, mainTableHot);
        cellProperties.readOnlyCellClassName = '';
        (0, _element.empty)(TD);
        (0, _element.addClass)(wrapper, 'htItemWrapper');
        if (mainTableHot.getSettings().ariaTags) {
            const isFocusable = !isDisabled && !(0, _utils.isItemSelectionDisabled)(item) && !(0, _utils.isItemSeparator)(item);
            (0, _element.setAttribute)(TD, [
                ...(0, _utils.isItemCheckable)(item) ? [
                    item.radio === true ? (0, _a11y.A11Y_MENU_ITEM_RADIO)() : (0, _a11y.A11Y_MENU_ITEM_CHECKBOX)(),
                    (0, _a11y.A11Y_LABEL)(ariaLabel ?? itemValue),
                    (0, _a11y.A11Y_CHECKED)(ariaChecked ?? checkedState)
                ] : [
                    (0, _a11y.A11Y_MENU_ITEM)(),
                    (0, _a11y.A11Y_LABEL)(itemValue)
                ],
                ...isFocusable ? [
                    (0, _a11y.A11Y_TABINDEX)(-1)
                ] : [],
                ...isDisabled ? [
                    (0, _a11y.A11Y_DISABLED)()
                ] : [],
                ...(0, _utils.isItemSubMenu)(item) ? [
                    (0, _a11y.A11Y_EXPANDED)(false)
                ] : []
            ]);
        }
        TD.className = '';
        TD.appendChild(wrapper);
        if ((0, _utils.isItemSeparator)(item)) {
            (0, _element.addClass)(TD, 'htSeparator');
        } else if (typeof item.renderer === 'function') {
            (0, _element.addClass)(TD, 'htCustomMenuRenderer');
            TD.appendChild(item.renderer(menuHot, wrapper, row, col, prop, itemValue));
        } else {
            const itemStr = String(itemValue);
            (0, _element.fastInnerHTML)(wrapper, itemStr, (0, _sanitizer.getSanitizer)(mainTableHot), 'contextMenu', mainTableHot.rootElement);
            if (checkedState) {
                // Built here as a DOM node rather than baked into the label string by the item itself.
                // `fastInnerHTML` is a Trusted Types sink, so a label carrying the grid's own markup made
                // every checked item throw under `require-trusted-types-for 'script'` (DEV-2650).
                //
                // Added after the `fastInnerHTML` call, which replaces everything the wrapper holds - but
                // it goes FIRST in the DOM, so the rendered shape stays `[span, label]`.
                //
                // The mixed mark takes its own class rather than `selected` plus a modifier: `selected`
                // carries the check glyph's mask from the icons stylesheet, and is what the active-row
                // background matches on. A partly-on item is neither, so it opts out of both.
                const isMixed = checkedState === _utils.MENU_ITEM_MIXED;
                const checkMark = mainTableHot.rootDocument.createElement('span');
                checkMark.className = isMixed ? 'htMixed' : 'selected';
                checkMark.textContent = isMixed ? MIXED_MARK : CHECK_MARK;
                checkMark.appendChild((0, _icons.createIcon)(mainTableHot, isMixed ? 'collapseOff' : 'check'));
                wrapper.insertBefore(checkMark, wrapper.firstChild);
            }
        }
        if (isDisabled) {
            (0, _element.addClass)(TD, 'htDisabled');
        } else if ((0, _utils.isItemSelectionDisabled)(item)) {
            (0, _element.addClass)(TD, 'htSelectionDisabled');
        } else if ((0, _utils.isItemSubMenu)(item)) {
            (0, _element.addClass)(TD, 'htSubmenu');
            wrapper.appendChild((0, _icons.createIcon)(mainTableHot, 'arrowRight', {
                flipInRtl: true,
                className: 'htSubmenuIcon'
            }));
        }
    };
}
