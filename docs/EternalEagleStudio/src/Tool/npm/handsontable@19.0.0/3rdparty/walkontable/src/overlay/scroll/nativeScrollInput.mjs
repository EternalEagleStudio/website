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
import { isKey } from '../../../../../helpers/unicode.mjs';
import { eventTargetEl, isHTMLElement } from '../../../../../helpers/dom/element.mjs';
import { requestAnimationFrame } from '../../../../../helpers/feature.mjs';
import { isMacOS } from '../../../../../helpers/browser.mjs';
import { matchesCloneScrollTarget, measureCloneScrollDrift } from './cloneScrollDrift.mjs';
/**
 * Type predicate that checks whether a WheelEvent carries the legacy
 * non-standard `wheelDeltaX`/`wheelDeltaY` properties emitted by older browsers.
 *
 * @param {WheelEvent} event The wheel event to test.
 * @returns {boolean}
 */ function isWheelEventWithLegacyDelta(event) {
    return 'wheelDeltaY' in event || 'wheelDeltaX' in event;
}
/**
 * Reads the scroll distance a wheel event asks for, in pixels on both axes.
 *
 * A free function so the scroll and the decision whether the grid may swallow the event read the
 * same numbers - including the legacy and line-mode conversions, which `event.deltaX`/`deltaY`
 * alone do not give. With `shiftToHorizontal` on, a vertical delta with Shift held and no horizontal
 * delta is returned on the horizontal axis, the way the browser would scroll it.
 *
 * @param {WheelEvent} event The wheel event.
 * @param {number} browserLineHeight The line height used to convert a line-mode delta.
 * @param {boolean} [shiftToHorizontal] Whether to turn a Shift + vertical delta into a horizontal one.
 * @returns {{ deltaX: number, deltaY: number }}
 */ export function resolveWheelDeltas(event, browserLineHeight, shiftToHorizontal = true) {
    let deltaY;
    let deltaX;
    if (isWheelEventWithLegacyDelta(event)) {
        deltaY = isNaN(event.deltaY) ? -1 * (event.wheelDeltaY ?? 0) : event.deltaY;
        deltaX = isNaN(event.deltaX) ? -1 * (event.wheelDeltaX ?? 0) : event.deltaX;
    } else {
        deltaY = event.deltaY;
        deltaX = event.deltaX;
    }
    if (event.deltaMode === 1) {
        deltaX += deltaX * browserLineHeight;
        deltaY += deltaY * browserLineHeight;
    }
    // Some browsers turn a Shift + wheel gesture into a horizontal scroll only as the default action
    // of the event, and leave `deltaX` at 0 on the event itself. The grid consumes the event after it
    // scrolls, so that default action never runs. A browser that already moved the delta to `deltaX`
    // is left alone.
    if (shiftToHorizontal && event.shiftKey && deltaX === 0 && deltaY !== 0) {
        return {
            deltaX: deltaY,
            deltaY: 0
        };
    }
    return {
        deltaX,
        deltaY
    };
}
/**
 * Assembles the NativeScrollInput's dependencies. The overlays are resolved off the owning
 * coordinator (its own fields set by `initOverlays`), and the sticky-scroll strategy + resize monitor
 * are passed as the already-built instances so their listener hooks can be re-registered from here.
 * ScrollSync's `syncScrollPositions` and the coordinator's scrollable element are reached via
 * callbacks, so this module type-imports Overlays/StickyScrollStrategy/ResizeMonitor only.
 *
 * @param {EngineContext} ctx The engine composition context.
 * @param {Overlays} overlays The owning Overlays coordinator.
 * @param {StickyScrollStrategy} stickyScroll The overlays' sticky-scroll strategy.
 * @param {ResizeMonitor} resizeMonitor The overlays' container-resize monitor.
 * @returns {object} The NativeScrollInput dependency set.
 */ export function createNativeScrollInputDeps(ctx, overlays, stickyScroll, resizeMonitor) {
    return {
        wtSettings: ctx.wtSettings,
        rootDocument: ctx.rootDocument,
        rootWindow: ctx.rootWindow,
        geometryReader: ctx.geometryReader,
        wtTable: ctx.getWtTable(),
        eventManager: overlays.eventManager,
        notifyScrolledForScrollbarVisibility: ()=>overlays.notifyScrolledForScrollbarVisibility(),
        getTopOverlay: ()=>overlays.topOverlay,
        getInlineStartOverlay: ()=>overlays.inlineStartOverlay,
        getCloneableOverlays: ()=>[
                overlays.topOverlay,
                overlays.bottomOverlay,
                overlays.inlineStartOverlay,
                overlays.inlineEndOverlay,
                overlays.topInlineStartCornerOverlay,
                overlays.bottomInlineStartCornerOverlay,
                overlays.topInlineEndCornerOverlay,
                overlays.bottomInlineEndCornerOverlay
            ],
        // The clones `ScrollSync` mirrors the master's offset onto, and so the ones whose holders are
        // scroll containers (the clone-holder rule in `src/styles/base/_base.scss`).
        getScrollMirroredOverlays: ()=>[
                overlays.topOverlay,
                overlays.bottomOverlay,
                overlays.inlineStartOverlay,
                overlays.inlineEndOverlay
            ],
        getScrollableElement: ()=>overlays.scrollableElement,
        syncScrollPositions: ()=>overlays.syncScrollPositions(),
        getCloneScrollTarget: (holder)=>overlays.getCloneScrollTarget(holder),
        recordClampedCloneScrollTarget: (holder, offset)=>overlays.recordClampedCloneScrollTarget(holder, offset),
        scrollVertically: (delta)=>overlays.scrollVertically(delta),
        scrollHorizontally: (delta)=>overlays.scrollHorizontally(delta),
        registerStickyScrollListeners: ()=>stickyScroll.registerListeners(),
        resetStickyScroll: ()=>stickyScroll.resetForScrollableElementChange(),
        resetResizeCount: ()=>resizeMonitor.resetResizeCount(),
        observeResize: ()=>resizeMonitor.observe()
    };
}
var _deps = /*#__PURE__*/ new WeakMap(), /**
   * Whether an arrow key is currently pressed.
   *
   * @type {boolean}
   */ _keyPressed = /*#__PURE__*/ new WeakMap(), /**
   * The removers of the listeners bound to the scrollable elements, called on the next rebind.
   *
   * @type {Array<Function>}
   */ _scrollableElementListenerRemovers = /*#__PURE__*/ new WeakMap(), /**
   * The browser's line height, used to convert line-based wheel deltas into pixels.
   *
   * @type {number}
   */ _browserLineHeight = /*#__PURE__*/ new WeakMap(), /**
   * Registers the listeners bound to the document and the window. They do not depend on the
   * scrollable elements, so they are registered once.
   */ _registerPageListeners = /*#__PURE__*/ new WeakSet(), /**
   * Adds a listener that the next `registerScrollableElementListeners()` call removes.
   *
   * @param {Element|Window} element The event target.
   * @param {string} eventName The event name.
   * @param {Function} callback The listener.
   * @param {AddEventListenerOptions} options The listener options.
   */ _addScrollableElementListener = /*#__PURE__*/ new WeakSet(), /**
   * Scroll listener.
   *
   * @param {Event} event The mouse event object.
   */ _onTableScroll = /*#__PURE__*/ new WeakSet(), /**
   * Whether an event fired away from the element that owns an axis: the owner is an element (not
   * the window), the event's target is not the window, and the target does not hold the owner.
   * The key-press branches of the scroll and wheel listeners skip their work in that case.
   *
   * `isHTMLElement`, never `instanceof`: an owner from another realm (an iframe driven from the
   * parent page) failed the realm-bound test, which made every key-press holder scroll look
   * foreign, so `syncScrollPositions` was skipped for the whole key press and the clones kept the
   * band they had before it.
   *
   * @param {Event} event The scroll or wheel event.
   * @param {HTMLElement | Window} owner The element (or window) that scrolls one axis.
   * @returns {boolean}
   */ _isOutsideAxisOwner = /*#__PURE__*/ new WeakSet(), /**
   * Wheel listener for cloned overlays.
   *
   * @param {Event} event The mouse event object.
   * @param {boolean} preventDefault If `true`, the `preventDefault` will be called on event object.
   */ _onCloneWheel = /*#__PURE__*/ new WeakSet(), /**
   * Scroll listener for the clone holders.
   *
   * The frozen overlays' clone holders are composited scroll containers (the clone-holder rule in
   * `src/styles/base/_base.scss`), so the browser can scroll one on its own - a touch pan over a
   * frozen header, a wheel the clone listener did not cancel - and the clone then sits out of step
   * with the master. The engine's own writes fire this listener too and read as no drift, through
   * the ledger `ScrollSync` keeps of what it wrote. A real drift is undone on the holder and handed
   * to the axis owner as a relative scroll; the owner's own scroll event then re-syncs every clone
   * the ordinary way, so a pan over a frozen header scrolls the grid like a wheel over it does.
   *
   * The ledger, not the owner's current offset, is the reference on purpose. Scroll events are
   * dispatched a frame after the offset changed, and a clone's pending event can run BEFORE the
   * master's in the same frame: the clone still holds last frame's offset while the master already
   * moved on, and a comparison against the master would read that as a user scroll backwards.
   *
   * The engine's own writes are the common case - three per scroll frame - and an in-range write
   * lands on the ledger, so it returns before any geometry read. Two things can put the holder a
   * little off the ledger without a user touching it, and both are resolved to no drift: a zoomed
   * page stores a fraction of a pixel for an integer write, which the tolerance absorbs, and a write
   * made while the master sat past the clone's momentary range is clamped by the browser, which the
   * range measure absorbs. The clamped offset is handed back to the ledger so the next event on that
   * holder returns early instead of measuring the range again. A corrective write below re-applies
   * the ledger's own value, so the ledger stays true through it.
   *
   * @param {Event} event The scroll event object.
   */ _onCloneScroll = /*#__PURE__*/ new WeakSet(), /**
   * Key down listener.
   *
   * @param {KeyboardEvent} event The keyboard event object.
   */ _onKeyDown = /*#__PURE__*/ new WeakSet(), /**
   * Key up listener.
   */ _onKeyUp = /*#__PURE__*/ new WeakSet(), /**
   * Translate wheel event into scroll event and sync scroll overlays position.
   *
   * @param {WheelEvent} event The mouse event object.
   * @returns {boolean}
   */ _translateMouseWheelToScroll = /*#__PURE__*/ new WeakSet(), /**
   * Retrieve the browser line height, used to convert line-based wheel deltas into pixels.
   *
   * @returns {number}
   */ _computeBrowserLineHeight = /*#__PURE__*/ new WeakSet();
