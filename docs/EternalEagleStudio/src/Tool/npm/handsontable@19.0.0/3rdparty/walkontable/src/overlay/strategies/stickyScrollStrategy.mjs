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
import { isSafari } from '../../../../../helpers/browser.mjs';
import { getSpreaderOffset, applySpreaderTransform, clearSpreaderTransform } from '../spreaderOffset.mjs';
/**
 * Assembles the StickyScrollStrategy's dependencies. Most come from the engine composition context;
 * the three that drive the Overlays coordinator itself (`refreshAll`/`applyToDOM`/`scrollableElement`)
 * and the shared `eventManager` come from the owning Overlays instance — so its scrollbar listeners
 * are tracked on (and torn down with) the same event manager as the rest of the overlays.
 *
 * @param {EngineContext} ctx The engine composition context.
 * @param {Overlays} overlays The owning Overlays coordinator.
 * @returns {object} The StickyScrollStrategy dependency set.
 */ export function createStickyScrollStrategyDeps(ctx, overlays) {
    return {
        wtSettings: ctx.wtSettings,
        rootDocument: ctx.rootDocument,
        rootWindow: ctx.rootWindow,
        eventManager: overlays.eventManager,
        wtTable: ctx.getWtTable(),
        getWtViewport: ctx.getWtViewport,
        getTopOverlay: ctx.getTopOverlay,
        getBottomOverlay: ctx.getBottomOverlay,
        getInlineStartOverlay: ctx.getInlineStartOverlay,
        getInlineEndOverlay: ctx.getInlineEndOverlay,
        getScrollableElement: ()=>overlays.scrollableElement,
        isScrollbarProxy: (element)=>overlays.isScrollbarProxy(element),
        refreshAll: ()=>overlays.refreshAll(),
        applyToDOM: ()=>overlays.applyToDOM()
    };
}
var _deps = /*#__PURE__*/ new WeakMap(), /**
   * Whether sticky-scroll mode is currently active.
   *
   * @type {boolean}
   */ _active = /*#__PURE__*/ new WeakMap(), /**
   * Whether the mouse button is currently pressed.
   *
   * @type {boolean}
   */ _mouseDown = /*#__PURE__*/ new WeakMap(), /**
   * Activates sticky-scroll mode: switches spreaders to `position: sticky`
   * using the exact visual offset so no jump occurs.
   */ _activate = /*#__PURE__*/ new WeakSet(), /**
   * Returns the current vertical scroll offset in the hider's coordinate system.
   *
   * @returns {number}
   */ _getScrollTop = /*#__PURE__*/ new WeakSet(), /**
   * Returns the current horizontal scroll offset in the hider's coordinate system.
   *
   * @returns {number}
   */ _getScrollLeft = /*#__PURE__*/ new WeakSet(), /**
   * Sets the scroll position, converting from hider coordinates back to absolute.
   *
   * @param {number} top Vertical offset (hider coordinates).
   * @param {number} left Horizontal offset (hider coordinates).
   */ _setScrollPosition = /*#__PURE__*/ new WeakSet(), /**
   * Clears inset offset inline styles so `position: relative` is not shifted
   * by leftover `top` / `left` / `right` / `bottom` from sticky mode.
   *
   * @param {HTMLElement} element The spreader element.
   */ _clearSpreaderInsetStyles = /*#__PURE__*/ new WeakSet(), /**
   * Applies position styles to the master spreader and (in element-scroll mode)
   * the overlay clone spreaders.
   *
   * @param {'sticky'|'relative'} position The CSS position value.
   * @param {number} stickyTop The vertical offset (only used for sticky).
   * @param {number} stickyLeft The horizontal offset (only used for sticky).
   */ _applySpreaderStyles = /*#__PURE__*/ new WeakSet(), /**
   * Applies position styles to a single overlay clone spreader when its overlay is fully rendered.
   *
   * @param {Overlay} overlay The overlay whose clone spreader to update.
   * @param {'sticky'|'relative'} position The CSS position value.
   * @param {boolean} isSticky Whether sticky mode is active.
   * @param {number|null} stickyTop The vertical sticky offset, or null to skip.
   * @param {number|null} stickyLeft The horizontal sticky offset, or null to skip.
   * @param {boolean} isRtl Whether RTL mode is active.
   */ _applyCloneSpreaderStyles = /*#__PURE__*/ new WeakSet(), /**
   * Returns whether the mousedown event originated from a native scrollbar.
   *
   * When a user clicks a native browser scrollbar, the event target is the
   * scrollable container itself (the scrollbar is part of the element's
   * rendering but not a child DOM node). Clicks on child elements (cells,
   * headers, etc.) set a descendant as the target, so they are excluded.
   * A scrollbar proxy counts too: its scrollbar is the one the user drags, and the
   * drag scrolls the holder through it.
   *
   * @param {MouseEvent} event The mousedown event.
   * @returns {boolean}
   */ _isScrollbarTarget = /*#__PURE__*/ new WeakSet(), /**
   * Returns whether the scrollable element is the window.
   *
   * @returns {boolean}
   */ _isWindowScroll = /*#__PURE__*/ new WeakSet(), /**
   * Returns whether the page is scrolled into negative `window.scrollX`, which is what a page laid out
   * right to left does. It can differ from the grid's own direction. A page at `scrollX` 0 reads as LTR,
   * which is harmless: the scroll it gets back is 0 either way.
   *
   * @returns {boolean}
   */ _isPageRtl = /*#__PURE__*/ new WeakSet(), /**
   * Returns whether the scrollable element is in RTL mode.
   *
   * @returns {boolean}
   */ _isRtl = /*#__PURE__*/ new WeakSet();
