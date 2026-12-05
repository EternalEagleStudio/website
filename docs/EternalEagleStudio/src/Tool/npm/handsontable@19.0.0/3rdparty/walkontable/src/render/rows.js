"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "RowsRenderer", {
    enumerable: true,
    get: function() {
        return RowsRenderer;
    }
});
const _base = require("./_base");
const _console = require("../../../../helpers/console");
const _templateLiteralTag = require("../../../../helpers/templateLiteralTag");
const _orderView = require("../utils/orderView");
const _element = require("../../../../helpers/dom/element");
const _a11y = require("../../../../helpers/a11y");
function _check_private_redeclaration(obj, privateCollection) {
    if (privateCollection.has(obj)) {
        throw new TypeError("Cannot initialize the same private elements twice on an object");
    }
}
function _class_apply_descriptor_get(receiver, descriptor) {
    if (descriptor.get) {
        return descriptor.get.call(receiver);
    }
    return descriptor.value;
}
function _class_apply_descriptor_set(receiver, descriptor, value) {
    if (descriptor.set) {
        descriptor.set.call(receiver, value);
    } else {
        if (!descriptor.writable) {
            throw new TypeError("attempted to set read only private field");
        }
        descriptor.value = value;
    }
}
function _class_extract_field_descriptor(receiver, privateMap, action) {
    if (!privateMap.has(receiver)) {
        throw new TypeError("attempted to " + action + " private field on non-instance");
    }
    return privateMap.get(receiver);
}
function _class_private_field_get(receiver, privateMap) {
    var descriptor = _class_extract_field_descriptor(receiver, privateMap, "get");
    return _class_apply_descriptor_get(receiver, descriptor);
}
function _class_private_field_init(obj, privateMap, value) {
    _check_private_redeclaration(obj, privateMap);
    privateMap.set(obj, value);
}
function _class_private_field_set(receiver, privateMap, value) {
    var descriptor = _class_extract_field_descriptor(receiver, privateMap, "set");
    _class_apply_descriptor_set(receiver, descriptor, value);
    return value;
}
function _class_private_method_get(receiver, privateSet, fn) {
    if (!privateSet.has(receiver)) {
        throw new TypeError("attempted to get private field on non-instance");
    }
    return fn;
}
function _class_private_method_init(obj, privateSet) {
    _check_private_redeclaration(obj, privateSet);
    privateSet.add(obj);
}
const ROW_CLASSNAMES = {
    rowEven: 'ht__row_even',
    rowOdd: 'ht__row_odd'
};
let performanceWarningAppeared = false;
var /**
   * The source row the first TR held after the last render. `-1` until the first render, which is
   * what tells the rotation there is no previous band to rotate.
   *
   * @type {number}
   */ _lastOffset = /*#__PURE__*/ new WeakMap(), /**
   * The number of TR elements the last render left in the root node.
   *
   * @type {number}
   */ _lastSize = /*#__PURE__*/ new WeakMap(), /**
   * The host's render epoch the previous render recorded with `#lastOffset` (see
   * `TableRenderer#renderEpoch`).
   */ _lastEpoch = /*#__PURE__*/ new WeakMap(), /**
   * Gives the focus back to an element the rotation detached and re-attached, on an engine that
   * blurred it on removal. Runs after the row pass has settled the TBODY, so the `focusin` this fires
   * reaches its listeners with every TR in place; nothing in the tree renders or reads a cell element
   * from a focus event, and an editor's input lives outside the TBODY, so it is never the element
   * this refocuses.
   *
   * @param {HTMLElement|null} focusedElement The element `#recycleRows` found focused inside the band.
   */ _restoreFocus = /*#__PURE__*/ new WeakSet(), /**
   * On a scroll-driven draw, rotates the TR elements so a row that stays in the rendered band keeps
   * its TR (and so its TDs). The rows that scrolled out wrap to the other end and are overwritten by
   * the rows that scrolled in. After the rotation the TR at index `i` holds source row
   * `nextOffset + i` for every row that was already rendered, which is exactly what the cell pass is
   * about to paint there – so the host's paint stamps match for the whole overlap and, under
   * `renderMode: 'onChange'`, those cells are left as they are. Only rows that LEAVE the band wrap:
   * a band that moves up and grows past its old end at the same time (a refill re-pass, or a
   * recompute with non-uniform heights) keeps every tail row in place and gets fresh TRs for the
   * front slots the leaving rows cannot fill; `start()` counts them as part of the band.
   *
   * @param {number} nextOffset The source row the first TR will hold on this draw.
   * @param {number} nextSize The number of rows this draw will render.
   * @returns {HTMLElement|null} The focused element the move detached, for `#restoreFocus` to give the
   *   focus back to once the band has settled; `null` when nothing was rotated or nothing was focused
   *   inside the band.
   */ _recycleRows = /*#__PURE__*/ new WeakSet(), /**
   * Returns the TR of this TBODY that holds the element, crossing the shadow boundary of a
   * web-component cell through the element's shadow hosts; `null` when no TR of this TBODY holds it.
   *
   * @param {HTMLElement} element The focused element.
   * @returns {HTMLElement|null}
   */ _rowOf = /*#__PURE__*/ new WeakSet();
