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
    get createOverlaysDeps () {
        return createOverlaysDeps;
    },
    get default () {
        return _default;
    }
});
const _function = require("../../../../helpers/function");
const _array = require("../../../../helpers/array");
const _element = require("../../../../helpers/dom/element");
const _index = require("./index");
const _base = require("./regions/_base");
const _constants = require("./constants");
const _stickyScrollStrategy = require("./strategies/stickyScrollStrategy");
const _resizeMonitor = require("./resizeMonitor");
const _scrollbarVisibility = require("./scrollbarVisibility");
const _scrollbarProxies = require("./scrollbarProxies");
const _scrollbarClearance = require("./scrollbarClearance");
const _spreaderSize = require("./spreaderSize");
const _scrollSync = require("./scroll/scrollSync");
const _nativeScrollInput = require("./scroll/nativeScrollInput");
const _oversizedRows = require("../axisSizing/oversizedRows");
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
function createOverlaysDeps(ctx) {
    return {
        wot: ctx.wot,
        wtSettings: ctx.wtSettings,
        rootDocument: ctx.rootDocument,
        rootWindow: ctx.rootWindow,
        geometryReader: ctx.geometryReader,
        eventManager: ctx.makeEventManager(),
        wtTable: ctx.getWtTable(),
        makeOverlayDeps: ()=>(0, _base.createOverlayDeps)(ctx),
        // Sub-composition for the sticky-scroll strategy: mirrors `makeOverlayDeps`, but also needs the
        // owning Overlays instance (for `refreshAll`/`applyToDOM`/`scrollableElement`/`eventManager`).
        makeStickyScrollDeps: (overlays)=>(0, _stickyScrollStrategy.createStickyScrollStrategyDeps)(ctx, overlays),
        makeResizeMonitorDeps: ()=>(0, _resizeMonitor.createResizeMonitorDeps)(ctx),
        makeScrollbarVisibilityDeps: ()=>(0, _scrollbarVisibility.createScrollbarVisibilityDeps)(ctx),
        makeScrollbarProxiesDeps: (getCandidates, getInsets)=>(0, _scrollbarProxies.createScrollbarProxiesDeps)(ctx, getCandidates, getInsets),
        makeSpreaderSizeDeps: ()=>(0, _spreaderSize.createSpreaderSizeDeps)(ctx),
        makeScrollSyncDeps: (overlays, stickyScroll)=>(0, _scrollSync.createScrollSyncDeps)(ctx, overlays, stickyScroll),
        makeNativeScrollInputDeps: (overlays, stickyScroll, resizeMonitor)=>(0, _nativeScrollInput.createNativeScrollInputDeps)(ctx, overlays, stickyScroll, resizeMonitor)
    };
}
/**
 * Whether the table of a clone holds the element.
 *
 * @param {Table} wtTable The table of a clone.
 * @param {HTMLElement} element The element to look for.
 * @returns {boolean}
 */ const tableHolds = (wtTable, element)=>wtTable.TABLE.contains(element);
/**
 * Whether the spreader of a clone holds the element (the selection borders live there too).
 *
 * @param {Table} wtTable The table of a clone.
 * @param {HTMLElement} element The element to look for.
 * @returns {boolean}
 */ const spreaderHolds = (wtTable, element)=>wtTable.spreader.contains(element);