/**
 * Manages the sticky-scroll optimization during native scrollbar drag.
 *
 * When the user grabs the native scrollbar and drags, the master spreader
 * (and overlay clone spreaders in element-scroll mode) switch to
 * `position: sticky` so the browser keeps them visible in the viewport.
 * Row/column content still updates via `refreshAll()` on each scroll event,
 * but the spreader positioning is handled by CSS rather than JS, eliminating
 * visual flickering.
 *
 * The class owns the full lifecycle: detection, activation, offset updates,
 * deactivation, and scroll position correction on release.
 *
 * @class StickyScrollStrategy
 */ export class StickyScrollStrategy {
    /**
   * Discards the sticky state left from the previous scrollable element, so a stale `deactivate()`
   * cannot compute a wrong scroll. Called whenever the scrollable elements are re-picked.
   */ resetForScrollableElementChange() {
        if (_class_private_field_get(this, _active)) {
            _class_private_field_set(this, _active, false);
            _class_private_method_get(this, _applySpreaderStyles, applySpreaderStyles).call(this, 'relative', 0, 0);
        }
        _class_private_field_set(this, _mouseDown, false);
    }
    /**
   * Registers mousedown/mouseup listeners for scrollbar drag detection. They are bound to the
   * document, so they are registered once, when the overlays are built, and survive a change of
   * the scrollable element.
   */ registerListeners() {
        const { eventManager, rootDocument } = _class_private_field_get(this, _deps);
        eventManager.addEventListener(rootDocument, 'mousedown', (event)=>{
            if (event instanceof MouseEvent) {
                _class_private_field_set(this, _mouseDown, _class_private_method_get(this, _isScrollbarTarget, isScrollbarTarget).call(this, event));
            }
        });
        eventManager.addEventListener(rootDocument, 'mouseup', ()=>{
            _class_private_field_set(this, _mouseDown, false);
            if (_class_private_field_get(this, _active)) {
                this.deactivate();
            }
        });
    }
    /**
   * Whether sticky-scroll mode currently owns the spreaders' position.
   *
   * @returns {boolean}
   */ isActive() {
        return _class_private_field_get(this, _active);
    }
    /**
   * Whether sticky-scroll mode currently owns the overlay CLONES' spreaders as well. In window-scroll
   * mode it never does - the clones keep the overlay system's own positioning - so their transform
   * writes must carry on during a drag.
   *
   * @returns {boolean}
   */ ownsCloneSpreaders() {
        return _class_private_field_get(this, _active) && !_class_private_method_get(this, _isWindowScroll, isWindowScroll).call(this);
    }
    /**
   * Checks whether sticky-scroll should activate based on the current state.
   * Called from `Overlays.syncScrollPositions()` after scroll direction is determined.
   *
   * @param {boolean} verticalScrolling Whether vertical scrolling occurred.
   * @param {boolean} horizontalScrolling Whether horizontal scrolling occurred.
   */ tryActivate(verticalScrolling, horizontalScrolling) {
        if (_class_private_field_get(this, _mouseDown) && !_class_private_field_get(this, _active) && !isSafari() && (verticalScrolling || horizontalScrolling)) {
            _class_private_method_get(this, _activate, activate).call(this);
        }
    }
    /**
   * Recalculates and applies sticky offsets on all spreaders. Called after
   * every render (both full and fast draws) to keep the sticky offset in
   * sync with the current scroll position.
   */ syncOffsets() {
        if (!_class_private_field_get(this, _active)) {
            return;
        }
        const wtViewport = _class_private_field_get(this, _deps).getWtViewport();
        const renderedStartTop = wtViewport.rowsRenderCalculator?.startPosition;
        const renderedStartLeft = wtViewport.columnsRenderCalculator?.startPosition;
        // startPosition is null when nothing is rendered on that axis (no rows, or every row hidden,
        // trimmed, or filtered out - and likewise for columns). Such an axis takes offset 0, which is
        // what the overlays' `applyToDOM()` writes for it outside a drag. Resolve each axis on its own:
        // skipping the whole update would freeze the OTHER axis at its activation inset, so a drag on a
        // grid with no rows would leave the column headers behind and snap the scroll back on release.
        const startTop = typeof renderedStartTop === 'number' ? renderedStartTop : 0;
        const startLeft = typeof renderedStartLeft === 'number' ? renderedStartLeft : 0;
        const stickyTop = startTop - _class_private_method_get(this, _getScrollTop, getScrollTop).call(this);
        const stickyLeft = startLeft - _class_private_method_get(this, _getScrollLeft, getScrollLeft).call(this);
        _class_private_method_get(this, _applySpreaderStyles, applySpreaderStyles).call(this, 'sticky', stickyTop, stickyLeft);
    }
    /**
   * Cleans up on destroy.
   */ destroy() {
        if (_class_private_field_get(this, _active)) {
            _class_private_method_get(this, _applySpreaderStyles, applySpreaderStyles).call(this, 'relative', 0, 0);
        }
        _class_private_field_set(this, _active, false);
        _class_private_field_set(this, _mouseDown, false);
    }
    /**
   * Deactivates sticky-scroll mode: captures the current offsets, adjusts
   * the scroll position to match, then restores `position: relative` and
   * triggers a final full render.
   */ deactivate() {
        const spreader = _class_private_field_get(this, _deps).wtTable.spreader;
        const wtViewport = _class_private_field_get(this, _deps).getWtViewport();
        const isRtl = _class_private_field_get(this, _deps).wtSettings.getSetting('rtlMode');
        const leftProp = isRtl ? 'right' : 'left';
        // Render while still active (same code path as during drag).
        _class_private_field_get(this, _deps).refreshAll();
        // Capture the sticky offsets and computed start positions.
        const lastStickyTop = Number.parseInt(spreader.style.top, 10) || 0;
        const lastStickyLeft = Number.parseInt(spreader.style[leftProp], 10) || 0;
        const startTop = wtViewport.rowsRenderCalculator?.startPosition;
        const startLeft = wtViewport.columnsRenderCalculator?.startPosition;
        // Adjust scroll position while still active to prevent cascading renders.
        const targetScrollTop = typeof startTop === 'number' ? startTop - lastStickyTop : _class_private_method_get(this, _getScrollTop, getScrollTop).call(this);
        const targetScrollLeft = typeof startLeft === 'number' ? startLeft - lastStickyLeft : _class_private_method_get(this, _getScrollLeft, getScrollLeft).call(this);
        _class_private_method_get(this, _setScrollPosition, setScrollPosition).call(this, targetScrollTop, targetScrollLeft);
        // Deactivate and restore relative positioning.
        _class_private_field_set(this, _active, false);
        _class_private_method_get(this, _applySpreaderStyles, applySpreaderStyles).call(this, 'relative', 0, 0);
        // Final render in normal mode at the corrected scroll position.
        _class_private_field_get(this, _deps).refreshAll();
        _class_private_field_get(this, _deps).applyToDOM();
    }
    /**
   * @param {StickyScrollStrategyDeps} deps The StickyScrollStrategy dependencies.
   */ constructor(deps){
        _class_private_method_init(this, _activate);
        _class_private_method_init(this, _getScrollTop);
        _class_private_method_init(this, _getScrollLeft);
        _class_private_method_init(this, _setScrollPosition);
        _class_private_method_init(this, _clearSpreaderInsetStyles);
        _class_private_method_init(this, _applySpreaderStyles);
        _class_private_method_init(this, _applyCloneSpreaderStyles);
        _class_private_method_init(this, _isScrollbarTarget);
        _class_private_method_init(this, _isWindowScroll);
        _class_private_method_init(this, _isPageRtl);
        _class_private_method_init(this, _isRtl);
        /**
   * The StickyScrollStrategy dependencies.
   *
   * @type {StickyScrollStrategyDeps}
   */ _class_private_field_init(this, _deps, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _active, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _mouseDown, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _active, false);
        _class_private_field_set(this, _mouseDown, false);
        _class_private_field_set(this, _deps, deps);
    }
}
function activate() {
    // The spreader is placed with a transform (`../spreaderOffset.ts`); its recorded offset is the
    // first rendered row/column, which is what the inset formula needs. `x` is negative in RTL.
    const { x: startLeft, y: startTop } = getSpreaderOffset(_class_private_field_get(this, _deps).wtTable.spreader);
    const stickyTop = startTop - _class_private_method_get(this, _getScrollTop, getScrollTop).call(this);
    const stickyLeft = Math.abs(startLeft) - _class_private_method_get(this, _getScrollLeft, getScrollLeft).call(this);
    _class_private_field_set(this, _active, true);
    _class_private_method_get(this, _applySpreaderStyles, applySpreaderStyles).call(this, 'sticky', stickyTop, stickyLeft);
}
function getScrollTop() {
    const topOverlay = _class_private_field_get(this, _deps).getTopOverlay();
    return topOverlay.getScrollPosition() - topOverlay.getTableParentOffset();
}
function getScrollLeft() {
    const inlineStartOverlay = _class_private_field_get(this, _deps).getInlineStartOverlay();
    return Math.abs(inlineStartOverlay.getScrollPosition()) - inlineStartOverlay.getTableParentOffset();
}
function setScrollPosition(top, left) {
    if (_class_private_method_get(this, _isWindowScroll, isWindowScroll).call(this)) {
        const { rootWindow } = _class_private_field_get(this, _deps);
        // Hider coordinates run from the table's inline-start edge: add back the page's offset to it
        // (the left one in LTR, the right margin in RTL), the one `#getScrollLeft` took off. The page's
        // own direction sets the sign of `scrollX` (negative on an RTL page), not the grid's: an RTL grid
        // on an LTR page scrolls into positive values.
        const absoluteLeft = left + _class_private_field_get(this, _deps).getInlineStartOverlay().getTableParentOffset();
        rootWindow.scrollTo(_class_private_method_get(this, _isPageRtl, isPageRtl).call(this) ? -absoluteLeft : absoluteLeft, top + _class_private_field_get(this, _deps).getTopOverlay().getTableParentOffset());
    } else {
        _class_private_field_get(this, _deps).wtTable.holder.scrollTop = top;
        _class_private_field_get(this, _deps).wtTable.holder.scrollLeft = _class_private_method_get(this, _isRtl, isRtl).call(this) ? -left : left;
    }
}
function clearSpreaderInsetStyles(element) {
    element.style.top = '';
    element.style.bottom = '';
    element.style.left = '';
    element.style.right = '';
}
function applySpreaderStyles(position, stickyTop, stickyLeft) {
    const spreader = _class_private_field_get(this, _deps).wtTable.spreader;
    const isRtl1 = _class_private_method_get(this, _isRtl, isRtl).call(this);
    const leftProp = isRtl1 ? 'right' : 'left';
    const isSticky = position === 'sticky';
    // Master spreader. Sticky mode positions it through the insets alone, so the transform that
    // places it otherwise (`../spreaderOffset.ts`) is lifted for the drag and put back on release.
    spreader.style.position = position;
    if (isSticky) {
        spreader.style.top = `${stickyTop}px`;
        spreader.style.bottom = '';
        spreader.style[leftProp] = `${stickyLeft}px`;
        spreader.style[isRtl1 ? 'left' : 'right'] = '';
        clearSpreaderTransform(spreader);
    } else {
        _class_private_method_get(this, _clearSpreaderInsetStyles, clearSpreaderInsetStyles).call(this, spreader);
        applySpreaderTransform(spreader);
    }
    // Overlay clone spreaders — only in element scroll mode.
    // In window scroll mode, clones use the overlay system's own
    // absolute/fixed positioning which conflicts with sticky.
    if (_class_private_method_get(this, _isWindowScroll, isWindowScroll).call(this)) {
        return;
    }
    _class_private_method_get(this, _applyCloneSpreaderStyles, applyCloneSpreaderStyles).call(this, _class_private_field_get(this, _deps).getInlineStartOverlay(), position, isSticky, stickyTop, null, isRtl1);
    // The end clone holds the same rows as the inline-start one, so it follows the same vertical offset.
    _class_private_method_get(this, _applyCloneSpreaderStyles, applyCloneSpreaderStyles).call(this, _class_private_field_get(this, _deps).getInlineEndOverlay(), position, isSticky, stickyTop, null, isRtl1);
    _class_private_method_get(this, _applyCloneSpreaderStyles, applyCloneSpreaderStyles).call(this, _class_private_field_get(this, _deps).getTopOverlay(), position, isSticky, null, stickyLeft, isRtl1);
    _class_private_method_get(this, _applyCloneSpreaderStyles, applyCloneSpreaderStyles).call(this, _class_private_field_get(this, _deps).getBottomOverlay(), position, isSticky, null, stickyLeft, isRtl1);
}
function applyCloneSpreaderStyles(overlay, position, isSticky, stickyTop, stickyLeft, isRtl) {
    if (!overlay.needFullRender || !overlay.clone) {
        return;
    }
    const cloneSpreader = overlay.clone.wtTable.spreader;
    const leftProp = isRtl ? 'right' : 'left';
    cloneSpreader.style.position = position;
    if (isSticky) {
        if (stickyTop !== null) {
            cloneSpreader.style.top = `${stickyTop}px`;
        }
        if (stickyLeft !== null) {
            cloneSpreader.style[leftProp] = `${stickyLeft}px`;
            cloneSpreader.style[isRtl ? 'left' : 'right'] = '';
        }
        clearSpreaderTransform(cloneSpreader);
    } else {
        _class_private_method_get(this, _clearSpreaderInsetStyles, clearSpreaderInsetStyles).call(this, cloneSpreader);
        applySpreaderTransform(cloneSpreader);
    }
}
function isScrollbarTarget(event) {
    if (_class_private_method_get(this, _isWindowScroll, isWindowScroll).call(this)) {
        return event.target === _class_private_field_get(this, _deps).rootDocument.documentElement;
    }
    return event.target === _class_private_field_get(this, _deps).getScrollableElement() || _class_private_field_get(this, _deps).isScrollbarProxy(event.target);
}
function isWindowScroll() {
    return _class_private_field_get(this, _deps).getScrollableElement() === _class_private_field_get(this, _deps).rootWindow;
}
function isPageRtl() {
    return _class_private_field_get(this, _deps).rootWindow.scrollX < 0;
}
function isRtl() {
    return _class_private_field_get(this, _deps).wtSettings.getSetting('rtlMode');
}