class RowsRenderer extends _base.BaseRenderer {
    /**
   * Returns currently rendered node.
   *
   * @param {string} visualIndex Visual index of the rendered node (it always goeas from 0 to N).
   * @returns {HTMLTableRowElement}
   */ getRenderedNode(visualIndex) {
        return this.orderView.getNode(visualIndex);
    }
    /**
   * Renders the cells.
   */ render() {
        const { rowsToRender } = this.table;
        if (!performanceWarningAppeared && rowsToRender > 1000) {
            performanceWarningAppeared = true;
            (0, _console.warn)((0, _templateLiteralTag.toSingleLine)`Performance tip: Handsontable rendered more than 1000 visible rows.\x20
        Consider limiting the number of rendered rows by specifying the table height and/or\x20
        turning off the "renderAllRows" option.`);
        }
        if (this.table.isAriaEnabled()) {
            (0, _element.setAttribute)(this.rootNode, [
                (0, _a11y.A11Y_ROWGROUP)()
            ]);
        }
        const nextOffset = rowsToRender > 0 ? this.table.renderedRowToSource(0) : 0;
        const focusedElement = _class_private_method_get(this, _recycleRows, recycleRows).call(this, nextOffset, rowsToRender);
        this.orderView.setSize(rowsToRender).setOffset(nextOffset).start();
        // Recorded right after the elements were rotated and the band was sized, so the record describes
        // the TBODY from here on whatever a later pass does with it. The epoch says which index-mapper
        // state the offset belongs to.
        _class_private_field_set(this, _lastOffset, nextOffset);
        _class_private_field_set(this, _lastSize, rowsToRender);
        _class_private_field_set(this, _lastEpoch, this.table.renderEpoch);
        for(let visibleRowIndex = 0; visibleRowIndex < rowsToRender; visibleRowIndex++){
            this.orderView.render();
            const TR = this.orderView.getCurrentNode();
            const sourceRowIndex = this.table.renderedRowToSource(visibleRowIndex);
            if (!TR) {
                continue; // eslint-disable-line no-continue
            }
            if (this.table.isAriaEnabled()) {
                (0, _element.setAttribute)(TR, [
                    (0, _a11y.A11Y_ROW)(),
                    // `aria-rowindex` is incremented by both tbody and thead rows.
                    (0, _a11y.A11Y_ROWINDEX)(sourceRowIndex + (this.table.rowUtils?.deps?.getColumnHeaders()?.length ?? 0) + 1)
                ]);
            }
            if ((sourceRowIndex + 1) % 2 === 0) {
                if (!(0, _element.hasClass)(TR, ROW_CLASSNAMES.rowEven)) {
                    (0, _element.removeClass)(TR, ROW_CLASSNAMES.rowOdd);
                    (0, _element.addClass)(TR, ROW_CLASSNAMES.rowEven);
                }
            } else if (!(0, _element.hasClass)(TR, ROW_CLASSNAMES.rowOdd)) {
                (0, _element.removeClass)(TR, ROW_CLASSNAMES.rowEven);
                (0, _element.addClass)(TR, ROW_CLASSNAMES.rowOdd);
            }
        }
        this.orderView.end();
        _class_private_method_get(this, _restoreFocus, restoreFocus).call(this, focusedElement);
    }
    /**
   * Creates a new RowsRenderer instance.
   *
   * @param {HTMLElement} rootNode - The root node (TBODY element) for managing TR elements.
   */ constructor(rootNode){
        super('TR', rootNode), _class_private_method_init(this, _restoreFocus), _class_private_method_init(this, _recycleRows), _class_private_method_init(this, _rowOf), _class_private_field_init(this, _lastOffset, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _lastSize, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _lastEpoch, {
            writable: true,
            value: void 0
        }), _class_private_field_set(this, _lastOffset, -1), _class_private_field_set(this, _lastSize, 0), _class_private_field_set(this, _lastEpoch, 0);
        this.orderView = new _orderView.OrderView(rootNode, ()=>this.nodesPool.obtain(), this.nodeType);
    }
}
function restoreFocus(focusedElement) {
    if (focusedElement === null) {
        return;
    }
    const rootDocument = this.rootNode.ownerDocument;
    if ((0, _element.getDeepActiveElement)(rootDocument) !== focusedElement) {
        focusedElement.focus({
            preventScroll: true
        });
    }
}
function recycleRows(nextOffset, nextSize) {
    if (!this.table.isRowRecyclingAllowed()) {
        return null;
    }
    const rootNode = this.rootNode;
    const lastSize = _class_private_field_get(this, _lastSize);
    const delta = nextOffset - _class_private_field_get(this, _lastOffset);
    const shift = Math.abs(delta);
    if (_class_private_field_get(this, _lastOffset) < 0 || lastSize === 0 || // An empty band renders nothing; `nextOffset` is then a sentinel, not a real offset, so the
    // delta it produces is meaningless and the rotation would move rows `start()` is about to drop.
    nextSize === 0 || delta === 0 || // No row survives the move, so every TR would be repainted anyway: rotating them is pure cost.
    // The rotation moves elements that exist, so in either direction the shift must stay below the
    // previous size (scrolling up past it would run the move out of elements). Scrolling up, the
    // survivors are the new band's rows past the shift, so the shift must stay below the new size
    // too; scrolling down the new size takes no part, and a band that shrinks on the same draw
    // still keeps the rows past the shift (`start()` trims the rest).
    shift >= lastSize || delta < 0 && shift >= nextSize || // The offsets are renderable indexes, and a renderable index names the same row only within one
    // index-mapper state. A mapping change with no render in between (a hide, a trim, a move, a
    // sort) advances the host's epoch; the delta then compares two different spaces and the rows
    // are rebuilt in place instead. The host repaints every cell after such a change anyway.
    this.table.renderEpoch !== _class_private_field_get(this, _lastEpoch) || rootNode.childElementCount !== lastSize) {
        return null;
    }
    const rootDocument = rootNode.ownerDocument;
    // A focused element in a row that leaves the band is detached with its row for the duration of
    // the move. Chromium blurs a removed element only at its next rendering step, by which time the
    // row is back; an engine that blurs at once would drop the browser focus to the body here, and
    // the grid's focus state with it (a `focusout` with no `focusin` to follow). In that case the
    // element gets the focus back, without scrolling to it. This keeps the focus WHERE it was, on an
    // element the cell pass is about to paint another row into; it does not preserve what the element
    // shows. A TD outlives that paint, so the grid's own cell focus survives; an embedded control
    // does only if its renderer updates it in place, exactly as on a stationary grid. Read through
    // `getDeepActiveElement`: inside a shadow root `document.activeElement` is the host, which the
    // TBODY never contains. The reverse holds for a control inside a web-component cell: `contains`
    // stops at the cell's shadow boundary, so the band holds the element when it holds the element
    // itself or one of its shadow hosts. `activeElement` stays set while the document does not hold
    // the focus (a blurred iframe), and giving it the focus back would pull the focus into the frame,
    // so the restore is only armed while the document has it.
    const focusedElement = rootDocument.hasFocus() ? (0, _element.getDeepActiveElement)(rootDocument) : null;
    const focusedInBand = focusedElement !== null && (rootNode.contains(focusedElement) || (0, _element.getShadowHostChain)(focusedElement).some((host)=>rootNode.contains(host)));
    const fragment = rootDocument.createDocumentFragment();
    if (delta > 0) {
        // Scrolled down: the first `delta` rows left the band – send them to the bottom, in order.
        for(let i = 0; i < delta; i++){
            fragment.appendChild(rootNode.firstElementChild);
        }
        rootNode.appendChild(fragment);
    } else {
        // Scrolled up: the rows past the new band's end left it – send them to the top, in order. When
        // the band also grew at its end, fewer than `-delta` rows leave, and the remaining front slots
        // get fresh TRs so that every row still in the band keeps its own element.
        const leaving = Math.max(0, _class_private_field_get(this, _lastOffset) + lastSize - (nextOffset + nextSize));
        const rotated = Math.min(shift, leaving);
        for(let i = 0; i < rotated; i++){
            fragment.insertBefore(rootNode.lastElementChild, fragment.firstChild);
        }
        for(let i = rotated; i < shift; i++){
            fragment.insertBefore(this.nodesPool.obtain(), fragment.firstChild);
        }
        rootNode.insertBefore(fragment, rootNode.firstChild);
    }
    if (!focusedInBand) {
        return null;
    }
    // A band that shrinks on the same draw drops the TRs past `nextSize` in `start()`, and a
    // leaving row that wrapped to that end goes with them. A dropped element cannot take the focus
    // back, and the grid would lose the browser focus with it. Keep the focused row's TR inside the
    // band instead: swap it with the last surviving slot, whose row then repaints into this element
    // (its stamp names another element), exactly as a stationary grid keeps the focused element and
    // paints another row into it.
    const focusedRow = _class_private_method_get(this, _rowOf, rowOf).call(this, focusedElement);
    const focusedIndex = focusedRow === null ? -1 : Array.prototype.indexOf.call(rootNode.children, focusedRow);
    if (focusedRow !== null && focusedIndex >= nextSize) {
        const survivor = rootNode.children[nextSize - 1];
        const after = focusedRow.nextSibling;
        rootNode.insertBefore(focusedRow, survivor);
        rootNode.insertBefore(survivor, after);
    }
    return focusedElement;
}
function rowOf(element) {
    const rootNode = this.rootNode;
    const lightNode = rootNode.contains(element) ? element : (0, _element.getShadowHostChain)(element).find((host)=>rootNode.contains(host));
    const row = lightNode?.closest('tr') ?? null;
    return row !== null && row.parentNode === rootNode ? row : null;
}
