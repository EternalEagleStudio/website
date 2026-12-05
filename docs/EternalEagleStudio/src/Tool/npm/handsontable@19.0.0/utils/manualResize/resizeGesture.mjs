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
import { addClass, eventTargetEl, hasClass, removeClass, outerHeight, outerWidth, isDetached } from '../../helpers/dom/element.mjs';
import { arrayEach } from '../../helpers/array.mjs';
import { rangeEach } from '../../helpers/number.mjs';
import { getElementScaleFactor, normalizeVisualDelta, shouldRefreshHandleAfterAutoResize, shouldSkipResizeHandlePositioning } from './utils.mjs';
/**
 * Walks up from an element to the header cell that contains it.
 *
 * @param {HTMLElement} element The element to start from.
 * @returns {HTMLElement|null}
 */ function getClosestTHParent(element) {
    if (element.tagName !== 'TABLE') {
        if (element.tagName === 'TH') {
            return element;
        }
        return getClosestTHParent(element.parentNode);
    }
    return null;
}
var /**
   * The Handsontable instance.
   */ _hot = /*#__PURE__*/ new WeakMap(), /**
   * The axis being resized.
   */ _axis = /*#__PURE__*/ new WeakMap(), /**
   * The plugin that owns the gesture and stores the sizes.
   */ _owner = /*#__PURE__*/ new WeakMap(), /**
   * The header the handle is currently positioned against.
   */ _currentTH = /*#__PURE__*/ new WeakMap(), /**
   * The visual index of the header the handle is positioned against.
   */ _currentIndex = /*#__PURE__*/ new WeakMap(), /**
   * The visual indexes a drag resizes: every selected one when the drag starts inside a header
   * selection, otherwise just the dragged one.
   */ _selectedIndexes = /*#__PURE__*/ new WeakMap(), /**
   * The size the pointer currently describes.
   */ _currentSize = /*#__PURE__*/ new WeakMap(), /**
   * The size the release stores: the clamped pointer size during a drag, or the size a resize hook
   * answered with.
   */ _newSize = /*#__PURE__*/ new WeakMap(), /**
   * The pointer coordinate, along the resized axis, when the drag started.
   */ _startPointer = /*#__PURE__*/ new WeakMap(), /**
   * The size the owner stores for the header when the handle was positioned: the rendered size
   * without the owner's overhead. The release stores the drag from here.
   */ _startSize = /*#__PURE__*/ new WeakMap(), /**
   * The size the header rendered at when the handle was positioned. The handle and the guide sit
   * on the rendered edge.
   */ _startRenderedSize = /*#__PURE__*/ new WeakMap(), /**
   * How much wider the header renders than its stored size when the handle was positioned.
   */ _startOverhead = /*#__PURE__*/ new WeakMap(), /**
   * The header's offset, along the resized axis, when the handle was positioned.
   */ _startOffset = /*#__PURE__*/ new WeakMap(), /**
   * The CSS scale applied to the header along the resized axis.
   */ _scaleFactor = /*#__PURE__*/ new WeakMap(), /**
   * Whether the header is anchored to the inline-end edge of the grid (the frozen end columns). Its
   * inline-end edge never moves when the column is resized, the inline-start edge does. So the handle
   * sits on the inline-start edge, and dragging towards the inline start makes the column wider.
   */ _anchoredAtInlineEnd = /*#__PURE__*/ new WeakMap(), /**
   * The draggable resize handle.
   */ _handle = /*#__PURE__*/ new WeakMap(), /**
   * The guide that shows the size being dragged.
   */ _guide = /*#__PURE__*/ new WeakMap(), /**
   * Whether a drag is in progress.
   */ _pressed = /*#__PURE__*/ new WeakMap(), /**
   * The undo step a press opened and holds until the press ends, so the autosize a held second press
   * runs and the size its release stores are one step. A drag writes no size before the release.
   */ _pendingStep = /*#__PURE__*/ new WeakMap(), /**
   * Whether a context menu has just opened over the handle.
   */ _isTriggeredByRMB = /*#__PURE__*/ new WeakMap(), /**
   * The number of presses on the handle inside the current double-click window.
   */ _dblclick = /*#__PURE__*/ new WeakMap(), /**
   * The pending double-click window, or `null` when none is armed.
   */ _autoresizeTimeout = /*#__PURE__*/ new WeakMap(), /**
   * Checks whether the axis is resized vertically.
   *
   * @returns {boolean}
   */ _isVertical = /*#__PURE__*/ new WeakSet(), /**
   * Returns the CSS property of the inline start edge, which flips under RTL.
   *
   * @returns {'left'|'right'}
   */ _inlineStartProp = /*#__PURE__*/ new WeakSet(), /**
   * Returns the CSS property that moves with the pointer.
   *
   * @returns {'top'|'left'|'right'}
   */ _alongProp = /*#__PURE__*/ new WeakSet(), /**
   * Returns the CSS property that stays put while the pointer moves.
   *
   * @returns {'top'|'left'|'right'}
   */ _acrossProp = /*#__PURE__*/ new WeakSet(), /**
   * Returns the CSS property for the extent across the resized axis.
   *
   * @returns {'width'|'height'}
   */ _acrossExtentProp = /*#__PURE__*/ new WeakSet(), /**
   * Measures an element along the resized axis.
   *
   * @param {HTMLElement} element The element to measure.
   * @returns {number}
   */ _measureAlong = /*#__PURE__*/ new WeakSet(), /**
   * Measures an element across the resized axis.
   *
   * @param {HTMLElement} element The element to measure.
   * @returns {number}
   */ _measureAcross = /*#__PURE__*/ new WeakSet(), /**
   * Reads the pointer coordinate along the resized axis.
   *
   * @param {MouseEvent} event The mouse event.
   * @returns {number}
   */ _readPointer = /*#__PURE__*/ new WeakSet(), /**
   * Fires a resize hook with the size the axis reports for it.
   *
   * @param {string} hookName The hook to fire.
   * @param {number} index The visual index being resized.
   * @param {boolean} isDoubleClick Whether the resize comes from a double-click.
   * @returns {*} The value the hook returned.
   */ _runResizeHook = /*#__PURE__*/ new WeakSet(), /**
   * Positions the resize handle against a header.
   *
   * @param {HTMLTableHeaderCellElement} TH The header to position the handle against.
   */ _setupHandlePosition = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether the edge the handle sits on is the edge of a frozen band: `before` when the band ends there
   * (the first rows or columns), `after` when it starts there (the last ones). The handle carries them as
   * `--freeze-before` and `--freeze-after`; the marks only describe the grid, and a stylesheet that draws something
   * on the frozen edge uses them to keep the handle clear of it.
   *
   * @param {number} visualIndex The visual index of the header the handle belongs to.
   * @returns {{ before: boolean, after: boolean }}
   */ _getFrozenEdge = /*#__PURE__*/ new WeakSet(), /**
   * Collects the visual indexes a drag resizes when it starts inside a header selection.
   *
   * @returns {number[]}
   */ _collectSelectedIndexes = /*#__PURE__*/ new WeakSet(), /**
   * Moves the resize handle to the size the pointer describes.
   */ _refreshHandlePosition = /*#__PURE__*/ new WeakSet(), /**
   * Attaches the resize guide next to the handle, spanning the table.
   */ _setupGuidePosition = /*#__PURE__*/ new WeakSet(), /**
   * Moves the resize guide along with the handle.
   */ _refreshGuidePosition = /*#__PURE__*/ new WeakSet(), /**
   * Hides both the resize handle and the resize guide. It does not detach either of them – see
   * `detach()`, and do not move the detach in here: `#onMouseUp` calls this and then positions the
   * handle again, which early-returns on the second "mouseup" of a double-click, so a detach here
   * would leave the handle gone for the 500ms until `afterMouseDownTimeout()` restores it.
   */ _hideHandleAndGuide = /*#__PURE__*/ new WeakSet(), /**
   * Repositions the attached handle from the header it belongs to.
   */ _onHistoryRestored = /*#__PURE__*/ new WeakMap(), /**
   * "mouseover" listener – positions the handle over the hovered header.
   *
   * @param {MouseEvent} event The mouse event.
   */ _onMouseOver = /*#__PURE__*/ new WeakMap(), /**
   * "mousedown" listener – starts a drag on the handle, and counts it towards a double-click.
   *
   * @param {MouseEvent} event The mouse event.
   */ _onMouseDown = /*#__PURE__*/ new WeakMap(), /**
   * "mousemove" listener – tracks the size the pointer describes and moves the handle and guide.
   * Nothing is stored until the release: a step that settles during the drag (an edit made while
   * the button is down) must not record a half-dragged size.
   *
   * @param {MouseEvent} event The mouse event.
   */ _onMouseMove = /*#__PURE__*/ new WeakMap(), /**
   * "mouseup" listener – ends a drag, stores the dragged size and confirms it through the resize
   * hooks. The size is stored before the hooks run, because the row axis reports the height it reads
   * back (see `ResizeAxis#getHookSize`).
   *
   * @fires Hooks#beforeRowResize
   * @fires Hooks#afterRowResize
   * @fires Hooks#beforeColumnResize
   * @fires Hooks#afterColumnResize
   */ _onMouseUp = /*#__PURE__*/ new WeakMap(), /**
   * Opens the undo step of a press and holds it until the press ends.
   */ _openStep = /*#__PURE__*/ new WeakSet(), /**
   * Runs a resize in the undo step of the press, or in a step of its own when no press holds one.
   *
   * @param {Function} callback The resize.
   */ _runInStep = /*#__PURE__*/ new WeakSet(), /**
   * Releases the undo step of a press, which records it.
   */ _closeStep = /*#__PURE__*/ new WeakSet(), /**
   * "contextmenu" listener on the handle – detaches the handle and guide and aborts any drag.
   */ _onContextMenu = /*#__PURE__*/ new WeakMap();