var /**
   * The Overlays module dependencies (holds the DOM roots and the overlay-deps factory).
   *
   * @type {OverlaysDeps}
   */ _deps = /*#__PURE__*/ new WeakMap(), /**
   * Binds the native DOM input listeners (scroll, wheel, key, resize) and translates them into the
   * engine's scroll actions. Extracted as a separate class to isolate the native-input lifecycle
   * from the overlay coordinator; the coordinator keeps a thin public `registerListeners` delegate.
   *
   * @type {NativeScrollInput}
   */ _nativeScrollInput1 = /*#__PURE__*/ new WeakMap(), /**
   * Owns the master hider/spreader sizing math. Extracted as a separate class to isolate the sizing
   * lifecycle from the overlay coordinator; the coordinator keeps thin public delegates.
   *
   * @type {SpreaderSize}
   */ _spreaderSize1 = /*#__PURE__*/ new WeakMap(), /**
   * Owns the shared scroll state and the master<->clone scroll synchronization. Extracted as a
   * separate class to isolate the scroll-position lifecycle from the overlay coordinator; the
   * coordinator keeps thin public delegates and get/set accessors for the state it and the tests use.
   *
   * @type {ScrollSync}
   */ _scrollSync1 = /*#__PURE__*/ new WeakMap(), /**
   * An array of the all overlays.
   *
   * @type {Overlay[]}
   */ _overlays = /*#__PURE__*/ new WeakMap(), /**
   * Debounced `adjustElementsSize` used during scroll so rapid `refresh` calls do not repeat
   * layout work every frame.
   *
   * @type {Function}
   */ _postponedAdjustElementsSize = /*#__PURE__*/ new WeakMap(), /**
   * The layout signature in force when {@link Overlays#adjustElementsSize} last ran, or `null`
   * before the first run. See {@link Overlays#currentLayoutSignature}.
   *
   * @type {string|null}
   */ _lastAppliedSignature = /*#__PURE__*/ new WeakMap(), /**
   * Strategy that manages the sticky-scroll optimization during native
   * scrollbar drag. Extracted as a separate class to isolate the sticky
   * positioning lifecycle from the overlay coordinator.
   *
   * @type {StickyScrollStrategy}
   */ _stickyScroll = /*#__PURE__*/ new WeakMap(), /**
   * Watches the Walkontable wrapper's parent element for size changes (with an endless-loop guard)
   * and fires the `onContainerElementResize` setting. Extracted as a separate class to isolate the
   * ResizeObserver lifecycle from the overlay coordinator.
   *
   * @type {ResizeMonitor}
   */ _resizeMonitor1 = /*#__PURE__*/ new WeakMap(), /**
   * Tracks whether an overlay scrollbar is on screen, so the clearance strip the frozen overlays leave
   * for it opens with it and closes again when it fades (#10370).
   */ _scrollbarVisibility1 = /*#__PURE__*/ new WeakMap(), /**
   * Shows the classic scrollbars along the scrolling part of each edge only, beside the headers and the
   * frozen bands rather than across them.
   */ _scrollbarProxies1 = /*#__PURE__*/ new WeakMap(), /**
   * Whether a master draw is between `beforeDraw` and `afterDraw`. A resize inside a draw only marks
   * the scrollbar proxies stale, so they are measured once, after the clones have their final sizes.
   */ _drawing = /*#__PURE__*/ new WeakMap(), /**
   * Whether a resize inside the current draw changed what the scrollbar proxies are placed from.
   */ _scrollbarProxiesStale = /*#__PURE__*/ new WeakMap(), /**
   * The band sizes currently drawn, so a press landing in one can be swallowed (#10370).
   */ _bandSizes = /*#__PURE__*/ new WeakMap(), /**
   * The master's column band the `bottom` clone rendered last (`null` before its first render, or while it
   * renders nothing), so a fast draw is taken only over the cells the clone holds.
   */ _bottomColumnsBand = /*#__PURE__*/ new WeakMap(), /**
   * Whether the press being handled started as a touch, so the compatibility `mousedown`/`click`/
   * `contextmenu` that follow the same tap can be recognized and let through - only `pointerdown`
   * carries a `pointerType`.
   */ _pressIsTouch = /*#__PURE__*/ new WeakMap(), /**
   * Re-resolves the axis owners held by the region overlays (the corners read those).
   */ _refreshAxisOwners = /*#__PURE__*/ new WeakSet(), /**
   * Which axes could take a scrollbar proxy: the master holder scrolls the axis and a header or a frozen
   * band is rendered along it. Reads flags only, so a grid that needs no proxy pays no measurement.
   *
   * @returns {ScrollbarProxyCandidates}
   */ _scrollbarProxyCandidates = /*#__PURE__*/ new WeakSet(), /**
   * The non-scrolling bands along each edge of the master holder, measured on the clone tables (not on
   * their holders: the top clone's holder grows by half a fill handle when a frozen cell is selected).
   *
   * @returns {ScrollbarProxyInput['insets']}
   */ _scrollbarProxyInsets = /*#__PURE__*/ new WeakSet(), /**
   * Stops a pointer event that landed inside an open scrollbar band (#10370).
   *
   * @param {MouseEvent} event The pointer event on its way down to the grid.
   */ _swallowBandPress = /*#__PURE__*/ new WeakSet(), /**
   * Moves one axis of its owner by a delta and reports whether the position changed.
   *
   * The element test is `isHTMLElement`, never `instanceof`: an owner from an iframe's realm fails
   * `instanceof HTMLElement` against this realm's constructor, and the old guard then reported "not
   * scrolled", so a wheel over a clone could not reach the columns at all. A window owner is scrolled
   * with `behavior: 'instant'` so the offset is readable on the next line whatever `scroll-behavior`
   * the page sets — a smooth scroll would read as unmoved, the event would not be consumed, and the
   * browser's own scroll would land on top of it.
   *
   * @param {HTMLElement | Window} owner The element (or window) that scrolls the axis.
   * @param {'x' | 'y'} axis The axis to move.
   * @param {number} delta Relative value to scroll.
   * @returns {boolean}
   */ _scrollAxisOwnerBy = /*#__PURE__*/ new WeakSet(), /**
   * Whether each end clone root last got the freeze-line state class, so the DOM is written only when the
   * state changes (this runs after every draw).
   */ _freezeLineShared = /*#__PURE__*/ new WeakMap(), /**
   * Compares the bottom clone's drawn height with the summed heights of the frozen bottom rows.
   *
   * @returns {boolean}
   */ _isBottomCloneTallerThanCountedRows = /*#__PURE__*/ new WeakSet(), /**
   * Reads the column band the master renders in the current draw: its first rendered column and how many
   * columns it renders.
   *
   * @returns {{ start: number, count: number }}
   */ _readMasterColumnsBand = /*#__PURE__*/ new WeakSet(), /**
   * Re-applies the clearance after the scrollbar appears or fades, and nothing else (#10370).
   *
   * Opening and closing the band is a paint change - a `clip-path` and an opacity - so it must not drag
   * a full `adjustElementsSize` behind it: that walks every column, resizes three overlays, and (being
   * an extra pass no other input triggers) changes what the render-offset specs count.
   */ _refreshScrollbarClearance = /*#__PURE__*/ new WeakSet(), /**
   * Draws the band each overlay scrollbar is painted in, across the whole scrollport (#10370).
   *
   * Owned here rather than per overlay: the band has to span the master too, or the frozen part reads as
   * an opaque patch next to a transparent gap. Skipped entirely unless the grid is in the
   * overlay-scrollbar regime, so a classic-scrollbar grid pays nothing - not even the two reads.
   */ _syncScrollbarTrackBands = /*#__PURE__*/ new WeakSet(), /**
   * Finds the overlay clone that holds the provided element, by the given containment test.
   *
   * Shared by the two public lookups below so the overlay list stays in one place: adding an overlay
   * type to one list and forgetting the other would silently leave the two answering differently.
   *
   * It runs once per header cell of every draw, so it walks the list the overlays were stored in (no list
   * and no closure are built per call) and skips the overlays that are not rendered: an idle clone (for
   * example the three end clones of a grid without `fixedColumnsEnd`) holds none of the cells being drawn.
   * The clones never overlap, so the first one that holds the element is the answer.
   *
   * @param {HTMLElement} element An element to process.
   * @param {Function} isHeldBy Decides whether a clone's table holds the element.
   * @returns {WalkontableInstance|null}
   */ _findParentOverlay = /*#__PURE__*/ new WeakSet(), /**
   * Everything that decides the hider size and the overlay root geometry, as one comparable
   * string. Compared against the signature captured by the last {@link Overlays#adjustElementsSize}
   * so the resize runs only when its result would actually differ.
   *
   * The first two terms are the numbers the write itself uses (`SpreaderSize#getProposedHiderSize`),
   * so the gate can never disagree with the writer. The rest are NOT there for the overlay roots -
   * those re-size themselves on every master draw, because `placeFixedOverlays` calls each region's
   * `resetFixedPosition()` outside the render gate and each of those ends in its own
   * `adjustElementsSize()`. They are there for the other two things this writer does, which nothing
   * else repeats: `ScrollbarVisibility#notifyResized()` and `Overlays#syncScrollbarTrackBands()`.
   * Both are decided by the scrollport box, the scrollbar state, which clones render at all, and how
   * deep the frozen regions reach - exactly the terms below. Drop them and the scrollbar bands stop
   * following a container resize.
   *
   * Cost: no forced layout read at all, against the two the old gate did on every draw (the
   * spreader's `clientWidth` and `clientHeight` — `LiveGeometryReader` caches nothing). `getLayout()`
   * returns the snapshot `Viewport#beginDrawLayout` already resolved for this draw,
   * `getRowHeaderWidth()` is memoized on the viewport, and every row sum is O(1) off the prefix-sum
   * cache. The one non-constant part is the column walk inside `getProposedHiderSize()`, and that is
   * what the write itself does — matching the write is the point, because a gate built on a cheaper
   * approximation drifts from the writer and every drift is a missed or wasted resize. The walk must
   * also stay live: `stretchH` derives from the workspace width, which derives from the column sum,
   * so caching that sum freezes the cycle (see the Performance section of `walkontable/AGENTS.md`).
   *
   * @param {{ width: number, height: number }} [hider] The hider size, when the caller has just
   *                                                     computed it. Saves one column walk.
   * @returns {string}
   */ _currentLayoutSignature = /*#__PURE__*/ new WeakSet();
