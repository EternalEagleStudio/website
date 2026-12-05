// Only the `#` fields use the package's types; signatures use `gridContract.ts` (see there).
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
import { isMacOS } from '../../helpers/browser.mjs';
import { getFirstChangedTouch, getTouchPointById, hasTouchList, isLeftClick } from '../../helpers/dom/event.mjs';
import { getDeepActiveElement, isHTMLElement } from '../../helpers/dom/element.mjs';
import { keepPageTextSelection } from '../../utils/pageTextSelection.mjs';
/**
 * Header controls that other plugins act on from their own `beforeOnCellMouseDown` listener. Those
 * listeners run after the pick and do not read the claim, so a pick started on one would insert a
 * reference and also run the control (collapse a group, check a column, select a row). A press on
 * one is left to its plugin instead.
 */ const HEADER_CONTROL_SELECTOR = [
    '.collapsibleIndicator',
    '.ht_nestingButton',
    '.htCheckboxHeaderInput',
    '.htRowSelectionCell',
    '.htRowSelectionCheckbox'
].join(', ');
/**
 * Cell controls that another plugin toggles on `mousedown` (see `HEADER_CONTROL_SELECTOR`).
 */ const CELL_CONTROL_SELECTOR = '.htRowSelectionCheckbox';
/**
 * The part of a checkbox cell whose native `click` toggles the box: the input, or a label around it.
 */ const CHECKBOX_TOGGLE_SELECTOR = 'input[type="checkbox"], label';