/**
 * The drag gesture shared by the `ManualRowResize` and `ManualColumnResize` plugins: the resize
 * handle shown over a header edge, the guide shown while dragging, the press, double-click and
 * autoresize state, and the resize hooks fired when a drag ends.
 *
 * The gesture is written once, in terms of the axis being resized. `ResizeAxis#orientation` decides
 * which CSS property moves with the pointer and which one stays put, so a row moves the handle's
 * `top` while a column moves its inline edge. The inline edge flips under RTL, and RTL can change
 * through `updateSettings()`, so every CSS property is resolved when it is written rather than once
 * at construction.
 */ export class ResizeGesture {
    /**
   * Binds the pointer listeners through the owning plugin's event manager, so that
   * `BasePlugin#disablePlugin()` removes them.
   *
   * @param {EventManager} eventManager The owning plugin's event manager.
   */ bindEvents(eventManager) {
        const { rootElement, rootWindow } = _class_private_field_get(this, _hot);
        eventManager.addEventListener(rootElement, 'mouseover', _class_private_field_get(this, _onMouseOver));
        eventManager.addEventListener(rootElement, 'mousedown', _class_private_field_get(this, _onMouseDown));
        eventManager.addEventListener(rootWindow, 'mousemove', _class_private_field_get(this, _onMouseMove));
        eventManager.addEventListener(rootWindow, 'mouseup', _class_private_field_get(this, _onMouseUp));
        eventManager.addEventListener(_class_private_field_get(this, _handle), 'contextmenu', _class_private_field_get(this, _onContextMenu));
        _class_private_field_get(this, _hot).addHook('afterUndo', _class_private_field_get(this, _onHistoryRestored));
        _class_private_field_get(this, _hot).addHook('afterRedo', _class_private_field_get(this, _onHistoryRestored));
    }
    /**
   * Returns the rendered size the pointer described last (the owner's overhead included), or `null`
   * before the first drag.
   *
   * @returns {number|null}
   */ getCurrentSize() {
        return _class_private_field_get(this, _currentSize);
    }
    /**
   * Detaches the resize handle and the resize guide from the root element and clears their active
   * state. The owning plugin calls it from `disablePlugin()` and `destroy()`, and the context menu
   * handler calls it too, so a plugin that is turned off leaves nothing of its own in the container.
   *
   * Both elements are detached with `remove()`, which is a no-op on an element that has no
   * parent. The guide is attached only once a "mousedown" over the handle reaches
   * `#onMouseDown`, so a context menu opened over a merely hovered handle reaches a guide that
   * was never attached, and `removeChild` threw there (DEV-2708).
   *
   * The pressed flag is deliberately NOT reset here, and that is a trade rather than a safe
   * default. `updatePlugin()` runs `disablePlugin(); enablePlugin();` on any `updateSettings()`
   * carrying the plugin's own key, which is what a framework wrapper sends on every re-render -
   * clearing the flag there would make the "mouseup" that ends an in-flight drag take the idle
   * branch, so the drag would be dropped with no after-resize hook and the dragged size never
   * confirmed. That path is common, so it wins. The context menu handler resets the flag at its own
   * call site, where aborting the drag is the point.
   *
   * The undo step the press holds is closed here, though. A drag writes no size before its
   * "mouseup", so that "mouseup" records the drag in a step of its own (`#runInStep()`), and a
   * real disable, whose "mouseup" never arrives, leaves no step held.
   *
   * Two consequences to know, neither introduced here. On a real disable – the plugin option set to
   * `false` rather than a re-init – `super.disablePlugin()` clears the events, so the "mouseup" never
   * arrives and the flag stays latched true; after a later re-enable `#onMouseMove` then reads
   * plain pointer movement as a drag, and the next "mouseup" stores a size from a stale start
   * offset. And a drag in
   * flight when the re-init fires loses both elements until its "mouseup" positions the handle
   * again, because `enablePlugin()` does not re-attach them and `#onMouseOver` early-returns while
   * the flag is set – the resize itself still lands, so that one is visual only. An
   * `event.buttons === 0` check in `#onMouseMove` would close the latch, but the frozen Jasmine
   * helpers simulate "mousemove" without `buttons`, so it reds 41 of the 147 specs in the two plugin
   * suites and belongs with a sweep of those instead.
   */ detach() {
        _class_private_method_get(this, _hideHandleAndGuide, hideHandleAndGuide).call(this);
        _class_private_field_get(this, _handle).remove();
        _class_private_field_get(this, _guide).remove();
        _class_private_method_get(this, _closeStep, closeStep).call(this);
    }
    /**
   * Ends a drag without storing a size, the way opening a context menu over it does. The owner calls it
   * when the grid's data is replaced under the drag: the indexes it resizes belong to the data that
   * left, and the release would resize the tracks of the data that replaced it. It also ends the
   * double-click window, or the pending auto-size timer would auto-size the same index on the data that
   * replaced it, with a size and an undo step the user never asked for.
   */ abort() {
        _class_private_field_set(this, _dblclick, 0);
        if (!_class_private_field_get(this, _pressed)) {
            return;
        }
        this.detach();
        _class_private_field_set(this, _pressed, false);
    }
    /**
   * Removes the undo and redo listeners and detaches the handle and the guide.
   */ destroy() {
        _class_private_field_get(this, _hot).removeHook('afterUndo', _class_private_field_get(this, _onHistoryRestored));
        _class_private_field_get(this, _hot).removeHook('afterRedo', _class_private_field_get(this, _onHistoryRestored));
        this.detach();
    }
    /**
   * Ends the double-click window, and applies the auto-size when the window saw a double-click.
   * A held second press hides the guide here rather than on mouseup (DEV-1038). A second press
   * that already moved the pointer is a drag: the press stays so mouseup can still save a size.
   *
   * @fires Hooks#beforeRowResize
   * @fires Hooks#afterRowResize
   * @fires Hooks#beforeColumnResize
   * @fires Hooks#afterColumnResize
   */ afterMouseDownTimeout() {
        // A double-click arms this through `hot._registerTimeout`, which is only cleared by
        // `Core#destroy()` – so an `updateSettings()` turning the plugin off inside the 500ms window
        // leaves it pending on a plugin that is already off. Everything below would then be wrong: it
        // runs the resize hooks, writes through `setManualSize()` into a size map `disablePlugin()` has
        // already unregistered, renders, and ends by appending the handle back into the container the
        // teardown just cleaned. Reset the state the way a completed run does, so `#onMouseDown` can arm
        // a fresh timer after a re-enable – it only does so while `#autoresizeTimeout` is null.
        if (!_class_private_field_get(this, _owner).isActive()) {
            _class_private_field_set(this, _autoresizeTimeout, null);
            _class_private_field_set(this, _dblclick, 0);
            return;
        }
        const shouldRefreshHandlePosition = shouldRefreshHandleAfterAutoResize(_class_private_field_get(this, _currentTH), _class_private_field_get(this, _dblclick));
        const render = ()=>{
            _class_private_field_get(this, _hot).render();
        };
        const resize = (index, forceRender)=>{
            const hookNewSize = _class_private_method_get(this, _runResizeHook, runResizeHook).call(this, _class_private_field_get(this, _axis).beforeResizeHook, index, true);
            if (hookNewSize === false) {
                return;
            }
            if (typeof hookNewSize === 'number') {
                _class_private_field_set(this, _newSize, hookNewSize);
            }
            // A double-click stores the size the auto-size plugin answered the before-resize hook with.
            _class_private_field_get(this, _owner).setManualSize(index, _class_private_field_get(this, _newSize) ?? 0);
            _class_private_method_get(this, _runResizeHook, runResizeHook).call(this, _class_private_field_get(this, _axis).afterResizeHook, index, true);
            if (forceRender) {
                render();
            }
        };
        if (_class_private_field_get(this, _dblclick) >= 2) {
            // DEV-1038: the second mousedown already showed the guide, and autosize runs from this
            // timer rather than from mouseup. A hold after that press therefore used to leave the
            // guide `active` until the button came up. Hide it now. Do not detach – that is the
            // DEV-2719 flicker, and `#hideHandleAndGuide()` only strips `active`.
            //
            // `#newSize` is reset to `#startSize` on every press and updated on mousemove, so they
            // still matching means a still hold: end the press so a later mousemove cannot
            // overwrite the autosize, and so the matching mouseup takes the idle branch instead of
            // firing the drag-end hooks a second time. A press that already moved is a drag – keep
            // `#pressed` so later mousemove/mouseup continue. `#setupHandlePosition` below then
            // resets `#startSize` the way a completed autosize always did.
            _class_private_method_get(this, _hideHandleAndGuide, hideHandleAndGuide).call(this);
            const endsPress = _class_private_field_get(this, _newSize) === _class_private_field_get(this, _startSize);
            if (endsPress) {
                _class_private_field_set(this, _pressed, false);
            }
            _class_private_method_get(this, _runInStep, runInStep).call(this, ()=>{
                if (_class_private_field_get(this, _selectedIndexes).length > 1) {
                    arrayEach(_class_private_field_get(this, _selectedIndexes), (index)=>resize(index));
                    render();
                } else {
                    arrayEach(_class_private_field_get(this, _selectedIndexes), (index)=>resize(index, true));
                }
            });
            if (endsPress) {
                _class_private_method_get(this, _closeStep, closeStep).call(this);
            }
        }
        _class_private_field_set(this, _autoresizeTimeout, null);
        _class_private_field_set(this, _dblclick, 0);
        if (shouldRefreshHandlePosition && _class_private_field_get(this, _currentTH)) {
            _class_private_method_get(this, _setupHandlePosition, setupHandlePosition).call(this, _class_private_field_get(this, _currentTH));
        }
    }
    /**
   * Creates the handle and the guide. Neither is attached until the pointer reaches a header.
   *
   * @param {HotInstance} hot The Handsontable instance.
   * @param {ResizeAxis} axis The axis being resized.
   * @param {ResizeGestureOwner} owner The plugin that owns the gesture.
   */ constructor(hot, axis, owner){
        _class_private_method_init(this, _isVertical);
        _class_private_method_init(this, _inlineStartProp);
        _class_private_method_init(this, _alongProp);
        _class_private_method_init(this, _acrossProp);
        _class_private_method_init(this, _acrossExtentProp);
        _class_private_method_init(this, _measureAlong);
        _class_private_method_init(this, _measureAcross);
        _class_private_method_init(this, _readPointer);
        _class_private_method_init(this, _runResizeHook);
        _class_private_method_init(this, _setupHandlePosition);
        _class_private_method_init(this, _getFrozenEdge);
        _class_private_method_init(this, _collectSelectedIndexes);
        _class_private_method_init(this, _refreshHandlePosition);
        _class_private_method_init(this, _setupGuidePosition);
        _class_private_method_init(this, _refreshGuidePosition);
        _class_private_method_init(this, _hideHandleAndGuide);
        _class_private_method_init(this, _openStep);
        _class_private_method_init(this, _runInStep);
        _class_private_method_init(this, _closeStep);
        _class_private_field_init(this, _hot, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _axis, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _owner, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _currentTH, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _currentIndex, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _selectedIndexes, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _currentSize, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _newSize, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _startPointer, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _startSize, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _startRenderedSize, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _startOverhead, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _startOffset, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _scaleFactor, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _anchoredAtInlineEnd, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _handle, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _guide, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _pressed, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _pendingStep, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _isTriggeredByRMB, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _dblclick, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _autoresizeTimeout, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onHistoryRestored, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onMouseOver, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onMouseDown, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onMouseMove, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onMouseUp, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onContextMenu, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _currentTH, null);
        _class_private_field_set(this, _currentIndex, null);
        _class_private_field_set(this, _selectedIndexes, []);
        _class_private_field_set(this, _currentSize, null);
        _class_private_field_set(this, _newSize, null);
        _class_private_field_set(this, _startPointer, null);
        _class_private_field_set(this, _startSize, null);
        _class_private_field_set(this, _startRenderedSize, null);
        _class_private_field_set(this, _startOverhead, 0);
        _class_private_field_set(this, _startOffset, null);
        _class_private_field_set(this, _scaleFactor, 1);
        _class_private_field_set(this, _anchoredAtInlineEnd, false);
        _class_private_field_set(this, _pressed, false);
        _class_private_field_set(this, _pendingStep, null);
        _class_private_field_set(this, _isTriggeredByRMB, false);
        _class_private_field_set(this, _dblclick, 0);
        _class_private_field_set(this, _autoresizeTimeout, null);
        _class_private_field_set(this, _onHistoryRestored, ()=>{
            // The press holds an empty undo step, so undo stays available. Rebuilding the snapshot
            // here would make the next mousemove apply the original pointer delta to the new size.
            if (_class_private_field_get(this, _pressed) || !_class_private_field_get(this, _handle).isConnected) {
                return;
            }
            // Undo can remove the hovered header. Positioning then returns early and the handle
            // stays over the empty space where that header was.
            if (_class_private_field_get(this, _currentTH) === null || !_class_private_field_get(this, _currentTH).isConnected) {
                this.detach();
                return;
            }
            _class_private_method_get(this, _setupHandlePosition, setupHandlePosition).call(this, _class_private_field_get(this, _currentTH));
        });
        _class_private_field_set(this, _onMouseOver, (event)=>{
            const target = eventTargetEl(event);
            // Workaround for #6926 – if the `event.target` is temporarily detached, we can skip this callback and wait for
            // the next `onmouseover`.
            if (isDetached(target)) {
                return;
            }
            // A "mouseover" action is triggered right after executing "contextmenu" event. It should be ignored.
            if (_class_private_field_get(this, _isTriggeredByRMB) === true) {
                return;
            }
            if (!_class_private_field_get(this, _axis).isHeaderElement(_class_private_field_get(this, _hot), target)) {
                return;
            }
            const th = getClosestTHParent(target);
            if (th && _class_private_field_get(this, _axis).canResizeHeader(th) && !_class_private_field_get(this, _pressed)) {
                _class_private_method_get(this, _setupHandlePosition, setupHandlePosition).call(this, th);
            }
        });
        _class_private_field_set(this, _onMouseDown, (event)=>{
            const target = eventTargetEl(event);
            if (target.parentNode !== _class_private_field_get(this, _hot).rootElement) {
                return;
            }
            if (hasClass(target, _class_private_field_get(this, _axis).handleClassName) && _class_private_field_get(this, _currentTH)) {
                _class_private_method_get(this, _setupHandlePosition, setupHandlePosition).call(this, _class_private_field_get(this, _currentTH));
                _class_private_method_get(this, _setupGuidePosition, setupGuidePosition).call(this);
                _class_private_field_set(this, _pressed, true);
                // A step still held here was left by a drag whose "mouseup" never arrived. Close it, so this
                // press starts a fresh one.
                _class_private_method_get(this, _closeStep, closeStep).call(this);
                _class_private_method_get(this, _openStep, openStep).call(this);
                if (_class_private_field_get(this, _autoresizeTimeout) === null) {
                    _class_private_field_set(this, _autoresizeTimeout, _class_private_field_get(this, _hot)._registerTimeout(()=>this.afterMouseDownTimeout(), 500));
                }
                _class_private_field_set(this, _dblclick, _class_private_field_get(this, _dblclick) + 1);
                _class_private_field_set(this, _startPointer, _class_private_method_get(this, _readPointer, readPointer).call(this, event));
                _class_private_field_set(this, _newSize, _class_private_field_get(this, _startSize));
                // A handle press never reaches `onCellMouseDown`, which is what listens for a header TH.
                _class_private_field_get(this, _hot).listen();
            }
        });
        _class_private_field_set(this, _onMouseMove, (event)=>{
            if (!_class_private_field_get(this, _pressed)) {
                return;
            }
            const pointerChange = _class_private_method_get(this, _readPointer, readPointer).call(this, event) - (_class_private_field_get(this, _startPointer) ?? 0);
            // The inline axis runs the other way under RTL; the block axis never does.
            const visualChange = _class_private_method_get(this, _isVertical, isVertical).call(this) ? pointerChange : pointerChange * _class_private_field_get(this, _hot).getDirectionFactor();
            const change = normalizeVisualDelta(_class_private_field_get(this, _anchoredAtInlineEnd) ? -visualChange : visualChange, _class_private_field_get(this, _scaleFactor));
            // The handle follows the rendered size, and the release stores the size without the overhead.
            _class_private_field_set(this, _currentSize, (_class_private_field_get(this, _startRenderedSize) ?? 0) + change);
            _class_private_field_set(this, _newSize, _class_private_field_get(this, _owner).clampSize(_class_private_field_get(this, _currentSize) - _class_private_field_get(this, _startOverhead)));
            _class_private_method_get(this, _refreshHandlePosition, refreshHandlePosition).call(this);
            _class_private_method_get(this, _refreshGuidePosition, refreshGuidePosition).call(this);
        });
        _class_private_field_set(this, _onMouseUp, ()=>{
            if (!_class_private_field_get(this, _pressed)) {
                return;
            }
            const render = ()=>{
                _class_private_field_get(this, _hot).render();
            };
            const resize = (index, forceRender)=>{
                const hookNewSize = _class_private_method_get(this, _runResizeHook, runResizeHook).call(this, _class_private_field_get(this, _axis).beforeResizeHook, index, false);
                if (hookNewSize === false) {
                    _class_private_field_get(this, _owner).setManualSize(index, _class_private_field_get(this, _startSize) ?? 0);
                    _class_private_field_set(this, _newSize, _class_private_field_get(this, _startSize));
                } else if (typeof hookNewSize === 'number') {
                    _class_private_field_set(this, _newSize, hookNewSize);
                    _class_private_field_get(this, _owner).setManualSize(index, _class_private_field_get(this, _newSize));
                }
                if (forceRender) {
                    render();
                }
                if (hookNewSize !== false) {
                    _class_private_method_get(this, _runResizeHook, runResizeHook).call(this, _class_private_field_get(this, _axis).afterResizeHook, index, false);
                }
            };
            _class_private_method_get(this, _hideHandleAndGuide, hideHandleAndGuide).call(this);
            _class_private_field_set(this, _pressed, false);
            _class_private_method_get(this, _runInStep, runInStep).call(this, ()=>{
                if (_class_private_field_get(this, _newSize) !== _class_private_field_get(this, _startSize)) {
                    const draggedSize = _class_private_field_get(this, _newSize) ?? 0;
                    arrayEach(_class_private_field_get(this, _selectedIndexes), (index)=>{
                        _class_private_field_get(this, _owner).setManualSize(index, draggedSize);
                    });
                    if (_class_private_field_get(this, _selectedIndexes).length > 1) {
                        arrayEach(_class_private_field_get(this, _selectedIndexes), (index)=>resize(index));
                        render();
                    } else {
                        arrayEach(_class_private_field_get(this, _selectedIndexes), (index)=>resize(index, true));
                    }
                }
            });
            _class_private_method_get(this, _closeStep, closeStep).call(this);
            if (_class_private_field_get(this, _currentTH)) {
                _class_private_method_get(this, _setupHandlePosition, setupHandlePosition).call(this, _class_private_field_get(this, _currentTH));
            }
        });
        _class_private_field_set(this, _onContextMenu, ()=>{
            // Also closes the step of the drag, which stored no size yet: an aborted drag keeps the size
            // it started from.
            this.detach();
            _class_private_field_set(this, _pressed, false);
            _class_private_field_set(this, _isTriggeredByRMB, true);
            _class_private_field_get(// There is thrown "mouseover" event right after opening a context menu. This flag inform that handle
            // shouldn't be drawn just after removing it.
            this, _hot)._registerMicrotask(()=>{
                _class_private_field_set(this, _isTriggeredByRMB, false);
            });
        });
        _class_private_field_set(this, _hot, hot);
        _class_private_field_set(this, _axis, axis);
        _class_private_field_set(this, _owner, owner);
        _class_private_field_set(this, _handle, hot.rootDocument.createElement('DIV'));
        _class_private_field_set(this, _guide, hot.rootDocument.createElement('DIV'));
        addClass(_class_private_field_get(this, _handle), axis.handleClassName);
        addClass(_class_private_field_get(this, _guide), axis.guideClassName);
    }
}
function isVertical() {
    return _class_private_field_get(this, _axis).orientation === 'vertical';
}
function inlineStartProp() {
    return _class_private_field_get(this, _hot).isRtl() ? 'right' : 'left';
}
function alongProp() {
    return _class_private_method_get(this, _isVertical, isVertical).call(this) ? 'top' : _class_private_method_get(this, _inlineStartProp, inlineStartProp).call(this);
}
function acrossProp() {
    return _class_private_method_get(this, _isVertical, isVertical).call(this) ? _class_private_method_get(this, _inlineStartProp, inlineStartProp).call(this) : 'top';
}
function acrossExtentProp() {
    return _class_private_method_get(this, _isVertical, isVertical).call(this) ? 'width' : 'height';
}
function measureAlong(element) {
    return _class_private_method_get(this, _isVertical, isVertical).call(this) ? outerHeight(element) : outerWidth(element);
}
function measureAcross(element) {
    return _class_private_method_get(this, _isVertical, isVertical).call(this) ? outerWidth(element) : outerHeight(element);
}
function readPointer(event) {
    return _class_private_method_get(this, _isVertical, isVertical).call(this) ? event.pageY : event.pageX;
}
function runResizeHook(hookName, index, isDoubleClick) {
    return _class_private_field_get(this, _hot).runHooks(hookName, _class_private_field_get(this, _axis).getHookSize(_class_private_field_get(this, _hot), index, _class_private_field_get(this, _newSize)), index, isDoubleClick);
}
function setupHandlePosition(TH) {
    if (shouldSkipResizeHandlePositioning(TH, _class_private_field_get(this, _dblclick))) {
        return;
    }
    _class_private_field_set(this, _currentTH, TH);
    const cellCoords = _class_private_field_get(this, _hot).view._wt.wtTable.getCoords(TH);
    if (!cellCoords) {
        return;
    }
    const renderableIndex = _class_private_field_get(this, _axis).getCoordsIndex(cellCoords);
    // Ignore the headers of the other axis.
    if (renderableIndex === null || renderableIndex < 0) {
        return;
    }
    const headerAcrossSize = _class_private_method_get(this, _measureAcross, measureAcross).call(this, TH);
    const headerPosition = _class_private_field_get(this, _axis).getHeaderPosition(_class_private_field_get(this, _hot), TH, cellCoords);
    _class_private_field_set(this, _currentIndex, _class_private_field_get(this, _axis).getIndexMapper(_class_private_field_get(this, _hot)).getVisualFromRenderableIndex(renderableIndex));
    _class_private_field_set(this, _selectedIndexes, _class_private_method_get(this, _collectSelectedIndexes, collectSelectedIndexes).call(this));
    if (_class_private_field_get(this, _currentIndex) === null) {
        return;
    }
    // Resizing element beyond the current selection (also when there is no selection).
    if (!_class_private_field_get(this, _selectedIndexes).includes(_class_private_field_get(this, _currentIndex))) {
        _class_private_field_set(this, _selectedIndexes, [
            _class_private_field_get(this, _currentIndex)
        ]);
    }
    if (!headerPosition) {
        return;
    }
    const alongOffset = _class_private_method_get(this, _isVertical, isVertical).call(this) ? headerPosition.top : headerPosition.start;
    const acrossOffset = _class_private_method_get(this, _isVertical, isVertical).call(this) ? headerPosition.start : headerPosition.top;
    _class_private_field_set(this, _anchoredAtInlineEnd, _class_private_field_get(this, _axis).isAnchoredAtInlineEnd?.(_class_private_field_get(this, _hot), TH) === true);
    _class_private_field_set(this, _startRenderedSize, _class_private_method_get(this, _measureAlong, measureAlong).call(this, TH));
    // The band's first header renders wider than its column by the freeze-line overlap, which is not its size.
    _class_private_field_set(this, _startOverhead, (_class_private_field_get(this, _owner).getRenderedOverhead?.(_class_private_field_get(this, _currentIndex)) ?? 0) + (_class_private_field_get(this, _axis).getFreezeLineOverlap?.(_class_private_field_get(this, _hot), TH) ?? 0));
    _class_private_field_set(this, _startSize, _class_private_field_get(this, _startRenderedSize) - _class_private_field_get(this, _startOverhead));
    const frozenEdge = _class_private_method_get(this, _getFrozenEdge, getFrozenEdge).call(this, _class_private_field_get(this, _currentIndex));
    // On the edge before the end band the line a user sees is the band's, which covers this header's border.
    const edgeShift = frozenEdge.after && !_class_private_field_get(this, _anchoredAtInlineEnd) ? _class_private_field_get(this, _axis).getEndBandEdgeShift?.(_class_private_field_get(this, _hot)) ?? 0 : 0;
    // The handle sits on the edge that moves: the inline-end one, or the inline-start one for a
    // header anchored to the inline end of the grid.
    _class_private_field_set(this, _startOffset, alongOffset - 6 - edgeShift - (_class_private_field_get(this, _anchoredAtInlineEnd) ? _class_private_field_get(this, _startRenderedSize) : 0));
    _class_private_field_set(this, _scaleFactor, getElementScaleFactor(TH, _class_private_field_get(this, _axis).orientation));
    _class_private_field_get(this, _handle).style[_class_private_method_get(this, _alongProp, alongProp).call(this)] = `${_class_private_field_get(this, _startOffset) + _class_private_field_get(this, _startRenderedSize)}px`;
    _class_private_field_get(this, _handle).style[_class_private_method_get(this, _acrossProp, acrossProp).call(this)] = `${acrossOffset}px`;
    _class_private_field_get(this, _handle).style[_class_private_method_get(this, _acrossExtentProp, acrossExtentProp).call(this)] = `${headerAcrossSize}px`;
    _class_private_field_get(this, _handle).classList.toggle('ht-resize-handle--freeze-before', frozenEdge.before);
    _class_private_field_get(this, _handle).classList.toggle('ht-resize-handle--freeze-after', frozenEdge.after);
    _class_private_field_get(this, _hot).rootElement.appendChild(_class_private_field_get(this, _handle));
}
function getFrozenEdge(visualIndex) {
    const hot = _class_private_field_get(this, _hot);
    const vertical = _class_private_method_get(this, _isVertical, isVertical).call(this);
    // the number of tracks before the edge the handle sits on
    const tracksBefore = _class_private_field_get(this, _anchoredAtInlineEnd) ? visualIndex : visualIndex + 1;
    const total = vertical ? hot.countRows() : hot.countCols();
    // The bands the grid DRAWS: with `limitFixedToViewport` they can be smaller than the configured counts, and a
    // freeze bar sits on the drawn line.
    const before = vertical ? hot.view.countFixedRowsTop() : hot.view.countFixedColumnsStart();
    const after = vertical ? hot.view.countFixedRowsBottom() : hot.view.countFixedColumnsEnd();
    return {
        before: !!before && tracksBefore === before,
        after: !!after && tracksBefore === total - after
    };
}
function collectSelectedIndexes() {
    const { selection } = _class_private_field_get(this, _hot);
    const selectedIndexes = [];
    const isFullySelected = selection.isSelectedByCorner() || _class_private_field_get(this, _axis).isSelectedByHeader(_class_private_field_get(this, _hot));
    if (selection.isSelected() && isFullySelected) {
        const selectionRanges = _class_private_field_get(this, _hot).getSelectedRange() ?? [];
        const seenIndexes = new Set();
        arrayEach(selectionRanges, (selectionRange)=>{
            const fromIndex = _class_private_field_get(this, _axis).getCoordsIndex(selectionRange.getTopStartCorner());
            const toIndex = _class_private_field_get(this, _axis).getCoordsIndex(selectionRange.getBottomEndCorner());
            if (fromIndex === null || toIndex === null) {
                return;
            }
            // Add every selected index for resize action.
            rangeEach(fromIndex, toIndex, (index)=>{
                if (!seenIndexes.has(index)) {
                    seenIndexes.add(index);
                    selectedIndexes.push(index);
                }
            });
        });
    }
    return selectedIndexes;
}
function refreshHandlePosition() {
    const startSize = _class_private_field_get(this, _startRenderedSize) ?? 0;
    const currentSize = _class_private_field_get(this, _currentSize) ?? 0;
    // A header anchored to the inline end grows towards the inline start, so its handle moves that way.
    const handleSize = _class_private_field_get(this, _anchoredAtInlineEnd) ? 2 * startSize - currentSize : currentSize;
    _class_private_field_get(this, _handle).style[_class_private_method_get(this, _alongProp, alongProp).call(this)] = `${(_class_private_field_get(this, _startOffset) ?? 0) + handleSize}px`;
}
function setupGuidePosition() {
    const handleAcrossSize = _class_private_method_get(this, _measureAcross, measureAcross).call(this, _class_private_field_get(this, _handle));
    const handleAcrossEnd = Number.parseInt(_class_private_field_get(this, _handle).style[_class_private_method_get(this, _acrossProp, acrossProp).call(this)], 10) + handleAcrossSize;
    const tableAcrossSize = _class_private_method_get(this, _isVertical, isVertical).call(this) ? _class_private_field_get(this, _hot).view.getTableWidth() : _class_private_field_get(this, _hot).view.getTableHeight();
    addClass(_class_private_field_get(this, _handle), 'active');
    addClass(_class_private_field_get(this, _guide), 'active');
    _class_private_field_get(this, _guide).style[_class_private_method_get(this, _acrossProp, acrossProp).call(this)] = `${handleAcrossEnd}px`;
    _class_private_method_get(this, _refreshGuidePosition, refreshGuidePosition).call(this);
    _class_private_field_get(this, _guide).style[_class_private_method_get(this, _acrossExtentProp, acrossExtentProp).call(this)] = `${tableAcrossSize - handleAcrossSize}px`;
    _class_private_field_get(this, _hot).rootElement.appendChild(_class_private_field_get(this, _guide));
}
function refreshGuidePosition() {
    _class_private_field_get(this, _guide).style[_class_private_method_get(this, _alongProp, alongProp).call(this)] = _class_private_field_get(this, _handle).style[_class_private_method_get(this, _alongProp, alongProp).call(this)];
}
function hideHandleAndGuide() {
    removeClass(_class_private_field_get(this, _handle), 'active');
    removeClass(_class_private_field_get(this, _guide), 'active');
}
function openStep() {
    const scope = _class_private_field_get(this, _hot)._getOperationScope();
    scope.run(_class_private_field_get(this, _axis).operationName, _class_private_field_get(this, _axis).operationSource, ()=>{
        _class_private_field_set(this, _pendingStep, scope.hold());
    });
}
function runInStep(callback) {
    if (_class_private_field_get(this, _pendingStep) !== null) {
        _class_private_field_get(this, _pendingStep).resume(callback);
    } else {
        _class_private_field_get(this, _hot).runOperation(_class_private_field_get(this, _axis).operationName, callback, _class_private_field_get(this, _axis).operationSource);
    }
}
function closeStep() {
    const step = _class_private_field_get(this, _pendingStep);
    _class_private_field_set(this, _pendingStep, null);
    step?.release();
}