/**
 * Binds the native DOM input listeners (scroll, wheel, keydown/keyup, window resize) and translates
 * them into the engine's scroll actions: a scroll event syncs the master/clone positions, a wheel
 * event over a clone is turned into a scroll of the master scrollable element, and arrow-key presses
 * flip a flag so a keyboard-driven render only syncs master -> overlay.
 *
 * Extracted from the Overlays coordinator so the native-input lifecycle is self-contained. The
 * listeners on the document and the window are registered once; ScrollSync re-binds only the ones
 * on the scrollable elements, through `registerScrollableElementListeners()`, when those change.
 *
 * @class NativeScrollInput
 */ export class NativeScrollInput {
    /**
   * Register all necessary event listeners.
   */ registerListeners() {
        _class_private_method_get(this, _registerPageListeners, registerPageListeners).call(this);
        this.registerScrollableElementListeners();
    }
    /**
   * Re-binds the listeners that depend on the scrollable elements, and only those. The listeners on
   * the document and the window stay bound from construction: a rebind runs inside whatever called
   * `updateSettings()`, and a listener added there belongs to that caller's context (an Angular zone
   * would run change detection on every pointer move and click on the page).
   */ registerScrollableElementListeners() {
        _class_private_field_get(this, _scrollableElementListenerRemovers).forEach((remove)=>remove());
        _class_private_field_set(this, _scrollableElementListenerRemovers, []);
        _class_private_field_get(this, _deps).resetStickyScroll();
        const { rootWindow, wtTable, wtSettings } = _class_private_field_get(this, _deps);
        const topOverlayScrollableElement = _class_private_field_get(this, _deps).getTopOverlay().mainTableScrollableElement;
        const inlineStartOverlayScrollableElement = _class_private_field_get(this, _deps).getInlineStartOverlay().mainTableScrollableElement;
        const onTableScroll1 = (event)=>_class_private_method_get(this, _onTableScroll, onTableScroll).call(this, event);
        _class_private_method_get(this, _addScrollableElementListener, addScrollableElementListener).call(this, topOverlayScrollableElement, 'scroll', onTableScroll1, {
            passive: true
        });
        if (topOverlayScrollableElement !== inlineStartOverlayScrollableElement) {
            _class_private_method_get(this, _addScrollableElementListener, addScrollableElementListener).call(this, inlineStartOverlayScrollableElement, 'scroll', onTableScroll1, {
                passive: true
            });
        }
        const isScrollOnWindow = _class_private_field_get(this, _deps).getScrollableElement() === rootWindow;
        const preventWheel = wtSettings.getSetting('preventWheel');
        const wheelEventOptions = {
            passive: isScrollOnWindow
        };
        const onCloneWheel1 = (event)=>_class_private_method_get(this, _onCloneWheel, onCloneWheel).call(this, event, preventWheel);
        _class_private_method_get(this, _addScrollableElementListener, addScrollableElementListener).call(this, wtTable.wtRootElement, 'wheel', onCloneWheel1, wheelEventOptions);
        _class_private_field_get(this, _deps).getCloneableOverlays().forEach((overlay)=>{
            if (overlay.clone) {
                _class_private_method_get(this, _addScrollableElementListener, addScrollableElementListener).call(this, overlay.clone.wtTable.holder, 'wheel', onCloneWheel1, wheelEventOptions);
            }
        });
        _class_private_field_get(this, _deps).getScrollMirroredOverlays().forEach((overlay)=>{
            if (overlay.clone) {
                _class_private_method_get(this, _addScrollableElementListener, addScrollableElementListener).call(this, overlay.clone.wtTable.holder, 'scroll', (event)=>_class_private_method_get(this, _onCloneScroll, onCloneScroll).call(this, event), {
                    passive: true
                });
            }
        });
        if (!isScrollOnWindow) {
            _class_private_field_get(this, _deps).observeResize();
        }
    }
    /**
   * @param {NativeScrollInputDeps} deps The NativeScrollInput dependencies.
   */ constructor(deps){
        _class_private_method_init(this, _registerPageListeners);
        _class_private_method_init(this, _addScrollableElementListener);
        _class_private_method_init(this, _onTableScroll);
        _class_private_method_init(this, _isOutsideAxisOwner);
        _class_private_method_init(this, _onCloneWheel);
        _class_private_method_init(this, _onCloneScroll);
        _class_private_method_init(this, _onKeyDown);
        _class_private_method_init(this, _onKeyUp);
        _class_private_method_init(this, _translateMouseWheelToScroll);
        _class_private_method_init(this, _computeBrowserLineHeight);
        /**
   * The NativeScrollInput dependencies.
   *
   * @type {NativeScrollInputDeps}
   */ _class_private_field_init(this, _deps, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _keyPressed, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _scrollableElementListenerRemovers, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _browserLineHeight, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _keyPressed, false);
        _class_private_field_set(this, _scrollableElementListenerRemovers, []);
        _class_private_field_set(this, _deps, deps);
        _class_private_field_set(this, _browserLineHeight, _class_private_method_get(this, _computeBrowserLineHeight, computeBrowserLineHeight).call(this));
    }
}
function registerPageListeners() {
    const { rootDocument, rootWindow, wtSettings, eventManager } = _class_private_field_get(this, _deps);
    eventManager.addEventListener(rootDocument.documentElement, 'keydown', (event)=>_class_private_method_get(this, _onKeyDown, onKeyDown).call(this, event));
    eventManager.addEventListener(rootDocument.documentElement, 'keyup', ()=>_class_private_method_get(this, _onKeyUp, onKeyUp).call(this));
    eventManager.addEventListener(rootDocument, 'visibilitychange', ()=>_class_private_method_get(this, _onKeyUp, onKeyUp).call(this));
    _class_private_field_get(this, _deps).registerStickyScrollListeners();
    let resizeTimeout;
    eventManager.addEventListener(rootWindow, 'resize', ()=>{
        requestAnimationFrame(()=>{
            clearTimeout(resizeTimeout);
            wtSettings.getSetting('onWindowResize');
            resizeTimeout = setTimeout(()=>{
                // Remove resizing the window from the ResizeObserver's endless-loop-blocking logic.
                _class_private_field_get(this, _deps).resetResizeCount();
            }, 200);
        });
    });
}
function addScrollableElementListener(element, eventName, callback, options) {
    _class_private_field_get(this, _scrollableElementListenerRemovers).push(_class_private_field_get(this, _deps).eventManager.addEventListener(element, eventName, callback, options));
}
function onTableScroll(event) {
    // There was if statement which controlled flow of this function. It avoided the execution of the next lines
    // on mobile devices. It was changed. Broader description of this case is included within issue #4856.
    const { rootWindow } = _class_private_field_get(this, _deps);
    const masterHorizontal = _class_private_field_get(this, _deps).getInlineStartOverlay().mainTableScrollableElement;
    const masterVertical = _class_private_field_get(this, _deps).getTopOverlay().mainTableScrollableElement;
    const target = event.target;
    // Scrolling is what brings an overlay scrollbar on screen, so the clearance strip the frozen
    // overlays leave for it has to open now and fade with it (#10370). Deliberately below the
    // key-press branch: keyboard navigation moves the viewport without the browser drawing a
    // scrollbar, and notifying from there carved out a strip nothing was painted in.
    if (!_class_private_field_get(this, _keyPressed)) {
        _class_private_field_get(this, _deps).notifyScrolledForScrollbarVisibility();
    }
    // For key press, sync only master -> overlay position because while pressing Walkontable.render is triggered
    // by hot.refreshBorder
    if (_class_private_field_get(this, _keyPressed) && (_class_private_method_get(this, _isOutsideAxisOwner, isOutsideAxisOwner).call(this, event, masterVertical) || _class_private_method_get(this, _isOutsideAxisOwner, isOutsideAxisOwner).call(this, event, masterHorizontal))) {
        return;
    }
    _class_private_field_get(this, _deps).syncScrollPositions();
}
function isOutsideAxisOwner(event, owner) {
    const { rootWindow } = _class_private_field_get(this, _deps);
    const target = eventTargetEl(event);
    return owner !== rootWindow && event.target !== rootWindow && !(isHTMLElement(owner) && target !== null && target.contains(owner));
}
function onCloneWheel(event, preventDefault) {
    // Fix for Windows OS, where the ctrl key is used to zoom the page (issue #dev-2405).
    if (event.ctrlKey) {
        return;
    }
    const { rootWindow } = _class_private_field_get(this, _deps);
    // There was if statement which controlled flow of this function. It avoided the execution of the next lines
    // on mobile devices. It was changed. Broader description of this case is included within issue #4856.
    const masterHorizontal = _class_private_field_get(this, _deps).getInlineStartOverlay().mainTableScrollableElement;
    const masterVertical = _class_private_field_get(this, _deps).getTopOverlay().mainTableScrollableElement;
    // For key press, sync only master -> overlay position because while pressing Walkontable.render is triggered
    // by hot.refreshBorder
    if (_class_private_field_get(this, _keyPressed) && (_class_private_method_get(this, _isOutsideAxisOwner, isOutsideAxisOwner).call(this, event, masterVertical) || _class_private_method_get(this, _isOutsideAxisOwner, isOutsideAxisOwner).call(this, event, masterHorizontal)) || _class_private_field_get(this, _deps).getScrollableElement() === rootWindow) {
        return;
    }
    const isScrollPossible = _class_private_method_get(this, _translateMouseWheelToScroll, translateMouseWheelToScroll).call(this, event);
    if (preventDefault || _class_private_field_get(this, _deps).getScrollableElement() !== rootWindow && isScrollPossible) {
        event.preventDefault();
    }
}
function onCloneScroll(event) {
    const holder = event.currentTarget;
    if (!isHTMLElement(holder)) {
        return;
    }
    const current = {
        top: holder.scrollTop,
        left: holder.scrollLeft
    };
    const target = _class_private_field_get(this, _deps).getCloneScrollTarget(holder);
    if (matchesCloneScrollTarget(current, target)) {
        return;
    }
    const { geometryReader } = _class_private_field_get(this, _deps);
    const drift = measureCloneScrollDrift(current, {
        maxTop: geometryReader.getMaximumScrollTop(holder),
        maxLeft: geometryReader.getMaximumScrollLeft(holder)
    }, target);
    if (drift.driftTop === 0 && drift.driftLeft === 0) {
        _class_private_field_get(this, _deps).recordClampedCloneScrollTarget(holder, {
            top: drift.expectedTop,
            left: drift.expectedLeft
        });
        return;
    }
    if (drift.driftTop !== 0) {
        holder.scrollTop = drift.expectedTop;
        _class_private_field_get(this, _deps).scrollVertically(drift.driftTop);
    }
    if (drift.driftLeft !== 0) {
        holder.scrollLeft = drift.expectedLeft;
        _class_private_field_get(this, _deps).scrollHorizontally(drift.driftLeft);
    }
}
function onKeyDown(event) {
    _class_private_field_set(this, _keyPressed, isKey(event.keyCode, 'ARROW_UP|ARROW_RIGHT|ARROW_DOWN|ARROW_LEFT'));
}
function onKeyUp() {
    _class_private_field_set(this, _keyPressed, false);
}
function translateMouseWheelToScroll(event) {
    // Chromium and Safari never convert Shift + wheel on macOS (the OS converts a mouse wheel before the
    // event, a trackpad swipe stays vertical), so there the gesture keeps scrolling the rows.
    const { deltaX, deltaY } = resolveWheelDeltas(event, _class_private_field_get(this, _browserLineHeight), !isMacOS());
    const isScrollVerticallyPossible = _class_private_field_get(this, _deps).scrollVertically(deltaY);
    const isScrollHorizontallyPossible = _class_private_field_get(this, _deps).scrollHorizontally(deltaX);
    return isScrollVerticallyPossible || isScrollHorizontallyPossible;
}
function computeBrowserLineHeight() {
    const { rootDocument, geometryReader } = _class_private_field_get(this, _deps);
    const computedStyle = geometryReader.getComputedStyle(rootDocument.body);
    /**
     * Sometimes `line-height` might be set to 'normal'. In that case, a default `font-size` should be multiplied by roughly 1.2.
     * Https://developer.mozilla.org/pl/docs/Web/CSS/line-height#Values.
     */ const lineHeight = parseInt(computedStyle.lineHeight, 10);
    const lineHeightFalback = parseInt(computedStyle.fontSize, 10) * 1.2;
    return lineHeight || lineHeightFalback;
}