/**
 * @class Overlays
 */ class Overlays {
    /**
   * Flag indicating whether the table is being scrolled vertically.
   *
   * @returns {boolean}
   */ get verticalScrolling() {
        return _class_private_field_get(this, _scrollSync1).verticalScrolling;
    }
    /**
   * @param {boolean} value Whether the table is being scrolled vertically.
   */ set verticalScrolling(value) {
        _class_private_field_get(this, _scrollSync1).verticalScrolling = value;
    }
    /**
   * Flag indicating whether the table is being scrolled horizontally.
   *
   * @returns {boolean}
   */ get horizontalScrolling() {
        return _class_private_field_get(this, _scrollSync1).horizontalScrolling;
    }
    /**
   * @param {boolean} value Whether the table is being scrolled horizontally.
   */ set horizontalScrolling(value) {
        _class_private_field_get(this, _scrollSync1).horizontalScrolling = value;
    }
    /**
   * The element that scrolls the table (the trimming container or the window).
   *
   * @returns {HTMLElement | Window}
   */ get scrollableElement() {
        return _class_private_field_get(this, _scrollSync1).scrollableElement;
    }
    /**
   * Whether the scrolling element was resolved while the table generated no boxes, so the answer was
   * taken against nothing and a later draw still has to settle it.
   *
   * Covers that answer only, not the sizes measured in the same state. Goes false once a pass settles
   * it, or once a pass gives up because the answer stopped changing.
   *
   * @returns {boolean}
   */ get isScrollableElementProvisional() {
        return _class_private_field_get(this, _scrollSync1).isScrollableElementProvisional;
    }
    /**
   * Get the list of references to all overlays.
   *
   * @param {boolean} [includeMaster = false] If set to `true`, the list will contain the master table as the last
   * element.
   * @returns {(TopOverlay|BottomOverlay|InlineStartOverlay|InlineEndOverlay|TopInlineStartCornerOverlay|
   * BottomInlineStartCornerOverlay|TopInlineEndCornerOverlay|BottomInlineEndCornerOverlay)[]}
   */ getOverlays(includeMaster = false) {
        const overlays = [
            ..._class_private_field_get(this, _overlays)
        ];
        if (includeMaster) {
            overlays.push(this.wtTable);
        }
        return overlays;
    }
    /**
   * Prepare overlays based on user settings.
   *
   * @private
   */ initOverlays() {
        // Each overlay gets a fresh dependency set from the shared factory (all fields are stable refs,
        // so the objects are independent but equivalent).
        const makeDeps = _class_private_field_get(this, _deps).makeOverlayDeps;
        // TODO refactoring, conceive about using generic collection of overlays.
        this.topOverlay = new _index.TopOverlay(makeDeps());
        this.bottomOverlay = new _index.BottomOverlay(makeDeps());
        this.inlineStartOverlay = new _index.InlineStartOverlay(makeDeps());
        // TODO discuss, the controversial here would be removing the lazy creation mechanism for corners.
        // TODO cond. Has no any visual impact. They're initially hidden in same way like left, top, and bottom overlays.
        this.topInlineStartCornerOverlay = new _index.TopInlineStartCornerOverlay(makeDeps(), this.topOverlay, this.inlineStartOverlay);
        this.bottomInlineStartCornerOverlay = new _index.BottomInlineStartCornerOverlay(makeDeps(), this.bottomOverlay, this.inlineStartOverlay);
        // Each constructor appends its clone to the wrapper, so the end overlays are built after the start
        // ones: the DOM order of the five clones that existed before `fixedColumnsEnd` stays where it was.
        this.inlineEndOverlay = new _index.InlineEndOverlay(makeDeps());
        this.topInlineEndCornerOverlay = new _index.TopInlineEndCornerOverlay(makeDeps(), this.topOverlay, this.inlineEndOverlay);
        this.bottomInlineEndCornerOverlay = new _index.BottomInlineEndCornerOverlay(makeDeps(), this.bottomOverlay, this.inlineEndOverlay);
        // The list follows the construction order, which is the DOM order of the clones in the wrapper. The
        // overlays that existed before the end ones keep their places, so a caller that reads the list by
        // position still finds them where it always did.
        _class_private_field_set(this, _overlays, [
            this.topOverlay,
            this.bottomOverlay,
            this.inlineStartOverlay,
            this.topInlineStartCornerOverlay,
            this.bottomInlineStartCornerOverlay,
            this.inlineEndOverlay,
            this.topInlineEndCornerOverlay,
            this.bottomInlineEndCornerOverlay
        ]);
    }
    /**
   * Runs logic for the overlays before the table is drawn.
   */ beforeDraw() {
        _class_private_field_set(this, _drawing, true);
        // Before anything measures: drops the sizes a previous draw took while the table had no settled
        // layout, so this draw re-measures them and resizes from the results. Not on a fast draw – it
        // re-renders nothing, so it cannot re-measure the row heights this drops, and taking the reset
        // there would leave them dropped. The mark stays pending until `afterDraw` sees a draw that
        // actually rendered the band (a `skipRender` hook cancels one that got this far), so the drop is
        // simply retaken on the next draw that can re-measure.
        if (!this.isScrollDrivenDraw) {
            // An axis owner can move without a settings change (a page rule that clips the root, a
            // `width` that becomes definite). `adjustElementsSize` re-resolves the owners too, but only on
            // a draw that moved the overlays or resized the spreader, and a removed clip changes neither –
            // the overlay then keeps the element while `MasterTable#alignOverlaysWithTrimmingContainer`
            // resolves the window for the same draw. Before `beginDrawLayout`, which reads the owners
            // through the viewport predicates.
            _class_private_method_get(this, _refreshAxisOwners, refreshAxisOwners).call(this);
            // Re-pick the scrolling elements against the owners just resolved, BEFORE this draw builds its
            // calculators. `Overlays#afterDraw` runs this too, and has to: only there is a provisional
            // layout settled, and this call skips a provisional answer. But a rebind that happens only
            // there is one draw late — the calculators have already read the offset off the element the
            // owner moved AWAY from, so the band drawn is the one the old scroller was scrolled to and it
            // stays on screen until something else redraws (measured: an owner moved from the holder to
            // the window left the master on the scrolled band with every input already reporting 0).
            // Idempotent: it compares the owners against the bound ones and returns when they agree.
            _class_private_field_get(this, _scrollSync1).resyncScrollableElementsWithOwners();
            _class_private_field_get(this, _scrollSync1).resetSizesMeasuredBeforeLayoutSettled();
        }
        _class_private_field_get(this, _scrollSync1).setRenderingStateChanged(_class_private_field_get(this, _overlays).reduce((acc, overlay)=>{
            return overlay.hasRenderingStateChanged() || acc;
        }, false));
        _class_private_field_get(this, _overlays).forEach((overlay)=>overlay.updateStateOfRendering('before'));
    }
    /**
   * Runs logic for the overlays after the table is drawn.
   *
   * A fast draw never runs `alignOverlaysWithTrimmingContainer`, so the holder still carries the
   * `overflow: visible` it was born with and the trimming container is whatever the last full draw
   * left – a layout resolution taken from it would read a table that nothing has aligned yet. No such
   * draw can currently precede the first full one (`refreshAll()` returns while `drawn` is false, and
   * a table built outside the layout stays undrawn until it joins it), so the gate protects the
   * settle test in `ScrollSync#resolveProvisionalLayout` from a state it never has to judge.
   *
   * @param {boolean} cellsRendered Whether this draw rendered the cell band. `false` for a fast
   *                                (scroll) draw and for a draw whose `beforeDraw` hook set
   *                                `skipRender`. Only a draw that rendered the band re-measured the
   *                                sizes the reset on the way in dropped, so only it may spend the
   *                                mark – otherwise the drop is retaken on the next draw.
   */ afterDraw(cellsRendered) {
        this.syncScrollWithMaster();
        _class_private_field_get(this, _overlays).forEach((overlay)=>{
            const hasRenderingStateChanged = overlay.hasRenderingStateChanged();
            overlay.updateStateOfRendering('after');
            if (hasRenderingStateChanged && !overlay.needFullRender) {
                overlay.reset();
            }
        });
        if (cellsRendered) {
            _class_private_field_get(this, _scrollSync1).confirmSizesRemeasured();
        }
        this.syncInlineEndFreezeLine();
        // Runs after the overlays refreshed their trimming containers and the holder got its final
        // overflow, so a table born outside the layout can settle on the scrollable element and the sizes
        // it would have had if it had been rendered from the start. It cannot run in `beforeDraw`: both
        // are still stale there, so the scrollable element would settle on the window again. A fast draw
        // is stale in the same way – it never aligns the overlays – so it must not resolve anything
        // either; the flag survives to the next full draw.
        if (!this.isScrollDrivenDraw) {
            _class_private_field_get(this, _scrollSync1).resolveProvisionalLayout();
            // After the provisional pass, so a table that just settled is not rebound twice and keeps the
            // size drop that pass schedules.
            _class_private_field_get(this, _scrollSync1).resyncScrollableElementsWithOwners();
        }
        _class_private_field_set(this, _drawing, false);
        // The clones have their final sizes now. A scroll draw changes none of the sizes the proxies read,
        // unless it resized the overlays (the postponed resize after a scroll), which marks them stale.
        if (!this.isScrollDrivenDraw || _class_private_field_get(this, _scrollbarProxiesStale)) {
            _class_private_field_set(this, _scrollbarProxiesStale, false);
            _class_private_field_get(this, _scrollbarProxies1).update();
        }
    }
    /**
   * Whether the element is a scrollbar proxy, so a press on it counts as a press on the scrollbar.
   *
   * @param {EventTarget | null} element The element to test.
   * @returns {boolean}
   */ isScrollbarProxy(element) {
        return _class_private_field_get(this, _scrollbarProxies1).isProxy(element);
    }
    /**
   * Refresh and redraw table.
   */ refreshAll() {
        if (!this.wot.drawn) {
            return;
        }
        if (!this.wtTable.holder.parentNode) {
            // Walkontable was detached from DOM, but this handler was not removed
            this.destroy();
            return;
        }
        this.wot.draw(true);
        _class_private_field_get(this, _scrollSync1).fireScrollCallbacksAndReset();
    }
    /**
   * Re-binds the listeners that depend on the scrollable elements, leaving the ones on the document
   * and the window bound.
   */ registerScrollableElementListeners() {
        _class_private_field_get(this, _nativeScrollInput1).registerScrollableElementListeners();
    }
    /**
   * Register all necessary event listeners.
   */ registerListeners() {
        _class_private_field_get(this, _nativeScrollInput1).registerListeners();
        // An overlay scrollbar comes on screen when the pointer nears it, so the strip it needs has to be
        // driven by pointer position. Passive, and the handler reads no DOM - the scrollport rect it
        // compares against is cached and only re-read on scroll or resize.
        this.eventManager.addEventListener(_class_private_field_get(this, _deps).rootWindow, 'pointermove', (event)=>{
            _class_private_field_get(this, _scrollbarVisibility1).notifyPointerMoved(event.clientX, event.clientY, this.wtSettings.getSetting('rtlMode'));
        }, {
            passive: true
        });
        // Nothing can hold a band open once the pointer is gone. Releasing a pin needs a move that says
        // "no longer near", and once the pointer leaves the window no more moves arrive - so without this
        // the strip stayed painted for as long as the page was open.
        this.eventManager.addEventListener(_class_private_field_get(this, _deps).rootDocument.documentElement, 'pointerleave', ()=>_class_private_field_get(this, _scrollbarVisibility1).notifyPointerLeft(), {
            passive: true
        });
        // The cached scrollport rect is in viewport coordinates, so scrolling the PAGE moves the grid
        // without any of the grid's own scroll offsets changing. Left alone, a pointer beside the real
        // scrollbar then read as "not near" and the band closed under a drawn thumb, or one sitting
        // mid-grid fell inside the stale edge zone and pinned it open. Only drops the cache; no reads.
        this.eventManager.addEventListener(_class_private_field_get(this, _deps).rootWindow, 'scroll', ()=>_class_private_field_get(this, _scrollbarVisibility1).notifyResized(), {
            passive: true,
            capture: true
        });
        // A press inside an open band must do nothing: no selection, no deselect, no menu. It is caught by
        // coordinate on the way down rather than by target, because the band does not hit-test - the point
        // is answered by whatever the band is painted over, which is a different element in every part of
        // the strip.
        _scrollbarClearance.BAND_SWALLOWED_EVENTS.forEach((eventName)=>{
            this.eventManager.addEventListener(this.wtTable.holder, eventName, (event)=>_class_private_method_get(this, _swallowBandPress, swallowBandPress).call(this, event), {
                capture: true
            });
        });
    }
    /**
   * Whether an overlay scrollbar is currently on screen, and so whether the frozen overlays should be
   * leaving a clearance strip for it (#10370).
   *
   * @returns {ScrollbarBandsOpen}
   */ isScrollbarVisible() {
        // The clip and the band switch on the same flag, so the two can never disagree - either half-
        // switched state is visible (a seam down the strip, or a column header cut short). See
        // `ScrollbarVisibility`.
        const visible = _class_private_field_get(this, _scrollbarVisibility1).visible;
        return {
            bottom: visible.horizontal,
            inlineEnd: visible.vertical
        };
    }
    /**
   * Reports a scroll to the scrollbar-visibility tracker: scrolling is what puts an overlay scrollbar
   * on screen, alongside the pointer nearing it.
   */ notifyScrolledForScrollbarVisibility() {
        // Nothing downstream can produce a band on a classic-scrollbar system, so a scroll there should not
        // flip state, schedule a timer per axis and run two no-op refresh passes. `getScrollbarWidth`
        // caches after its first call, so this costs a lookup on a path that fires on every scroll.
        if (_class_private_field_get(this, _deps).geometryReader.getScrollbarWidth(_class_private_field_get(this, _deps).rootDocument) !== 0) {
            return;
        }
        _class_private_field_get(this, _scrollbarVisibility1).notifyScrolled();
    }
    /**
   * Scrolls the vertical axis by a delta, on whatever owns that axis: the top overlay's scrolling
   * element — the holder (or a scrollable ancestor) when an element owns the axis, the window when
   * the page does. Reports whether the position moved, which is what the wheel listener uses to
   * decide whether it consumed the event.
   *
   * Driving the axis owner rather than the single `scrollableElement` matters in split mode, where
   * that element is the holder while the window owns the vertical axis: a wheel that moved the
   * holder's `scrollLeft` was canceled, and the window-owned vertical part went with it — the
   * columns moved, the page did not. Scrolling the window from here consumes both axes at once.
   *
   * @param {number} delta Relative value to scroll.
   * @returns {boolean}
   */ scrollVertically(delta) {
        return _class_private_method_get(this, _scrollAxisOwnerBy, scrollAxisOwnerBy).call(this, this.topOverlay.mainTableScrollableElement, 'y', delta);
    }
    /**
   * Scrolls the horizontal axis by a delta, on whatever owns that axis (the inline-start overlay's
   * scrolling element). See `scrollVertically`.
   *
   * @param {number} delta Relative value to scroll.
   * @returns {boolean}
   */ scrollHorizontally(delta) {
        return _class_private_method_get(this, _scrollAxisOwnerBy, scrollAxisOwnerBy).call(this, this.inlineStartOverlay.mainTableScrollableElement, 'x', delta);
    }
    /**
   * Synchronize scroll position between master table and overlay table.
   *
   * @private
   */ syncScrollPositions() {
        _class_private_field_get(this, _scrollSync1).syncScrollPositions();
    }
    /**
   * Toggles `INLINE_END_FREEZE_LINE_SHARED_CLASS` on the three inline-end clone roots: set while the row
   * header draws the freeze line, cleared while the clones' own first-cell border does. The state depends
   * on the settings only, never on the scroll position, so it runs after every draw; a root is written
   * only on a change.
   */ syncInlineEndFreezeLine() {
        const { inlineEndOverlay } = this;
        if (!inlineEndOverlay.needFullRender || !inlineEndOverlay.clone) {
            return;
        }
        const shared = inlineEndOverlay.isFreezeLineShared();
        [
            inlineEndOverlay,
            this.topInlineEndCornerOverlay,
            this.bottomInlineEndCornerOverlay
        ].forEach((overlay)=>{
            if (!overlay.needFullRender || !overlay.clone || _class_private_field_get(this, _freezeLineShared).get(overlay) === shared) {
                return;
            }
            const root = overlay.clone.wtTable.holder.parentNode;
            if ((0, _element.isHTMLElement)(root)) {
                root.classList.toggle(_constants.INLINE_END_FREEZE_LINE_SHARED_CLASS, shared);
                _class_private_field_get(this, _freezeLineShared).set(overlay, shared);
            }
        });
    }
    /**
   * Returns the offset the engine last wrote to a clone holder (see `ScrollSync#getCloneScrollTarget`).
   *
   * @param {HTMLElement} holder A clone's `.wtHolder` element.
   * @returns {object}
   */ getCloneScrollTarget(holder) {
        return _class_private_field_get(this, _scrollSync1).getCloneScrollTarget(holder);
    }
    /**
   * Records what a clone holder holds after the browser clamped the engine's write (see
   * `ScrollSync#recordClampedCloneScrollTarget`).
   *
   * @param {HTMLElement} holder A clone's `.wtHolder` element.
   * @param {object} offset The offset the holder holds.
   */ recordClampedCloneScrollTarget(holder, offset) {
        _class_private_field_get(this, _scrollSync1).recordClampedCloneScrollTarget(holder, offset);
    }
    /**
   * Synchronize overlay scrollbars with the master scrollbar.
   */ syncScrollWithMaster() {
        _class_private_field_get(this, _scrollSync1).syncScrollWithMaster();
    }
    /**
   * Update the main scrollable elements for all the overlays.
   */ updateMainScrollableElements() {
        _class_private_field_get(this, _scrollSync1).updateMainScrollableElements();
    }
    /**
   *
   */ destroy() {
        _class_private_field_get(this, _postponedAdjustElementsSize).cancel();
        _class_private_field_get(this, _resizeMonitor1).destroy();
        _class_private_field_get(this, _scrollbarVisibility1).destroy();
        _class_private_field_get(this, _scrollbarProxies1).destroy();
        _class_private_field_get(this, _stickyScroll).destroy();
        this.eventManager.destroy();
        // todo, probably all below `destroy` calls has no sense. To analyze
        this.topOverlay.destroy();
        if (this.bottomOverlay.clone) {
            this.bottomOverlay.destroy();
        }
        this.inlineStartOverlay.destroy();
        this.inlineEndOverlay.destroy();
        if (this.topInlineStartCornerOverlay) {
            this.topInlineStartCornerOverlay.destroy();
        }
        if (this.bottomInlineStartCornerOverlay && this.bottomInlineStartCornerOverlay.clone) {
            this.bottomInlineStartCornerOverlay.destroy();
        }
        this.topInlineEndCornerOverlay.destroy();
        this.bottomInlineEndCornerOverlay.destroy();
        this.destroyed = true;
    }
    /**
   * Tells whether the bottom clone is taller than the height the row calculators count for the frozen bottom
   * rows. Its first row draws its own top border, the freeze line. While that row has no height of its own
   * the border is one pixel on top of the counted height, so the clone covers the bottom border of a row that
   * scrolling lined up with it. A first row with a height of its own (`rowHeights`, `minRowHeights`, a
   * resized row, a recorded content height) holds the border inside that height: the clone is as tall as
   * counted, and a lined-up row ends at its top edge with its own border in view.
   *
   * The answer is read once per draw and kept in the draw's snapshot, so every overlay decides on the same
   * one. It is read on the first ask and not with the snapshot, because the snapshot is taken before
   * `refresh()` and the clone's height is only current after the bottom overlay rendered. That overlay is
   * the first one `refresh()` renders, and it asks while it draws its own selections, so no overlay reads a
   * height from the previous draw (a `minRowHeights` or `fixedRowsBottom` change would otherwise be one
   * draw late).
   *
   * @returns {boolean}
   */ bottomCloneCoversLinedUpRow() {
        const snapshot = this.selectionVisibleRange;
        if (snapshot === null) {
            return false;
        }
        if (snapshot.bottomCloneCoversLinedUpRow === null) {
            snapshot.bottomCloneCoversLinedUpRow = _class_private_method_get(this, _isBottomCloneTallerThanCountedRows, isBottomCloneTallerThanCountedRows).call(this);
        }
        return snapshot.bottomCloneCoversLinedUpRow;
    }
    /**
   * @param {boolean} [fastDraw=false] When `true`, try to refresh only the positions of borders without rerendering
   *                                   the data. It will only work if Table.draw() does not force
   *                                   rendering anyway.
   */ refresh(fastDraw = false) {
        // `isScrollDrivenDraw` guards both decisions below: the scroll-direction flags can still be set
        // during a `forceFullRender` (an `afterScroll` hook may trigger `hot.render()` before the flags are
        // reset), and a full render enters as `draw(false)` (so `isScrollDrivenDraw` is `false`), which must
        // fully re-render and size the overlays rather than treat this as a scroll.
        const isScrollTriggered = this.isScrollDrivenDraw && (this.verticalScrolling || this.horizontalScrolling);
        // On a pure vertical scroll the bottom overlay (and its corners) render the same fixed rows, so a full
        // re-render is wasted work and forces an expensive style/layout/paint of the clone subtree on every
        // scroll frame. Reposition them (fast draw) instead. Any horizontal scroll changes the visible columns,
        // and a non-scroll redraw (data, settings, resize) is not scroll-driven, so those paths still trigger a
        // full re-render. The corners render the frozen columns only, which no scroll moves.
        const bottomCornersFastDraw = fastDraw || this.isScrollDrivenDraw && this.verticalScrolling && !this.horizontalScrolling;
        const columnsBand = _class_private_method_get(this, _readMasterColumnsBand, readMasterColumnsBand).call(this);
        const bottomFastDraw = bottomCornersFastDraw && _class_private_field_get(this, _bottomColumnsBand) !== null && _class_private_field_get(this, _bottomColumnsBand).start === columnsBand.start && _class_private_field_get(this, _bottomColumnsBand).count === columnsBand.count;
        if (isScrollTriggered) {
            _class_private_field_get(this, _postponedAdjustElementsSize).call(this);
        } else {
            this.adjustElementsSizeIfNeeded();
        }
        if (this.bottomOverlay.clone) {
            this.bottomOverlay.refresh(bottomFastDraw);
            _class_private_field_set(this, _bottomColumnsBand, this.bottomOverlay.needFullRender ? columnsBand : null);
        }
        this.inlineStartOverlay.refresh(fastDraw);
        this.inlineEndOverlay.refresh(fastDraw);
        this.topOverlay.refresh(fastDraw);
        if (this.topInlineStartCornerOverlay) {
            this.topInlineStartCornerOverlay.refresh(fastDraw);
        }
        if (this.bottomInlineStartCornerOverlay && this.bottomInlineStartCornerOverlay.clone) {
            this.bottomInlineStartCornerOverlay.refresh(bottomCornersFastDraw);
        }
        // The end corners render the same fixed rows over the same fixed end columns, like their start twins.
        this.topInlineEndCornerOverlay.refresh(fastDraw);
        this.bottomInlineEndCornerOverlay.refresh(bottomCornersFastDraw);
    }
    /**
   * Re-applies the column-header heights to the master and every header-bearing overlay after the
   * Handsontable-side render-size probe has measured content-driven header heights. The probe runs
   * after the draw completes (once the DOM is final), so the overlays first render at the provided
   * height and are corrected here to match the master - a synchronous, hook-free reconcile that
   * replaces the old mid-draw `markOversizedColumnHeaders` measurement. The frozen-overlay sync runs
   * last so a wrapped header inside the frozen region still wins, and the sizes are flushed to the DOM.
   */ refreshColumnHeaderHeights() {
        const headerBearingTables = [
            this.wot.wtTable,
            this.topOverlay.clone?.wtTable,
            this.inlineStartOverlay.clone?.wtTable,
            this.topInlineStartCornerOverlay?.clone?.wtTable,
            this.inlineEndOverlay.clone?.wtTable,
            this.topInlineEndCornerOverlay.clone?.wtTable
        ];
        headerBearingTables.forEach((table)=>{
            if (table) {
                (0, _oversizedRows.adjustColumnHeaderHeights)(table);
            }
        });
        (0, _oversizedRows.syncOversizedColumnHeadersWithFrozenOverlays)(this.wot.wtTable);
        // Through the gate, not straight to the writer. `TableView#afterRender` calls this on every draw
        // of any grid whose column header is taller than a row - which is most grids with headers - and
        // the writes above are idempotent, so on a steady grid there is nothing for a resize to do. Going
        // direct cost one full resize per draw on exactly the common case the gate exists to protect.
        this.adjustElementsSizeIfNeeded();
    }
    /**
   * Adjust overlays elements size and master table size.
   */ adjustElementsSize() {
        const written = _class_private_field_get(this, _spreaderSize1).adjustElementsSize();
        // The scrollport may have just moved or changed size, so the rect the pointer is compared against
        // has to be re-read on next use. Dropping a field, no measurement.
        _class_private_field_get(this, _scrollbarVisibility1).notifyResized();
        _class_private_method_get(this, _syncScrollbarTrackBands, syncScrollbarTrackBands).call(this);
        // Captured here rather than in the gate, for two reasons. Several paths reach this writer directly
        // and bypass the gate entirely - `markOversizedRows`, the `skipRender` path of the draw cycle (the
        // one master draw that never reaches `refresh()`), the bottom clone's draw, and
        // `refreshColumnHeaderHeights` - so recording it in the gate would leave the stored value stale
        // after any of them and cost one redundant resize on the next draw. And capturing AFTER the write
        // records the state the DOM is now in, so a write that changes a term of its own signature does
        // not re-fire on the next draw. `written` is the size just applied; passing it keeps a resizing
        // draw at two column walks rather than three.
        //
        // The layout terms still come from the draw's snapshot, which the write does not invalidate. That
        // is deliberate: refreshing it here would force a measurement inside every resize, and the terms
        // it would correct are re-resolved by `beginDrawLayout` on the next draw anyway.
        _class_private_field_set(this, _lastAppliedSignature, _class_private_method_get(this, _currentLayoutSignature, currentLayoutSignature).call(this, written));
        // A resize can change the holder's scroll range outside a full draw (the postponed resize after a
        // scroll), and the proxies' spacers must follow it. Several paths resize in the middle of a draw,
        // before the clones have their final sizes, so there the proxies are placed once, in `afterDraw`.
        if (_class_private_field_get(this, _drawing)) {
            _class_private_field_set(this, _scrollbarProxiesStale, true);
        } else {
            _class_private_field_get(this, _scrollbarProxies1).update();
        }
    }
    /**
   *
   */ applyToDOM() {
        if (!this.wtTable.isVisible()) {
            return;
        }
        this.topOverlay.applyToDOM();
        if (this.bottomOverlay.clone) {
            this.bottomOverlay.applyToDOM();
        }
        this.inlineStartOverlay.applyToDOM();
        this.inlineEndOverlay.applyToDOM();
        _class_private_field_get(this, _stickyScroll).syncOffsets();
    }
    /**
   * Whether the sticky-scroll strategy currently owns the spreaders' position (a native scrollbar
   * drag is in progress). The overlays then leave the spreader transform alone.
   *
   * @returns {boolean}
   */ isStickyScrollActive() {
        return _class_private_field_get(this, _stickyScroll).isActive();
    }
    /**
   * Whether the sticky-scroll strategy currently owns the overlay clones' spreaders too. It does not
   * in window-scroll mode, and the clone transform writes must then keep running during a drag.
   *
   * @returns {boolean}
   */ isStickyScrollOwningClones() {
        return _class_private_field_get(this, _stickyScroll).ownsCloneSpreaders();
    }
    /**
   * Get the overlay whose rendered area contains the provided element.
   *
   * This matches against each clone's spreader rather than its `TABLE`, so it also resolves the
   * elements an overlay renders beside its table — the selection borders, which are appended to the
   * spreader. `getParentOverlay` misses those and reports them as the master's.
   *
   * @param {HTMLElement} element An element to process.
   * @returns {WalkontableInstance|null}
   */ getParentOverlayByRenderedArea(element) {
        return _class_private_method_get(this, _findParentOverlay, findParentOverlay).call(this, element, spreaderHolds);
    }
    /**
   * Get the parent overlay of the provided element.
   *
   * @param {HTMLElement} element An element to process.
   * @returns {WalkontableInstance|null}
   */ getParentOverlay(element) {
        return _class_private_method_get(this, _findParentOverlay, findParentOverlay).call(this, element, tableHolds);
    }
    /**
   * Synchronize the class names between the main overlay table and the tables on the other overlays.
   *
   */ syncOverlayTableClassNames() {
        const masterTable = this.wtTable.TABLE;
        const overlays = [
            this.topOverlay,
            this.inlineStartOverlay,
            this.inlineEndOverlay,
            this.bottomOverlay,
            this.topInlineStartCornerOverlay,
            this.bottomInlineStartCornerOverlay,
            this.topInlineEndCornerOverlay,
            this.bottomInlineEndCornerOverlay
        ];
        (0, _array.arrayEach)(overlays, (elem)=>{
            if (!elem) {
                return;
            }
            if (elem.clone) {
                elem.clone.wtTable.TABLE.className = masterTable.className; // todo demeter
            }
        });
    }
    /**
   * Resize the overlay elements, but only when the geometry the engine would write differs from the
   * geometry it last wrote.
   *
   * This is the engine's own gate and the engine calls it for itself on every draw — nothing outside
   * Walkontable needs to. It is public only so `TableView#adjustElementsSize()`, which is reachable
   * as `hot.view.adjustElementsSize()` and cannot be removed, has something safe to forward to: an
   * integrator who moved the grid gets a resize if the geometry really moved, and pays nothing if it
   * did not.
   */ adjustElementsSizeIfNeeded() {
        if (this.destroyed) {
            return;
        }
        if (_class_private_method_get(this, _currentLayoutSignature, currentLayoutSignature).call(this) !== _class_private_field_get(this, _lastAppliedSignature)) {
            this.adjustElementsSize();
        }
    }
    /**
   * @param {OverlaysDeps} deps The Overlays module dependencies.
   */ constructor(deps){
        _class_private_method_init(this, _refreshAxisOwners);
        _class_private_method_init(this, _scrollbarProxyCandidates);
        _class_private_method_init(this, _scrollbarProxyInsets);
        _class_private_method_init(this, _swallowBandPress);
        _class_private_method_init(this, _scrollAxisOwnerBy);
        _class_private_method_init(this, _isBottomCloneTallerThanCountedRows);
        _class_private_method_init(this, _readMasterColumnsBand);
        _class_private_method_init(this, _refreshScrollbarClearance);
        _class_private_method_init(this, _syncScrollbarTrackBands);
        _class_private_method_init(this, _findParentOverlay);
        _class_private_method_init(this, _currentLayoutSignature);
        _class_private_field_init(this, _deps, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _nativeScrollInput1, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _spreaderSize1, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _scrollSync1, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _overlays, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _postponedAdjustElementsSize, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _lastAppliedSignature, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _stickyScroll, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _resizeMonitor1, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _scrollbarVisibility1, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _scrollbarProxies1, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _drawing, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _scrollbarProxiesStale, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _bandSizes, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _bottomColumnsBand, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _pressIsTouch, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _freezeLineShared, {
            writable: true,
            value: void 0
        });
        /**
   * The width of the scrollbar.
   *
   * @protected
   * @type {number}
   */ this.scrollbarSize = 0;
        /**
   * Flag indicating whether the overlay has been destroyed.
   *
   * @protected
   * @type {boolean}
   */ this.destroyed = false;
        /**
   * `true` while the in-progress master draw was entered as a fast/scroll draw (`draw(true)`), and
   * `false` for a full render (`draw(false)`, e.g. a `forceFullRender` from `hot.render()`). Set once
   * per master draw before the cells are rendered, and read by the draw cycle (master and its clones,
   * which reach it through the clone source) to gate the column-header render skip. It exists because
   * the `verticalScrolling`/`horizontalScrolling` flags can still be set when an `afterScroll` hook
   * synchronously triggers a `forceFullRender`, and a full render must always rebuild the headers.
   *
   * @type {boolean}
   */ this.isScrollDrivenDraw = false;
        /**
   * `true` while the in-progress master draw allows row recycling (`Viewport#allowsRowRecycling`),
   * resolved once per master draw after `beforeDraw()` refreshed the axis owners. Read by the draw
   * cycle for the row recycling and the stable cell identity handed to `shouldPaintCell`, on the
   * master and on its clones (through the clone source), so the two never disagree within a draw.
   *
   * @type {boolean}
   */ this.rowRecyclingAllowed = false;
        /**
   * The master's visible rows and columns, snapshotted by the master draw cycle right before the
   * overlays render (`snapshotSelectionVisibleRange` in `table/drawCycle.ts`). The selection handles
   * decide which overlay draws each handle from it (`selection/border/adjustHandlesOwnership.ts`),
   * and the clones render their selections before the master does, with a possible
   * `createVisibleCalculators()` in between. Reading the live range there would let the clones and the
   * master decide on different ranges, drawing a handle twice or not at all. `null` until the first
   * snapshot. `bottomCloneCoversLinedUpRow` belongs to the same draw, and is `null` until the first ask
   * (see {@link Overlays#bottomCloneCoversLinedUpRow}).
   *
   * @type {{row: AxisVisibleRange, column: AxisVisibleRange, bottomCloneCoversLinedUpRow: boolean|null}|null}
   */ this.selectionVisibleRange = null;
        _class_private_field_set(this, _overlays, []);
        _class_private_field_set(this, _postponedAdjustElementsSize, (0, _function.debounce)(this.adjustElementsSizeIfNeeded.bind(this), 200));
        _class_private_field_set(this, _lastAppliedSignature, null);
        _class_private_field_set(this, _drawing, false);
        _class_private_field_set(this, _scrollbarProxiesStale, false);
        _class_private_field_set(this, _bandSizes, {
            bottom: 0,
            inlineEnd: 0
        });
        _class_private_field_set(this, _bottomColumnsBand, null);
        _class_private_field_set(this, _pressIsTouch, false);
        _class_private_field_set(this, _freezeLineShared, new Map());
        _class_private_field_set(this, _deps, deps);
        this.wot = deps.wot;
        this.wtSettings = deps.wtSettings;
        this.wtTable = deps.wtTable;
        const { rootDocument } = deps;
        // legacy support
        this.eventManager = deps.eventManager;
        // TODO refactoring: probably invalid place to this logic
        this.scrollbarSize = _class_private_field_get(this, _deps).geometryReader.getScrollbarWidth(rootDocument);
        // Built here (not as field initializers) so `eventManager` is set and each collaborator can be
        // wired via the composition context. ScrollSync is built after the sticky strategy because it
        // drives sticky activation on scroll; it owns the scrollable element and the scroll state.
        _class_private_field_set(this, _stickyScroll, new _stickyScrollStrategy.StickyScrollStrategy(_class_private_field_get(this, _deps).makeStickyScrollDeps(this)));
        _class_private_field_set(this, _resizeMonitor1, new _resizeMonitor.ResizeMonitor(_class_private_field_get(this, _deps).makeResizeMonitorDeps()));
        // Re-applies the clearance when the scrollbar comes or goes. Only clip-path and a filler's
        // visibility change, so this costs paint, never layout.
        _class_private_field_set(this, _scrollbarVisibility1, new _scrollbarVisibility.ScrollbarVisibility(_class_private_field_get(this, _deps).makeScrollbarVisibilityDeps(), ()=>_class_private_method_get(this, _refreshScrollbarClearance, refreshScrollbarClearance).call(this)));
        _class_private_field_set(this, _spreaderSize1, new _spreaderSize.SpreaderSize(_class_private_field_get(this, _deps).makeSpreaderSizeDeps()));
        // Before NativeScrollInput, so its holder scroll listener runs ahead of the engine's.
        _class_private_field_set(this, _scrollbarProxies1, new _scrollbarProxies.ScrollbarProxies(_class_private_field_get(this, _deps).makeScrollbarProxiesDeps(()=>_class_private_method_get(this, _scrollbarProxyCandidates, scrollbarProxyCandidates).call(this), ()=>_class_private_method_get(this, _scrollbarProxyInsets, scrollbarProxyInsets).call(this))));
        _class_private_field_set(this, _scrollSync1, new _scrollSync.ScrollSync(_class_private_field_get(this, _deps).makeScrollSyncDeps(this, _class_private_field_get(this, _stickyScroll))));
        _class_private_field_set(this, _nativeScrollInput1, new _nativeScrollInput.NativeScrollInput(_class_private_field_get(this, _deps).makeNativeScrollInputDeps(this, _class_private_field_get(this, _stickyScroll), _class_private_field_get(this, _resizeMonitor1))));
        this.initOverlays();
        _class_private_field_get(this, _scrollSync1).cacheScrollCallbackPositions();
        this.destroyed = false;
        this.registerListeners();
    }
}
function refreshAxisOwners() {
    this.topOverlay.updateTrimmingContainer();
    this.inlineStartOverlay.updateTrimmingContainer();
    // Idle until `fixedColumnsEnd` is set: the owner is re-resolved before the first draw that renders it
    // (`InlineEndOverlay#adjustElementsSize`), so a grid without end columns pays no style read for it.
    if (this.inlineEndOverlay.shouldBeRendered()) {
        this.inlineEndOverlay.updateTrimmingContainer();
    }
    this.bottomOverlay.updateTrimmingContainer();
}
function scrollbarProxyCandidates() {
    const holder = this.wtTable.holder;
    const renders = (overlay)=>!!overlay.clone && overlay.needFullRender;
    const ownsVertical = this.topOverlay.mainTableScrollableElement === holder;
    const ownsHorizontal = this.inlineStartOverlay.mainTableScrollableElement === holder;
    return {
        vertical: ownsVertical && (renders(this.topOverlay) || renders(this.bottomOverlay)),
        horizontal: ownsHorizontal && (renders(this.inlineStartOverlay) || renders(this.inlineEndOverlay)),
        framed: ownsVertical || ownsHorizontal
    };
}
function scrollbarProxyInsets() {
    const { geometryReader } = _class_private_field_get(this, _deps);
    const measure = (overlay, size)=>overlay.clone && overlay.needFullRender ? geometryReader[size](overlay.clone.wtTable.TABLE) : 0;
    return {
        top: measure(this.topOverlay, 'outerHeight'),
        bottom: measure(this.bottomOverlay, 'outerHeight'),
        start: measure(this.inlineStartOverlay, 'outerWidth'),
        end: measure(this.inlineEndOverlay, 'outerWidth')
    };
}
function swallowBandPress(event) {
    const { bottom, inlineEnd } = _class_private_field_get(this, _bandSizes);
    // A tap is how you scroll on a touchscreen, not how you grab a thumb. `canGrabScrollbar` answers
    // "does this machine have a mouse *somewhere*", which is the right question for drawing the band
    // and the wrong one for swallowing a press: on a hybrid device (touchscreen laptop, tablet with a
    // trackpad) it is true, so without this the band ate finger taps in the bottom strip - the exact
    // "scroll, then tap a cell near the edge" failure the touch-only exclusion was written to prevent.
    //
    // Only `pointerdown` carries a `pointerType`; the `mousedown`/`click`/`dblclick` that follow a tap
    // are compatibility events indistinguishable from real mouse ones. So the answer is recorded at the
    // press that starts the gesture and read by the rest of it.
    //
    // Every press re-records it, which is what keeps it from going stale: a mouse press sets it back to
    // false before anything downstream reads it. Clearing it on `click` instead - to bound the same
    // staleness - broke the double-tap, because `dblclick` arrives AFTER the `click` that would have
    // cleared it and is the event that opens the editor: the tap selected the cell and nothing opened.
    if (event.type === 'pointerdown') {
        _class_private_field_set(this, _pressIsTouch, event.pointerType === 'touch');
    }
    if (_class_private_field_get(this, _pressIsTouch)) {
        return;
    }
    if (bottom === 0 && inlineEnd === 0) {
        return;
    }
    // The selection's own controls are drawn in this strip too - the autofill corner most of all, on
    // any selection that reaches the grid's edge. The band is painted over them so the track reads as
    // one clean line, but painting over a control must not disarm it: swallowing here left the fill
    // handle dead for as long as the track showed. A press that really landed on one is the user
    // reaching for that control, not for the scrollbar, so it goes through.
    const target = event.target;
    if (target && typeof target.closest === 'function' && target.closest('.wtBorder')) {
        return;
    }
    const rect = _class_private_field_get(this, _deps).geometryReader.getBoundingClientRect(this.wtTable.holder);
    const rtl = this.wtSettings.getSetting('rtlMode');
    if ((0, _scrollbarClearance.isPointInScrollbarBand)(rect, bottom, inlineEnd, rtl, event.clientX, event.clientY)) {
        event.stopPropagation();
        event.preventDefault();
    }
}
function scrollAxisOwnerBy(owner, axis, delta) {
    if ((0, _element.isHTMLElement)(owner)) {
        const property = axis === 'x' ? 'scrollLeft' : 'scrollTop';
        const previous = owner[property];
        owner[property] += delta;
        return previous !== owner[property];
    }
    const { rootWindow } = _class_private_field_get(this, _deps);
    const read = ()=>axis === 'x' ? rootWindow.scrollX : rootWindow.scrollY;
    const previous = read();
    rootWindow.scrollBy({
        left: axis === 'x' ? delta : 0,
        top: axis === 'y' ? delta : 0,
        behavior: 'instant'
    });
    return previous !== read();
}
function isBottomCloneTallerThanCountedRows() {
    const fixedRowsBottom = this.wtSettings.getSetting('fixedRowsBottom');
    const cloneTable = this.bottomOverlay?.clone?.wtTable.TABLE;
    if (fixedRowsBottom === 0 || !cloneTable) {
        return false;
    }
    const totalRows = this.wtSettings.getSetting('totalRows') ?? 0;
    const countedHeight = this.wot.wtViewport.sumRowHeights(totalRows - fixedRowsBottom, totalRows);
    // Half a pixel, not zero: below 100% zoom the two heights differ by a fraction of a pixel anyway.
    return _class_private_field_get(this, _deps).geometryReader.outerHeight(cloneTable) - countedHeight > 0.5;
}
function readMasterColumnsBand() {
    return {
        start: this.wtTable.getFirstRenderedColumn(),
        count: this.wtTable.getRenderedColumnsCount()
    };
}
function refreshScrollbarClearance() {
    const open = this.isScrollbarVisible();
    // The bands have to come and go on this signal, not wait for the next draw - a scroll may not
    // trigger one, and the scrollbar is already on screen by then.
    _class_private_method_get(this, _syncScrollbarTrackBands, syncScrollbarTrackBands).call(this);
    _class_private_field_get(this, _overlays).forEach((overlay)=>{
        overlay.refreshScrollbarClearance(open);
    });
}
function syncScrollbarTrackBands() {
    const { geometryReader, rootDocument } = _class_private_field_get(this, _deps);
    const wtViewport = this.wot.wtViewport;
    const holder = this.wtTable.holder;
    // Only when the holder is the scroller. With page-level scrolling the scrollbar belongs to the
    // window, nowhere near this holder, so a band in here would carve a strip out of nothing.
    // Also off on a touch-only device: nothing there can grab a thumb, and the band would swallow the
    // press that becomes a tap - see `canGrabScrollbar`.
    const holderScrolls = this.scrollableElement === holder && (0, _scrollbarClearance.canGrabScrollbar)(_class_private_field_get(this, _deps).rootWindow);
    const scrollbarWidth = geometryReader.getScrollbarWidth(rootDocument);
    // Only where an overlay is actually clipped out of the strip. The band exists to fill in for the
    // frozen content that stops short of the scrollbar; along an edge no overlay reaches, there is
    // nothing to fill in for, and drawing one paints a gray strip over live cells and swallows the
    // presses there - which is what a grid with no frozen rows or columns used to get.
    const covers = (edge)=>_class_private_field_get(this, _overlays).some((overlay)=>overlay.coversScrollbarEdge(edge));
    const bottom = holderScrolls && covers('bottom') ? (0, _scrollbarClearance.axisScrollbarClearance)(geometryReader, holder, scrollbarWidth, wtViewport.hasHorizontalScroll(), 'horizontal') : 0;
    const inlineEnd = holderScrolls && covers('inlineEnd') ? (0, _scrollbarClearance.axisScrollbarClearance)(geometryReader, holder, scrollbarWidth, wtViewport.hasVerticalScroll(), 'vertical') : 0;
    const open = this.isScrollbarVisible();
    // Only an open band can swallow a press; a closed edge is ordinary grid again.
    _class_private_field_set(this, _bandSizes, {
        bottom: open.bottom ? bottom : 0,
        inlineEnd: open.inlineEnd ? inlineEnd : 0
    });
    if (bottom === 0 && inlineEnd === 0) {
        (0, _scrollbarClearance.syncScrollbarTrackBands)(holder, {
            bottom: 0,
            inlineEnd: 0,
            scrollportWidth: 0,
            scrollportHeight: 0
        }, {
            bottom: false,
            inlineEnd: false
        });
        return;
    }
    (0, _scrollbarClearance.syncScrollbarTrackBands)(holder, {
        bottom,
        inlineEnd,
        scrollportWidth: geometryReader.clientWidth(holder),
        scrollportHeight: geometryReader.clientHeight(holder)
    }, open);
}
function findParentOverlay(element, isHeldBy) {
    if (!element) {
        return null;
    }
    const overlays = _class_private_field_get(this, _overlays);
    for(let index = 0; index < overlays.length; index++){
        const overlay = overlays[index];
        if (overlay.needFullRender && overlay.clone && isHeldBy(overlay.clone.wtTable, element)) {
            return overlay.clone;
        }
    }
    return null;
}
function currentLayoutSignature(hider = _class_private_field_get(this, _spreaderSize1).getProposedHiderSize()) {
    const wtViewport = this.wot.wtViewport;
    const layout = wtViewport.getLayout();
    const { wtSettings } = _class_private_field_get(this, _deps);
    const fixedRowsTop = wtSettings.getSetting('fixedRowsTop');
    const fixedRowsBottom = wtSettings.getSetting('fixedRowsBottom');
    const fixedColumnsStart = wtSettings.getSetting('fixedColumnsStart');
    const fixedColumnsEnd = wtSettings.getSetting('fixedColumnsEnd');
    const totalRows = wtSettings.getSetting('totalRows');
    const totalColumns = wtSettings.getSetting('totalColumns');
    return [
        // What the write would produce.
        hider.width,
        hider.height,
        // The box the overlays are sized against, and the scrollbars that box implies.
        layout.workspaceWidth,
        layout.workspaceHeight,
        layout.hasVerticalScroll,
        layout.hasHorizontalScroll,
        layout.scrollbarWidth,
        layout.scrollbarHeight,
        layout.rowHeaderWidth,
        layout.columnHeaderHeight,
        layout.scrollMode,
        layout.isRtl,
        // Which clones render. Read from the settings rather than each overlay's `needFullRender`,
        // which `updateStateOfRendering('before')` has already half-advanced by the time a draw
        // reaches here.
        wtSettings.getSetting('shouldRenderTopOverlay'),
        wtSettings.getSetting('shouldRenderInlineStartOverlay'),
        wtSettings.getSetting('shouldRenderBottomOverlay'),
        wtSettings.getSetting('shouldRenderInlineEndOverlay'),
        // How deep the frozen regions reach. A move can change these while both totals stay equal,
        // because a sum does not care about order.
        fixedRowsTop,
        fixedRowsBottom,
        fixedColumnsStart,
        fixedColumnsEnd,
        this.topOverlay.sumCellSizes(0, fixedRowsTop),
        this.bottomOverlay.sumCellSizes(totalRows - fixedRowsBottom, totalRows),
        this.inlineStartOverlay.sumCellSizes(0, fixedColumnsStart),
        this.inlineEndOverlay.sumCellSizes(totalColumns - fixedColumnsEnd, totalColumns)
    ].join('|');
}
const _default = Overlays;