/**
 * Whether a press may start a pick: a primary-button mouse press or a touch. A right-click opens the
 * context menu and a middle click scrolls, so neither picks. On macOS Ctrl+click is the context menu
 * gesture too, although it reports the primary button.
 *
 * @param {MouseEvent | undefined} event The press event, or `undefined` for a press made by the API.
 * @returns {boolean}
 */ function isPickPress(event) {
    if (event === undefined || hasTouchList(event)) {
        return true;
    }
    return isLeftClick(event) && !(isMacOS() && event.ctrlKey);
}
/**
 * Whether a press appends a reference instead of replacing the one at the caret: Ctrl or Cmd, the
 * modifier the grid adds a selection layer with. A macOS Ctrl+click never gets here, see
 * `isPickPress()`.
 *
 * @param {MouseEvent | undefined} event The press event.
 * @returns {boolean}
 */ function isAppendPress(event) {
    return Boolean(event?.metaKey || event?.ctrlKey);
}
/**
 * Reads the viewport position of a press, from the first changed touch of a touch event.
 *
 * @param {MouseEvent | undefined} event The press event.
 * @returns {{ x: number, y: number } | undefined}
 */ function readPressPoint(event) {
    if (event === undefined) {
        return undefined;
    }
    if (hasTouchList(event)) {
        const touch = getFirstChangedTouch(event);
        return touch ? {
            x: touch.clientX,
            y: touch.clientY
        } : undefined;
    }
    return {
        x: event.clientX,
        y: event.clientY
    };
}
/**
 * Returns the nearest element matching the selector from the event's target up, or `null`.
 *
 * @param {MouseEvent | undefined} event The mouse event.
 * @param {string} selector The CSS selector.
 * @returns {Element | null}
 */ function closestTarget(event, selector) {
    const target = event?.target;
    return typeof target?.closest === 'function' ? target.closest(selector) : null;
}
var _deps = /*#__PURE__*/ new WeakMap(), _core = /*#__PURE__*/ new WeakMap(), _tracker = /*#__PURE__*/ new WeakMap(), _headerTracker = /*#__PURE__*/ new WeakMap(), /**
   * The element focused before a pick began, restored on drop.
   */ _focusBeforePick = /*#__PURE__*/ new WeakMap(), /**
   * The axis of the active header drag, or `null`.
   */ _headerAxis = /*#__PURE__*/ new WeakMap(), /**
   * Disarms the pending trailing click swallow (header or checkbox), when armed.
   */ _clickSwallowCleanup = /*#__PURE__*/ new WeakMap(), /**
   * Removes the document and window listeners of the active drag, when one is active. They are
   * bound for the length of a drag only, so an idle grid adds no document `mousemove` listener.
   */ _removeDragListeners = /*#__PURE__*/ new WeakMap(), /**
   * The identifier of the finger a touch pick follows, or `null` for a mouse pick.
   */ _touchId = /*#__PURE__*/ new WeakMap(), /**
   * Removes the pending one-shot `touchend` listener a touch pick arms, when armed.
   */ _touchEndCancelCleanup = /*#__PURE__*/ new WeakMap(), /**
   * The HyperFormula span of the header a header drag started on (a nested-header group covers
   * several), whether it appends, and the index the header tracker is anchored at now.
   */ _headerDrag = /*#__PURE__*/ new WeakMap(), /**
   * Removes the listeners that end a drag `reset()` cancelled mid-gesture, `null` when none is held.
   * While set, the rest of that gesture stays claimed (see `reset()`).
   */ _releaseCancelledDrag = /*#__PURE__*/ new WeakMap(), /**
   * The anchor of the active cell drag, in HyperFormula coordinates.
   */ _cellDragAnchor = /*#__PURE__*/ new WeakMap(), /**
   * The anchor of the last cell or range pick of the edit, with the editor text and caret right after
   * it. A Shift+press extends that pick while the editor still holds exactly that text and caret.
   */ _lastPick = /*#__PURE__*/ new WeakMap(), /**
   * Keeps claiming the hovers of a cancelled drag until its button is released (a `mouseup`, a
   * buttonless `mousemove` after a release outside the window, or the window losing focus).
   */ _holdCancelledDrag = /*#__PURE__*/ new WeakSet(), /**
   * Paints the drag preview highlight for a cell/range pick.
   *
   * @param {CellRange} range The previewed range.
   * @param {boolean} append Whether the pick appends to the formula.
   */ _previewRange = /*#__PURE__*/ new WeakSet(), /**
   * Paints the drag preview highlight for a header pick.
   *
   * @param {HeaderPick} pick The previewed header pick.
   */ _previewHeader = /*#__PURE__*/ new WeakSet(), /**
   * Routes a grid mousedown: header picks to the header tracker, in-ref-mode cell
   * mousedowns to the range tracker, bar-cell clicks to the inline handoff, and
   * everything else to Handsontable's native handling.
   *
   * @param {MouseEvent | undefined} event The mouse event.
   * @param {GridCoords} coords The visual cell coordinates.
   * @param {SelectionController} eventController Handsontable's selection suppressor.
   */ _handleBeforeMouseDown = /*#__PURE__*/ new WeakSet(), /**
   * Begins a cell drag. A Shift+press, like the grid's Shift+click, extends the pending pick: the drag
   * is anchored where that pick was, so it drops as a range that replaces the pick's reference.
   *
   * @param {MouseEvent | undefined} event The press event.
   * @param {GridCoords} anchor The pressed cell, in HyperFormula coordinates.
   * @param {PickingEditor} editor The live formula editor.
   */ _beginCellDrag = /*#__PURE__*/ new WeakSet(), /**
   * Returns the anchor of the last pick while the editor still holds the text and caret that pick
   * left, or `null` once anything changed them (typing, a caret move, another edit).
   *
   * @param {PickingEditor} editor The live formula editor.
   * @returns {CellAddress | null}
   */ _pendingPickAnchor = /*#__PURE__*/ new WeakSet(), /**
   * Remembers the anchor of a cell or range pick that just dropped, with the editor state it left.
   *
   * @param {CellAddress | null} anchor The anchor of the drag that dropped, `null` for a header pick.
   */ _rememberPick = /*#__PURE__*/ new WeakSet(), /**
   * Begins a header pick drag from a header mousedown.
   *
   * @param {MouseEvent | undefined} event The mouse event.
   * @param {GridCoords} coords The visual coordinates (one axis negative).
   * @param {SelectionController} eventController Handsontable's selection suppressor.
   * @param {HandsontableAdapter | null} adapter The live adapter.
   * @param {PickingEditor | null} editor The live formula editor.
   */ _handleHeaderMouseDown = /*#__PURE__*/ new WeakSet(), /**
   * Extends the header drag over a hovered header. The pick always covers the whole header the drag
   * started on and the whole hovered one (a nested-header group spans several columns), so the
   * tracker, which keeps one anchor index, is re-anchored at the far side of the start header when
   * the drag crosses to its other side.
   *
   * @param {GridCoords} coords The hovered coordinates.
   * @param {number} axisCoordinate The hovered visual index on the drag's axis.
   */ _extendHeaderDrag = /*#__PURE__*/ new WeakSet(), /**
   * Maps a visual header index to the HyperFormula index of its axis.
   *
   * @param {HeaderAxis} axis The header axis.
   * @param {number} visualIndex The visual row or column index.
   * @returns {number}
   */ _toHfAxisIndex = /*#__PURE__*/ new WeakSet(), /**
   * Finishes a pick a tap started. Walkontable runs the press from `touchend` and hands it the
   * `touchstart` event, which has already been dispatched, so the claim's `preventDefault()` cancels
   * nothing. The browser then fires the compatibility `mousedown`, `mouseup`, and `click` for the tap,
   * and that `mousedown` moves the focus from the formula editor onto the cell, so the next typed
   * characters are lost and a phone closes its soft keyboard. Cancelling the `touchend` that is being
   * dispatched now stops the browser from firing them. The click swallows the pick armed have no
   * `click` left to swallow (and the compatibility `mousedown` used to disarm them before its own
   * `click` anyway), so they are disarmed too.
   */ _finishTouchPick = /*#__PURE__*/ new WeakSet(), /**
   * Arms a one-shot document `touchend` listener that cancels the `touchend` being dispatched now:
   * this method runs from a Walkontable `touchend` listener on the grid's holder, so the event still
   * bubbles to the document. A task later the listener is removed unused, so it never cancels the
   * `touchend` of a later tap.
   */ _armTouchEndCancel = /*#__PURE__*/ new WeakSet(), /**
   * Removes the pending one-shot `touchend` listener, if any.
   */ _disarmTouchEndCancel = /*#__PURE__*/ new WeakSet(), /**
   * Arms a one-shot document-capture click swallow for header clicks.
   */ _armHeaderClickSwallow = /*#__PURE__*/ new WeakSet(), /**
   * Arms a one-shot click swallow when a cell pick starts on a checkbox or its label. The claim
   * prevents the `mousedown` default only; the checkbox toggles on the `click` that follows, and the
   * renderer then writes the flipped value through its `change` listener.
   *
   * @param {MouseEvent | undefined} event The press that started the pick.
   */ _armCheckboxClickSwallow = /*#__PURE__*/ new WeakSet(), /**
   * Arms a one-shot click swallow when a cell pick starts on a link. The claim prevents the
   * `mousedown` default only; the browser follows the link on the `click` that follows. A cell that
   * holds a checkbox and a link keeps the checkbox swallow, which the pick arms first.
   *
   * @param {MouseEvent | undefined} event The press that started the pick.
   */ _armAnchorClickSwallow = /*#__PURE__*/ new WeakSet(), /**
   * Arms a one-shot document-capture click swallow, replacing a pending one.
   *
   * @param {Function} shouldSwallow Whether the trailing click on the given element is swallowed.
   */ _armClickSwallow = /*#__PURE__*/ new WeakSet(), /**
   * Disarms the pending click swallow, if any.
   */ _disarmClickSwallow = /*#__PURE__*/ new WeakSet(), /**
   * Drives drag auto-scroll and recovers from drags whose mouseup was missed.
   *
   * @param {MouseEvent} event The mouse event.
   */ _handleDocMouseMove = /*#__PURE__*/ new WeakSet(), /**
   * Re-extends the active cell/range drag after a scroll moved the grid under a
   * stationary pointer, which fires no `mousemove` or edge auto-scroll on its own.
   */ _handleDocScroll = /*#__PURE__*/ new WeakSet(), /**
   * Finishes an active drag when the window loses focus.
   */ _handleWindowBlur = /*#__PURE__*/ new WeakSet(), /**
   * Finishes the active drag, emits the pick, and restores focus.
   */ _handleDocMouseUp = /*#__PURE__*/ new WeakSet(), /**
   * Binds the document and window listeners that follow a drag until it ends.
   *
   * @param {MouseEvent | undefined} event The press that started the drag.
   */ _listenDrag = /*#__PURE__*/ new WeakSet(), /**
   * Removes the listeners the drag bound.
   */ _unlistenDrag = /*#__PURE__*/ new WeakSet(), /**
   * Claims the mouse gesture for the pick: keeps the focus in the formula editor and stops the
   * event, so the core skips its selection handling and the `afterOnCell*` listeners, and
   * DragToScroll stays out (see the class description).
   *
   * @param {MouseEvent | undefined} event The mouse event.
   */ _claim = /*#__PURE__*/ new WeakSet(), /**
   * Returns the focused element, looking through open shadow roots - a raw
   * `document.activeElement` names the shadow host when the grid renders inside one, and
   * restoring the focus to the host would not reach the editor.
   *
   * @returns {HTMLElement | null}
   */ _activeElement = /*#__PURE__*/ new WeakSet(), /**
   * Suppresses Handsontable's own selection handling for the current event.
   *
   * @param {SelectionController} eventController Handsontable's selection suppressor.
   */ _suppress = /*#__PURE__*/ new WeakSet(), /**
   * Extends the active drag (cell or header) as the pointer moves over cells.
   *
   * @param {GridCoords} coords The visual cell coordinates.
   * @param {SelectionController} eventController Handsontable's selection suppressor.
   * @returns {boolean} Whether an active drag claimed the event.
   */ _handleHover = /*#__PURE__*/ new WeakSet();
