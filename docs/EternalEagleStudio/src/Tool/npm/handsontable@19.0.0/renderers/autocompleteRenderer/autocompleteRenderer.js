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
    get RENDERER_TYPE () {
        return RENDERER_TYPE;
    },
    get autocompleteRenderer () {
        return autocompleteRenderer;
    }
});
const _htmlRenderer = require("../htmlRenderer");
const _textRenderer = require("../textRenderer");
const _eventManager = /*#__PURE__*/ _interop_require_default(require("../../eventManager"));
const _element = require("../../helpers/dom/element");
const _event = require("../../helpers/dom/event");
const _a11y = require("../../helpers/a11y");
const _icons = require("../../themes/engine/icons");
function _interop_require_default(obj) {
    return obj && obj.__esModule ? obj : {
        default: obj
    };
}
const RENDERER_TYPE = 'autocomplete';
function autocompleteRenderer(hotInstance, TD, row, col, prop, value, cellProperties) {
    const { rootDocument } = hotInstance;
    const rendererFunc = cellProperties.allowHtml ? _htmlRenderer.htmlRenderer : _textRenderer.textRenderer;
    const ARROW = rootDocument.createElement('DIV');
    const isAriaEnabled = hotInstance.getSettings().ariaTags;
    ARROW.className = 'htAutocompleteArrow';
    if (isAriaEnabled) {
        ARROW.setAttribute(...(0, _a11y.A11Y_HIDDEN)());
    }
    // The text glyph is hidden by `font-size: 0` on `.htAutocompleteArrow` (`_autocomplete-
    // renderer.scss`) wherever the theme paints the real one from an icon mask, so it stays as the
    // fallback a bare, unthemed grid renders instead - same reasoning as the context menu's check
    // mark (`menuItemRenderer.ts`).
    ARROW.appendChild(rootDocument.createTextNode(String.fromCharCode(9660)));
    ARROW.appendChild((0, _icons.createIcon)(hotInstance, 'selectArrow'));
    rendererFunc.apply(this, [
        hotInstance,
        TD,
        row,
        col,
        prop,
        value,
        cellProperties
    ]);
    // Written through the content root so an exact-height row's clipping wrapper survives the redraw
    // and the arrow lands inside it (in-flow content outside the wrapper would grow the row back).
    const contentRoot = (0, _element.getCellContentRoot)(TD);
    if (!contentRoot.firstChild) {
        // otherwise empty fields appear borderless in demo/renderers.html (IE)
        contentRoot.appendChild(rootDocument.createTextNode(String.fromCharCode(160))); // workaround for https://github.com/handsontable/handsontable/issues/1946
    // this is faster than innerHTML. See: https://github.com/handsontable/handsontable/wiki/JavaScript-&-DOM-performance-tips
    }
    contentRoot.insertBefore(ARROW, contentRoot.firstChild);
    (0, _element.addClass)(TD, 'htAutocomplete');
    if (!hotInstance.acArrowListener) {
        const eventManager = new _eventManager.default(hotInstance);
        // not very elegant but easy and fast
        hotInstance.acArrowListener = function(event) {
            // Only the left button opens the list. Walkontable applies the same button check to its own
            // double-click-to-open path, and without it a right-click on the arrow opens the editor
            // alongside the context menu. Walkontable pairs that check with a `touchApplied` escape
            // hatch; this path needs none, because a tap reaches it only as a compatibility `mousedown`,
            // which carries `button === 0` like any other left press.
            // Matched by ancestor, not by the target's own class: the arrow hosts a real icon element,
            // and a theme `icons` renderer may put its own markup inside it (an inline SVG, a span). The
            // base `.ht-icon` is `pointer-events: none`, which such a child inherits, so today the hit
            // still lands on the arrow div - but a gate that depends on a CSS property is a trap.
            // A press an earlier listener claimed (the FormulaBuilder plugin picks the cell as a formula
            // reference) must not open the cell's own editor. Such a listener sets only the flag, without
            // `cancelBubble`, so the press still reaches `document` and closes an open menu.
            if ((0, _event.isImmediatePropagationStopped)(event)) {
                return;
            }
            if ((0, _event.isLeftClick)(event) && (0, _element.eventTargetEl)(event).closest('.htAutocompleteArrow') !== null) {
                // The `null` event is load-bearing, not laziness: `EditorManager#openEditor` only applies
                // its "no editor for a multi-cell selection" default when the event is a `MouseEvent`, so
                // forwarding the real one here would stop the arrow from opening the list after a
                // shift-drag range. Changing that is a behavior change, not a cleanup.
                hotInstance.view._wt.getSetting('onCellDblClick', null, hotInstance._createCellCoords(row, col), TD);
            }
        };
        eventManager.addEventListener(hotInstance.rootElement, 'mousedown', hotInstance.acArrowListener);
        // We need to unbind the listener after the table has been destroyed
        hotInstance.addHookOnce('afterDestroy', ()=>{
            eventManager.destroy();
        });
    }
}
autocompleteRenderer.RENDERER_TYPE = RENDERER_TYPE;
