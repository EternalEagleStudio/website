"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
function _export(target, all) {
    for(var name in all)Object.defineProperty(target, name, {
        enumerable: true,
        get: Object.getOwnPropertyDescriptor(all, name).get
    });
}
_export(exports, {
    get CHIP_CLASS () {
        return _utils.CHIP_CLASS;
    },
    get RENDERER_TYPE () {
        return RENDERER_TYPE;
    },
    get multiSelectRenderer () {
        return multiSelectRenderer;
    }
});
const _baseRenderer = require("../baseRenderer");
const _element = require("../../helpers/dom/element");
const _mixed = require("../../helpers/mixed");
const _utils = require("./utils/utils");
const RENDERER_TYPE = 'multiselect';
const MULTISELECT_RENDERER_CLASS = 'ht-multi-select-renderer';
const CHIPS_CONTAINER_CLASS = 'ht-multi-select-chips-container';
/**
 * Puts the dropdown indicator in the cell and wires its single-click handler.
 *
 * The indicator goes in as the first child so its float clears the cell's content, the same
 * placement `autocompleteRenderer` uses for `htAutocompleteArrow`.
 *
 * Handsontable reuses `TD` elements between renders, so this relies on every caller having cleared
 * the cell first — the two data branches through `empty()`, and the placeholder branch through
 * `fastInnerText`, whose fast lane needs a lone text node as `firstChild` and therefore always
 * falls through to `empty()` while an indicator sits there. `multiSelectRenderer.unit.js` pins that
 * a stale indicator does not survive a re-render.
 *
 * @param {HotInstance} hotInstance The Handsontable instance.
 * @param {HTMLTableCellElement} TD The rendered cell element.
 * @param {number} row The visual row index.
 * @param {number} col The visual column index.
 * @param {boolean} isAriaEnabled `true` when the `ariaTags` option is enabled.
 */ function renderDropdownIndicator(hotInstance, TD, row, col, isAriaEnabled) {
    // Inside the content root so an exact-height row's clipping wrapper keeps the indicator too.
    const contentRoot = (0, _element.getCellContentRoot)(TD);
    contentRoot.insertBefore((0, _utils.createDropdownIndicator)(hotInstance.rootDocument, isAriaEnabled, row, col, hotInstance), contentRoot.firstChild);
    (0, _utils.registerDropdownIndicatorEvents)(hotInstance);
}
function multiSelectRenderer(hotInstance, TD, row, col, prop, value, cellProperties) {
    (0, _baseRenderer.baseRenderer)(hotInstance, TD, row, col, prop, value, cellProperties);
    const { rootDocument } = hotInstance;
    const isAriaEnabled = hotInstance.getSettings().ariaTags ?? false;
    let escaped = value;
    if ((0, _mixed.isEmpty)(escaped) && cellProperties.placeholder) {
        escaped = cellProperties.placeholder;
        escaped = (0, _mixed.stringify)(escaped);
        (0, _element.fastInnerText)(TD, escaped);
        renderDropdownIndicator(hotInstance, TD, row, col, isAriaEnabled);
        return;
    }
    const physicalRow = hotInstance.toPhysicalRow(row);
    const sourceData = hotInstance.getSourceDataAtCell(physicalRow, col);
    const values = (0, _utils.parseValue)(sourceData);
    // Written through the content root so an exact-height row's clipping wrapper survives the redraw.
    const contentRoot = (0, _element.getCellContentRoot)(TD);
    (0, _element.empty)(contentRoot);
    (0, _element.addClass)(TD, MULTISELECT_RENDERER_CLASS);
    if (values.length === 0) {
        contentRoot.appendChild(rootDocument.createTextNode(''));
        renderDropdownIndicator(hotInstance, TD, row, col, isAriaEnabled);
        return;
    }
    const chipsContainer = rootDocument.createElement('div');
    chipsContainer.className = CHIPS_CONTAINER_CLASS;
    // A cell that refuses edits (`readOnly`, or no editor) draws its chips without remove buttons,
    // unless `readOnlyStyling: false` asks it to look editable.
    const hasRemoveButton = (0, _utils.hasChipRemoveButton)(cellProperties);
    values.forEach((item)=>{
        const chip = (0, _utils.createChipElement)(rootDocument, item, isAriaEnabled, row, col, prop, hotInstance, hasRemoveButton);
        chipsContainer.appendChild(chip);
    });
    contentRoot.appendChild(chipsContainer);
    (0, _utils.registerChipRemovingEvents)(hotInstance, RENDERER_TYPE);
    // Added before the overflow pass so that pass can measure the indicator and reserve its width.
    renderDropdownIndicator(hotInstance, TD, row, col, isAriaEnabled);
    const columnWidth = (0, _utils.cacheColumnWidthAndRegisterResizeHook)(hotInstance, col);
    (0, _utils.handleChipsOverflow)(columnWidth, chipsContainer, rootDocument);
}