/**
 * Owns click/drag reference picking on the grid, cells and headers alike.
 *
 * A pick claims the whole mouse gesture: its listeners run first (order index `-1`, see the
 * plugin's `AGENTS.md`), set every flag of the selection controller, and stop the event's
 * immediate propagation. The core then skips its own selection handling and every
 * `afterOnCell*` listener - so NestedHeaders never selects a group span under a header pick -
 * and DragToScroll, which runs later in the same hook, sees the stopped event and stays out of
 * the drag that the pick's own edge auto-scroller drives.
 *
 * Handsontable reports header coordinates as negative (`{row: -1}` on a column
 * header, `{col: -1}` on a row header, both negative on the corner - bailed on),
 * so a negative-axis mousedown routes to the header tracker instead of the cell
 * tracker. An eligible header mousedown also arms a one-shot document-capture
 * click swallow - the DropdownMenu plugin opens its menu from a root-element
 * `click` on the header's button, which a suppressed mousedown alone does not stop.
 */ export class CellPickController {
    /**
   * Whether a header pick drag is in progress (consulted by the `beforeColumnSort` guard).
   *
   * @returns {boolean}
   */ isHeaderPickActive() {
        return _class_private_field_get(this, _headerTracker).isActive();
    }
    /**
   * Cancels any active drag and disarms the click swallow. A drag cancelled while the button is still
   * held (Escape closed the edit mid-drag) stays claimed until the button is released: the grid saw
   * the press as its own, so every later `mouseover` would extend a native range selection from the
   * edited cell.
   */ reset() {
        const wasDragging = _class_private_field_get(this, _tracker).isActive() || _class_private_field_get(this, _headerTracker).isActive();
        _class_private_method_get(this, _unlistenDrag, unlistenDrag).call(this);
        _class_private_field_get(this, _tracker).cancel();
        _class_private_field_get(this, _headerTracker).cancel();
        _class_private_method_get(this, _disarmClickSwallow, disarmClickSwallow).call(this);
        _class_private_method_get(this, _disarmTouchEndCancel, disarmTouchEndCancel).call(this);
        _class_private_field_set(this, _focusBeforePick, null);
        _class_private_field_set(this, _headerDrag, null);
        _class_private_field_set(this, _cellDragAnchor, null);
        _class_private_field_set(this, _lastPick, null);
        if (wasDragging && _class_private_field_get(this, _touchId) === null) {
            _class_private_method_get(this, _holdCancelledDrag, holdCancelledDrag).call(this);
        }
        _class_private_field_set(this, _touchId, null);
    }
    /**
   * @param {CellPickControllerDeps} deps Injected plugin dependencies.
   */ constructor(deps){
        _class_private_method_init(this, _holdCancelledDrag);
        _class_private_method_init(this, _previewRange);
        _class_private_method_init(this, _previewHeader);
        _class_private_method_init(this, _handleBeforeMouseDown);
        _class_private_method_init(this, _beginCellDrag);
        _class_private_method_init(this, _pendingPickAnchor);
        _class_private_method_init(this, _rememberPick);
        _class_private_method_init(this, _handleHeaderMouseDown);
        _class_private_method_init(this, _extendHeaderDrag);
        _class_private_method_init(this, _toHfAxisIndex);
        _class_private_method_init(this, _finishTouchPick);
        _class_private_method_init(this, _armTouchEndCancel);
        _class_private_method_init(this, _disarmTouchEndCancel);
        _class_private_method_init(this, _armHeaderClickSwallow);
        _class_private_method_init(this, _armCheckboxClickSwallow);
        _class_private_method_init(this, _armAnchorClickSwallow);
        _class_private_method_init(this, _armClickSwallow);
        _class_private_method_init(this, _disarmClickSwallow);
        _class_private_method_init(this, _handleDocMouseMove);
        _class_private_method_init(this, _handleDocScroll);
        _class_private_method_init(this, _handleWindowBlur);
        _class_private_method_init(this, _handleDocMouseUp);
        _class_private_method_init(this, _listenDrag);
        _class_private_method_init(this, _unlistenDrag);
        _class_private_method_init(this, _claim);
        _class_private_method_init(this, _activeElement);
        _class_private_method_init(this, _suppress);
        _class_private_method_init(this, _handleHover);
        /**
   * Injected plugin dependencies.
   */ _class_private_field_init(this, _deps, {
            writable: true,
            value: void 0
        });
        /**
   * The injected `hyperformula-ui` module namespace.
   */ _class_private_field_init(this, _core, {
            writable: true,
            value: void 0
        });
        /**
   * Cell/range reference drag tracker.
   */ _class_private_field_init(this, _tracker, {
            writable: true,
            value: void 0
        });
        /**
   * Header reference drag tracker.
   */ _class_private_field_init(this, _headerTracker, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _focusBeforePick, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _headerAxis, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _clickSwallowCleanup, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _removeDragListeners, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _touchId, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _touchEndCancelCleanup, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _headerDrag, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _releaseCancelledDrag, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _cellDragAnchor, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _lastPick, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _focusBeforePick, null);
        _class_private_field_set(this, _headerAxis, null);
        _class_private_field_set(this, _clickSwallowCleanup, null);
        _class_private_field_set(this, _removeDragListeners, null);
        _class_private_field_set(this, _touchId, null);
        _class_private_field_set(this, _touchEndCancelCleanup, null);
        _class_private_field_set(this, _headerDrag, null);
        _class_private_field_set(this, _releaseCancelledDrag, null);
        _class_private_field_set(this, _cellDragAnchor, null);
        _class_private_field_set(this, _lastPick, null);
        /**
   * `beforeOnCellMouseDown` hook listener.
   *
   * @param {MouseEvent | undefined} event The mouse event.
   * @param {GridCoords} coords The visual cell coordinates.
   * @param {HTMLTableCellElement | undefined} cellEl The clicked cell element.
   * @param {SelectionController} eventController Handsontable's selection suppressor.
   */ this.onBeforeMouseDown = (event, coords, cellEl, eventController)=>_class_private_method_get(this, _handleBeforeMouseDown, handleBeforeMouseDown).call(this, event, coords, eventController);
        /**
   * `beforeOnCellMouseOver` and `beforeOnCellMouseOverOutside` hook listener.
   *
   * @param {MouseEvent | undefined} event The mouse event.
   * @param {GridCoords} coords The visual cell coordinates.
   * @param {HTMLTableCellElement | undefined} cellEl The hovered cell element.
   * @param {SelectionController} eventController Handsontable's selection suppressor.
   */ this.onBeforeMouseOver = (event, coords, cellEl, eventController)=>{
            if (_class_private_field_get(this, _releaseCancelledDrag) !== null || _class_private_method_get(this, _handleHover, handleHover).call(this, coords, eventController)) {
                _class_private_method_get(this, _suppress, suppress).call(this, eventController);
                _class_private_method_get(this, _claim, claim).call(this, event);
            }
        };
        /**
   * Document `mousemove` listener driving drag auto-scroll and stuck-drag recovery.
   *
   * @param {MouseEvent} event The mouse event.
   */ this.onDocMouseMove = (event)=>_class_private_method_get(this, _handleDocMouseMove, handleDocMouseMove).call(this, event);
        /**
   * Document capture-phase `scroll` listener re-extending an active reference drag.
   */ this.onDocScroll = ()=>_class_private_method_get(this, _handleDocScroll, handleDocScroll).call(this);
        /**
   * Window `blur` listener finishing a drag interrupted by focus loss.
   */ this.onWindowBlur = ()=>_class_private_method_get(this, _handleWindowBlur, handleWindowBlur).call(this);
        /**
   * Document `mouseup` listener finishing the active drag.
   */ this.onDocMouseUp = ()=>_class_private_method_get(this, _handleDocMouseUp, handleDocMouseUp).call(this);
        /**
   * Document `touchend`/`touchcancel` listener finishing a touch pick. On a touch device the press
   * reaches the grid from `touchend` (Walkontable defers it there), and Walkontable then cancels the
   * compatibility mouse events, so no `mouseup` ever finishes the pick.
   *
   * @param {TouchEvent} event The touch event.
   */ this.onDocTouchEnd = (event)=>{
            if (_class_private_field_get(this, _touchId) === null || getTouchPointById(event, _class_private_field_get(this, _touchId)) === null) {
                // A touch drag ends where it started (`touchend` targets the touched element), inside the grid.
                _class_private_method_get(this, _handleDocMouseUp, handleDocMouseUp).call(this);
            }
        };
        _class_private_field_set(this, _deps, deps);
        _class_private_field_set(this, _core, deps.core);
        _class_private_field_set(this, _tracker, new (_class_private_field_get(this, _core)).RangeDragTracker({
            // The package types the container as an `HTMLElement` but reads only the members of
            // `AutoScrollTarget`, which the window's viewport stand-in also has.
            getScrollElement: ()=>_class_private_field_get(this, _deps).getAdapter()?.getAutoScrollTarget() ?? null,
            getCellAddressAt: (x, y)=>_class_private_field_get(this, _deps).getAdapter()?.getCellAddressAt(x, y) ?? null,
            onPreview: (range, append)=>_class_private_method_get(this, _previewRange, previewRange).call(this, range, append),
            onDragEnd: ()=>_class_private_field_get(this, _deps).getAdapter()?.clearEphemeralHighlight(),
            onDropCell: (pick)=>_class_private_field_get(this, _deps).getAdapter()?.emitCellPick(pick),
            onDropRange: (pick)=>{
                const adapter = _class_private_field_get(this, _deps).getAdapter();
                adapter?.emitRangePick({
                    ...pick,
                    ref: adapter.expandRangeOverMerges(pick.ref)
                });
            }
        }));
        _class_private_field_set(this, _headerTracker, new (_class_private_field_get(this, _core)).HeaderDragTracker({
            sheet: '',
            onPreview: (pick)=>_class_private_method_get(this, _previewHeader, previewHeader).call(this, pick),
            onDrop: (pick)=>_class_private_field_get(this, _deps).getAdapter()?.emitHeaderPick(pick),
            onDragEnd: ()=>{
                _class_private_field_set(this, _headerAxis, null);
                _class_private_field_get(this, _deps).getAdapter()?.clearEphemeralHighlight();
            }
        }));
    }
}
function holdCancelledDrag() {
    var _this, _this1, _ref;
    (_this = _class_private_field_get(_ref = _this1 = this, _releaseCancelledDrag)) === null || _this === void 0 ? void 0 : _this.call(_this1);
    const rootDocument = _class_private_field_get(this, _deps).getRootDocument();
    const rootWindow = rootDocument.defaultView;
    const release = ()=>{
        rootDocument.removeEventListener('mouseup', release);
        rootDocument.removeEventListener('mousemove', onMove);
        rootWindow?.removeEventListener('blur', release);
        _class_private_field_set(this, _releaseCancelledDrag, null);
    };
    const onMove = (event)=>{
        if (event.buttons === 0) {
            release();
        }
    };
    rootDocument.addEventListener('mouseup', release);
    rootDocument.addEventListener('mousemove', onMove);
    rootWindow?.addEventListener('blur', release);
    _class_private_field_set(this, _releaseCancelledDrag, release);
}
function previewRange(range, append) {
    const adapter = _class_private_field_get(this, _deps).getAdapter();
    const editor = _class_private_field_get(this, _deps).getActiveEditor();
    if (!adapter || !editor) {
        return;
    }
    // A one-cell preview drops as a cell pick, which a merge does not grow; a range drops grown over
    // every merge it touches (see `onDropRange`), so its preview grows the same way.
    const isSingleCell = range.start.row === range.end.row && range.start.col === range.end.col;
    const shown = isSingleCell ? range : adapter.expandRangeOverMerges(range);
    adapter.highlightRange(shown, editor.getRefPreviewColor(shown, append));
}
function previewHeader(pick) {
    const adapter = _class_private_field_get(this, _deps).getAdapter();
    const editor = _class_private_field_get(this, _deps).getActiveEditor();
    if (!adapter || !editor) {
        return;
    }
    const expanded = _class_private_field_get(this, _core).expandHeaderSpan(pick, adapter.getGridSize());
    adapter.highlightRange(expanded, editor.getRefPreviewColor(expanded, pick.append, pick.axis));
}
function handleBeforeMouseDown(event, coords, eventController) {
    const adapter = _class_private_field_get(this, _deps).getAdapter();
    const editor = _class_private_field_get(this, _deps).getActiveEditor();
    if (coords.row < 0 && coords.col < 0) {
        return;
    }
    if (!isPickPress(event)) {
        return;
    }
    if (coords.row < 0 || coords.col < 0) {
        _class_private_method_get(this, _handleHeaderMouseDown, handleHeaderMouseDown).call(this, event, coords, eventController, adapter, editor);
        return;
    }
    if (!editor || !adapter) {
        return;
    }
    if (!editor.isFormula()) {
        return;
    }
    const barSelected = _class_private_field_get(this, _deps).getBarSelected();
    if (barSelected && coords.row === barSelected.row && coords.col === barSelected.col) {
        _class_private_method_get(this, _suppress, suppress).call(this, eventController);
        // Claimed, not only suppressed: the `afterOnCell*` listeners would otherwise treat the press as
        // a plain click (RowSelection's click selection), and DragToScroll would follow its drag.
        _class_private_method_get(this, _claim, claim).call(this, event);
        _class_private_field_get(this, _deps).emitSwitchToInline();
        return;
    }
    if (!editor.isRefSelectionActive()) {
        editor.closeUnbalancedParens();
        return;
    }
    if (closestTarget(event, CELL_CONTROL_SELECTOR)) {
        return;
    }
    const anchor = _class_private_field_get(this, _deps).toHfCoords(coords);
    if (anchor.row < 0 || anchor.col < 0) {
        return;
    }
    _class_private_method_get(this, _suppress, suppress).call(this, eventController);
    _class_private_method_get(this, _claim, claim).call(this, event);
    _class_private_method_get(this, _armCheckboxClickSwallow, armCheckboxClickSwallow).call(this, event);
    _class_private_method_get(this, _armAnchorClickSwallow, armAnchorClickSwallow).call(this, event);
    _class_private_field_set(this, _focusBeforePick, _class_private_method_get(this, _activeElement, activeElement).call(this));
    _class_private_method_get(this, _listenDrag, listenDrag).call(this, event);
    _class_private_method_get(this, _beginCellDrag, beginCellDrag).call(this, event, anchor, editor);
    // A touch press arrives from `touchend`, with the finger already lifted: the tap is the whole pick.
    if (event !== undefined && hasTouchList(event)) {
        _class_private_method_get(this, _finishTouchPick, finishTouchPick).call(this);
    }
}
function beginCellDrag(event, anchor, editor) {
    const append = isAppendPress(event);
    const pressed = {
        sheet: '',
        col: anchor.col,
        row: anchor.row
    };
    const extendFrom = !append && event?.shiftKey === true ? _class_private_method_get(this, _pendingPickAnchor, pendingPickAnchor).call(this, editor) : null;
    _class_private_field_set(this, _cellDragAnchor, extendFrom ?? pressed);
    _class_private_field_get(this, _tracker).begin(_class_private_field_get(this, _cellDragAnchor), append, readPressPoint(event));
    if (extendFrom) {
        _class_private_field_get(this, _tracker).extendTo(pressed);
    }
}
function pendingPickAnchor(editor) {
    const last = _class_private_field_get(this, _lastPick);
    return last && editor.getValue() === last.text && editor.getCaretOffset() === last.caret ? last.anchor : null;
}
function rememberPick(anchor) {
    const editor = _class_private_field_get(this, _deps).getActiveEditor();
    _class_private_field_set(this, _lastPick, anchor && editor ? {
        anchor,
        text: editor.getValue(),
        caret: editor.getCaretOffset()
    } : null);
}
function handleHeaderMouseDown(event, coords, eventController, adapter, editor) {
    if (closestTarget(event, HEADER_CONTROL_SELECTOR)) {
        return;
    }
    if (!adapter || !editor) {
        return;
    }
    if (!editor.isFormula()) {
        return;
    }
    if (!editor.isRefSelectionActive()) {
        return;
    }
    const axis = coords.col < 0 ? 'row' : 'column';
    // A nested-header group covers several columns, and a pick of it inserts all of them, the way a
    // click on it selects them all.
    const span = axis === 'column' ? _class_private_field_get(this, _deps).getColumnHeaderSpan(coords) : {
        start: coords.row,
        end: coords.row
    };
    const hfStart = _class_private_method_get(this, _toHfAxisIndex, toHfAxisIndex).call(this, axis, span.start);
    const hfEnd = _class_private_method_get(this, _toHfAxisIndex, toHfAxisIndex).call(this, axis, span.end);
    if (hfStart < 0 || hfEnd < 0) {
        return;
    }
    _class_private_method_get(this, _suppress, suppress).call(this, eventController);
    _class_private_method_get(this, _claim, claim).call(this, event);
    _class_private_field_set(this, _focusBeforePick, _class_private_method_get(this, _activeElement, activeElement).call(this));
    _class_private_field_set(this, _headerAxis, axis);
    _class_private_method_get(this, _listenDrag, listenDrag).call(this, event);
    _class_private_field_set(this, _headerDrag, {
        start: Math.min(hfStart, hfEnd),
        end: Math.max(hfStart, hfEnd),
        append: isAppendPress(event),
        trackerAnchor: Math.min(hfStart, hfEnd)
    });
    _class_private_field_get(this, _headerTracker).begin(axis, _class_private_field_get(this, _headerDrag).start, _class_private_field_get(this, _headerDrag).append);
    if (hfEnd !== hfStart) {
        _class_private_field_get(this, _headerTracker).extendTo(axis, _class_private_field_get(this, _headerDrag).end);
    }
    _class_private_method_get(this, _armHeaderClickSwallow, armHeaderClickSwallow).call(this);
    if (event !== undefined && hasTouchList(event)) {
        _class_private_method_get(this, _finishTouchPick, finishTouchPick).call(this);
    }
}
function extendHeaderDrag(coords, axisCoordinate) {
    const axis = _class_private_field_get(this, _headerAxis);
    const drag = _class_private_field_get(this, _headerDrag);
    if (axis === null || drag === null) {
        return;
    }
    const span = axis === 'column' && coords.row < 0 ? _class_private_field_get(this, _deps).getColumnHeaderSpan(coords) : {
        start: axisCoordinate,
        end: axisCoordinate
    };
    const hfStart = _class_private_method_get(this, _toHfAxisIndex, toHfAxisIndex).call(this, axis, span.start);
    const hfEnd = _class_private_method_get(this, _toHfAxisIndex, toHfAxisIndex).call(this, axis, span.end);
    if (hfStart < 0 || hfEnd < 0) {
        return;
    }
    const towardStart = Math.min(hfStart, hfEnd) < drag.start;
    const anchor = towardStart ? drag.end : drag.start;
    const far = towardStart ? Math.min(hfStart, hfEnd) : Math.max(hfStart, hfEnd, drag.end);
    if (anchor !== drag.trackerAnchor) {
        drag.trackerAnchor = anchor;
        _class_private_field_get(this, _headerTracker).begin(axis, anchor, drag.append);
    }
    _class_private_field_get(this, _headerTracker).extendTo(axis, far);
}
function toHfAxisIndex(axis, visualIndex) {
    return axis === 'row' ? _class_private_field_get(this, _deps).toHfCoords({
        row: visualIndex,
        col: 0
    }).row : _class_private_field_get(this, _deps).toHfCoords({
        row: 0,
        col: visualIndex
    }).col;
}
function finishTouchPick() {
    _class_private_method_get(this, _disarmClickSwallow, disarmClickSwallow).call(this);
    _class_private_method_get(this, _armTouchEndCancel, armTouchEndCancel).call(this);
    _class_private_method_get(this, _handleDocMouseUp, handleDocMouseUp).call(this);
}
function armTouchEndCancel() {
    _class_private_method_get(this, _disarmTouchEndCancel, disarmTouchEndCancel).call(this);
    const rootDocument = _class_private_field_get(this, _deps).getRootDocument();
    const cancelTouchEnd = (event)=>{
        _class_private_method_get(this, _disarmTouchEndCancel, disarmTouchEndCancel).call(this);
        if (event.cancelable) {
            event.preventDefault();
        }
    };
    rootDocument.addEventListener('touchend', cancelTouchEnd);
    _class_private_field_set(this, _touchEndCancelCleanup, ()=>rootDocument.removeEventListener('touchend', cancelTouchEnd));
    _class_private_field_get(this, _deps).deferTask(()=>_class_private_method_get(this, _disarmTouchEndCancel, disarmTouchEndCancel).call(this));
}
function disarmTouchEndCancel() {
    var _this, _this1, _ref;
    (_this = _class_private_field_get(_ref = _this1 = this, _touchEndCancelCleanup)) === null || _this === void 0 ? void 0 : _this.call(_this1);
    _class_private_field_set(this, _touchEndCancelCleanup, null);
}
function armHeaderClickSwallow() {
    _class_private_method_get(this, _armClickSwallow, armClickSwallow).call(this, (clickTarget)=>Boolean(clickTarget.closest('th')));
}
function armCheckboxClickSwallow(event) {
    const toggle = closestTarget(event, CHECKBOX_TOGGLE_SELECTOR);
    // A label toggles a box only when it holds one (the renderer's `label` option).
    if (toggle && (toggle.tagName !== 'LABEL' || toggle.querySelector('input[type="checkbox"]'))) {
        _class_private_method_get(this, _armClickSwallow, armClickSwallow).call(this, (clickTarget)=>toggle.contains(clickTarget));
    }
}
function armAnchorClickSwallow(event) {
    const anchor = closestTarget(event, 'a[href]');
    if (anchor && !closestTarget(event, CHECKBOX_TOGGLE_SELECTOR)) {
        _class_private_method_get(this, _armClickSwallow, armClickSwallow).call(this, (clickTarget)=>anchor.contains(clickTarget));
    }
}
function armClickSwallow(shouldSwallow) {
    _class_private_method_get(this, _disarmClickSwallow, disarmClickSwallow).call(this);
    const swallowDocument = _class_private_field_get(this, _deps).getScrollHolder()?.ownerDocument ?? _class_private_field_get(this, _deps).getRootDocument();
    _class_private_field_set(this, _clickSwallowCleanup, _class_private_field_get(this, _core).armTrailingClickSwallow(swallowDocument, shouldSwallow));
}
function disarmClickSwallow() {
    var _this, _this1, _ref;
    (_this = _class_private_field_get(_ref = _this1 = this, _clickSwallowCleanup)) === null || _this === void 0 ? void 0 : _this.call(_this1);
    _class_private_field_set(this, _clickSwallowCleanup, null);
}
function handleDocMouseMove(event) {
    if (!_class_private_field_get(this, _tracker).isActive() && !_class_private_field_get(this, _headerTracker).isActive()) {
        return;
    }
    // Released outside the window: no `mouseup` reached the document.
    if (event.buttons === 0) {
        _class_private_method_get(this, _handleDocMouseUp, handleDocMouseUp).call(this);
        return;
    }
    if (_class_private_field_get(this, _tracker).isActive()) {
        _class_private_field_get(this, _tracker).updateAutoScroll(event.clientX, event.clientY);
    }
}
function handleDocScroll() {
    if (_class_private_field_get(this, _tracker).isActive()) {
        _class_private_field_get(this, _tracker).reextendFromLastPointer();
    }
}
function handleWindowBlur() {
    if (_class_private_field_get(this, _tracker).isActive() || _class_private_field_get(this, _headerTracker).isActive()) {
        _class_private_method_get(this, _handleDocMouseUp, handleDocMouseUp).call(this);
    }
}
function handleDocMouseUp() {
    const wasActive = _class_private_field_get(this, _tracker).isActive() || _class_private_field_get(this, _headerTracker).isActive();
    const cellAnchor = _class_private_field_get(this, _tracker).isActive() ? _class_private_field_get(this, _cellDragAnchor) : null;
    _class_private_method_get(this, _unlistenDrag, unlistenDrag).call(this);
    _class_private_field_get(this, _tracker).finish();
    _class_private_field_get(this, _headerTracker).finish();
    // The drop inserted the reference synchronously, so the editor now holds the text it left.
    if (wasActive) {
        _class_private_method_get(this, _rememberPick, rememberPick).call(this, cellAnchor);
    }
    _class_private_field_set(this, _cellDragAnchor, null);
    // A bar-hosted edit keeps the focus in the bar after a pick, wherever it was released (the bar
    // itself sits outside the grid), so the grid is left unlistened there: its shortcuts would
    // otherwise run on the keys typed in the bar.
    if (wasActive && !_class_private_field_get(this, _deps).isBarHostedEdit()) {
        _class_private_field_get(this, _deps).relisten();
    } else if (wasActive) {
        _class_private_field_get(this, _deps).unlisten();
    }
    if (_class_private_field_get(this, _focusBeforePick)) {
        // The drag may have auto-scrolled the grid; focusing the editor must not scroll it back.
        _class_private_field_get(this, _focusBeforePick).focus({
            preventScroll: true
        });
    } else if (wasActive) {
        _class_private_field_get(this, _deps).getHostActiveEditor()?.focus?.();
    }
    _class_private_field_set(this, _focusBeforePick, null);
    _class_private_field_set(this, _touchId, null);
    _class_private_field_set(this, _headerDrag, null);
}
function listenDrag(event) {
    _class_private_method_get(this, _unlistenDrag, unlistenDrag).call(this);
    const rootDocument = _class_private_field_get(this, _deps).getRootDocument();
    const rootWindow = rootDocument.defaultView;
    _class_private_field_set(this, _touchId, event !== undefined && hasTouchList(event) ? getFirstChangedTouch(event)?.identifier ?? null : null);
    rootDocument.addEventListener('mouseup', this.onDocMouseUp);
    rootDocument.addEventListener('mousemove', this.onDocMouseMove);
    rootDocument.addEventListener('touchend', this.onDocTouchEnd);
    rootDocument.addEventListener('touchcancel', this.onDocTouchEnd);
    rootDocument.addEventListener('scroll', this.onDocScroll, {
        capture: true
    });
    rootWindow?.addEventListener('blur', this.onWindowBlur);
    _class_private_field_set(this, _removeDragListeners, ()=>{
        rootDocument.removeEventListener('mouseup', this.onDocMouseUp);
        rootDocument.removeEventListener('mousemove', this.onDocMouseMove);
        rootDocument.removeEventListener('touchend', this.onDocTouchEnd);
        rootDocument.removeEventListener('touchcancel', this.onDocTouchEnd);
        rootDocument.removeEventListener('scroll', this.onDocScroll, {
            capture: true
        });
        rootWindow?.removeEventListener('blur', this.onWindowBlur);
    });
}
function unlistenDrag() {
    var _this, _this1, _ref;
    (_this = _class_private_field_get(_ref = _this1 = this, _removeDragListeners)) === null || _this === void 0 ? void 0 : _this.call(_this1);
    _class_private_field_set(this, _removeDragListeners, null);
}
function claim(event) {
    if (!event) {
        return;
    }
    event.preventDefault();
    // Only the grid's own flag, which `TableView` and DragToScroll read. The shared
    // `stopImmediatePropagation()` helper also sets `cancelBubble`, so the press would never reach
    // `document`, and a context menu or dropdown menu open at that moment would stay open over the pick.
    event.isImmediatePropagationEnabled = false;
    // WebKit ties the formula editor's caret to the page's text selection, which `TableView` would
    // clear on this press.
    keepPageTextSelection(event);
}
function activeElement() {
    const element = getDeepActiveElement(_class_private_field_get(this, _deps).getRootDocument());
    // `isHTMLElement()`, not `instanceof HTMLElement`: a grid in an iframe has elements of its own realm.
    return isHTMLElement(element) ? element : null;
}
function suppress(eventController) {
    eventController.row = true;
    eventController.column = true;
    eventController.cell = true;
}
function handleHover(coords, eventController) {
    if (_class_private_field_get(this, _headerTracker).isActive() && _class_private_field_get(this, _headerAxis)) {
        const axisCoordinate = _class_private_field_get(this, _headerAxis) === 'column' ? coords.col : coords.row;
        if (axisCoordinate >= 0) {
            _class_private_method_get(this, _extendHeaderDrag, extendHeaderDrag).call(this, coords, axisCoordinate);
        }
        _class_private_method_get(this, _suppress, suppress).call(this, eventController);
        return true;
    }
    const adapter = _class_private_field_get(this, _deps).getAdapter();
    const editor = _class_private_field_get(this, _deps).getActiveEditor();
    if (!editor || !adapter) {
        return false;
    }
    if (!editor.isFormula()) {
        return false;
    }
    if (!_class_private_field_get(this, _tracker).isActive() && !editor.isRefSelectionActive()) {
        return false;
    }
    _class_private_method_get(this, _suppress, suppress).call(this, eventController);
    if (!_class_private_field_get(this, _tracker).isActive()) {
        return false;
    }
    // A header hover has a negative index on one axis only: that axis clamps to the first visible
    // track, not to the first one, which a scrolled grid has left behind.
    const clamped = {
        row: coords.row < 0 ? Math.max(_class_private_field_get(this, _deps).firstVisibleRow(), 0) : coords.row,
        col: coords.col < 0 ? Math.max(_class_private_field_get(this, _deps).firstVisibleCol(), 0) : coords.col
    };
    const mapped = _class_private_field_get(this, _deps).toHfCoords(clamped);
    if (mapped.row >= 0 && mapped.col >= 0) {
        _class_private_field_get(this, _tracker).extendTo({
            sheet: '',
            col: mapped.col,
            row: mapped.row
        });
    }
    return true;
}
