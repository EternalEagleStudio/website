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
import { getScrollableElement, isHTMLElement } from '../../../../../helpers/dom/element.mjs';
/**
 * Assembles the ScrollSync's dependencies. Most come from the engine composition context; the ones
 * that drive the owning Overlays coordinator (`refreshAll`/`registerScrollableElementListeners`/the
 * `destroyed` flag) and the sticky-scroll strategy (`tryActivate`/`syncOffsets`) come from the
 * Overlays instance and its already-built `StickyScrollStrategy` — passed as callbacks so ScrollSync
 * never imports either at runtime (only as a type), keeping the scroll slice free of an overlay cycle.
 *
 * @param {EngineContext} ctx The engine composition context.
 * @param {Overlays} overlays The owning Overlays coordinator.
 * @param {StickyScrollStrategy} stickyScroll The overlays' sticky-scroll strategy.
 * @returns {object} The ScrollSync dependency set.
 */ export function createScrollSyncDeps(ctx, overlays, stickyScroll) {
    return {
        wtSettings: ctx.wtSettings,
        rootWindow: ctx.rootWindow,
        geometryReader: ctx.geometryReader,
        wtTable: ctx.getWtTable(),
        getWtViewport: ctx.getWtViewport,
        // Resolve the overlays off the owning coordinator (its own fields set by `initOverlays`), not via
        // `ctx.getTopOverlay` (which reads `wot.wtOverlays`): `cacheScrollCallbackPositions` runs inside
        // the Overlays constructor, before `wot.wtOverlays` is assigned. Matches the original direct
        // `this.topOverlay` access.
        getTopOverlay: ()=>overlays.topOverlay,
        getInlineStartOverlay: ()=>overlays.inlineStartOverlay,
        getInlineEndOverlay: ()=>overlays.inlineEndOverlay,
        getBottomOverlay: ()=>overlays.bottomOverlay,
        getDestroyed: ()=>overlays.destroyed,
        refreshAll: ()=>overlays.refreshAll(),
        registerScrollableElementListeners: ()=>overlays.registerScrollableElementListeners(),
        tryActivateStickyScroll: (verticalScrolling, horizontalScrolling)=>stickyScroll.tryActivate(verticalScrolling, horizontalScrolling),
        syncStickyScrollOffsets: ()=>stickyScroll.syncOffsets()
    };
}
/**
 * Reads the horizontal scroll offset of the element that scrolls an axis. Scroll positions are cheap
 * reads and are taken directly (see `walkontable-dev`). Signed, so an RTL holder keeps its negative
 * `scrollLeft` when it is mirrored onto the clones.
 *
 * The element test is `isHTMLElement`, not `instanceof`: a grid whose DOM is in an iframe driven from
 * the parent realm holds nodes built by another realm's constructor, and `instanceof HTMLElement`
 * is false for every one of them. The window offset comes from the injected `rootWindow` for the
 * same reason — `instanceof Window` misses a cross-realm window just as surely, and a helper that
 * fell through to `0` reported "not scrolling" on every frame, so the clones never followed.
 *
 * @param {HTMLElement | Window} element The scrolling element or the window.
 * @param {Window} rootWindow The grid's own window.
 * @returns {number}
 */ function readScrollLeft(element, rootWindow) {
    return isHTMLElement(element) ? element.scrollLeft : rootWindow.scrollX;
}
/**
 * Reads the vertical scroll offset of the element that scrolls an axis. Cross-realm safe, for the
 * reasons given on `readScrollLeft`.
 *
 * @param {HTMLElement | Window} element The scrolling element or the window.
 * @param {Window} rootWindow The grid's own window.
 * @returns {number}
 */ function readScrollTop(element, rootWindow) {
    return isHTMLElement(element) ? element.scrollTop : rootWindow.scrollY;
}
var _deps = /*#__PURE__*/ new WeakMap(), /**
   * The element that scrolls the table (the trimming container or the window).
   *
   * @type {HTMLElement | Window}
   */ _scrollableElement = /*#__PURE__*/ new WeakMap(), /**
   * Whether `#scrollableElement` was resolved while the table generated no boxes, which makes it an
   * answer taken against nothing.
   *
   * Cleared by the first resolution pass that settles it, and also by a pass that gives up because the
   * answer stopped changing – the two helpers behind it can disagree permanently. Covers the scrolling
   * element only; the sizes measured in that state are tracked separately, by
   * `#sizesMeasuredBeforeLayoutSettled`.
   *
   * @type {boolean}
   */ _isScrollableElementProvisional = /*#__PURE__*/ new WeakMap(), /**
   * The scrolling element the last non-settling resolution pass computed, so a pass that computes the
   * same answer again can stop retrying.
   *
   * @type {HTMLElement | Window | null}
   */ _lastProvisionalScrollableElement = /*#__PURE__*/ new WeakMap(), /**
   * The axis owners (`Overlay#trimmingContainer` of the top and inline-start overlays) the scrolling
   * elements and listeners were last bound against, or `null` before the first full draw recorded
   * them. See `resyncScrollableElementsWithOwners`.
   *
   * @type {{ vertical: HTMLElement | Window, horizontal: HTMLElement | Window } | null}
   */ _boundOwners = /*#__PURE__*/ new WeakMap(), /**
   * Whether the sizes measured before the layout settled still have to be dropped, which the next
   * draw does on its way in. Stays set until a draw has rendered the cell band and re-measured them
   * (`confirmSizesRemeasured`), so a draw whose `skipRender` hook cancels the render cannot spend it.
   *
   * @type {boolean}
   */ _sizesMeasuredBeforeLayoutSettled = /*#__PURE__*/ new WeakMap(), /**
   * Whether a drop has run and is still waiting for a draw to re-measure what it invalidated. The
   * mark above is spent only while this is set, so a draw that renders the cells without having
   * dropped anything cannot spend it – which is what an entry-fast draw that `createCalculators`
   * escalates to a full render does: it passed the reset gate as a scroll draw and the render gate
   * as a full one.
   *
   * @type {boolean}
   */ _sizesAwaitingRemeasure = /*#__PURE__*/ new WeakMap(), /**
   * Whether a vertical scroll happened in the current frame.
   *
   * @type {boolean}
   */ _verticalScrolling = /*#__PURE__*/ new WeakMap(), /**
   * Whether a horizontal scroll happened in the current frame.
   *
   * @type {boolean}
   */ _horizontalScrolling = /*#__PURE__*/ new WeakMap(), /**
   * The last synchronized horizontal scroll offset.
   *
   * @type {number}
   */ _lastScrollX = /*#__PURE__*/ new WeakMap(), /**
   * The last synchronized vertical scroll offset.
   *
   * @type {number}
   */ _lastScrollY = /*#__PURE__*/ new WeakMap(), /**
   * Whether any overlay's rendering state changed in the current draw (drives `syncScrollWithMaster`).
   *
   * @type {boolean}
   */ _hasRenderingStateChanged = /*#__PURE__*/ new WeakMap(), _cloneScrollTargets = /*#__PURE__*/ new WeakMap(), /**
   * Cached vertical scroll position used to deduplicate `onScrollVertically` callbacks.
   *
   * @type {number | null}
   */ _lastVerticalScrollPositionForCallback = /*#__PURE__*/ new WeakMap(), /**
   * Cached horizontal scroll position used to deduplicate `onScrollHorizontally` callbacks.
   *
   * @type {number | null}
   */ _lastHorizontalScrollPositionForCallback = /*#__PURE__*/ new WeakMap(), /**
   * Writes a clone holder's `scrollTop` and records it in the ledger.
   *
   * @param {HTMLElement} holder A clone's `.wtHolder` element.
   * @param {number} top The vertical offset to write.
   */ _writeCloneScrollTop = /*#__PURE__*/ new WeakSet(), /**
   * Writes a clone holder's `scrollLeft` and records it in the ledger.
   *
   * @param {HTMLElement} holder A clone's `.wtHolder` element.
   * @param {number} left The horizontal offset to write.
   */ _writeCloneScrollLeft = /*#__PURE__*/ new WeakSet(), /**
   * Returns the holder's ledger entry, creating it on the first write.
   *
   * @param {HTMLElement} holder A clone's `.wtHolder` element.
   * @returns {CloneScrollTarget}
   */ _cloneScrollTarget = /*#__PURE__*/ new WeakSet(), /**
   * Records the axis owners the scrolling elements and listeners were last resolved against.
   */ _rememberBoundOwners = /*#__PURE__*/ new WeakSet(), /**
   * Checks whether the vertical scroll position has changed since the last `onScrollVertically`
   * callback and updates the cache. Returns `true` when the callback should fire.
   *
   * @returns {boolean}
   */ _didVerticalScrollPositionChange = /*#__PURE__*/ new WeakSet(), /**
   * Checks whether the horizontal scroll position has changed since the last `onScrollHorizontally`
   * callback and updates the cache. Returns `true` when the callback should fire.
   *
   * @returns {boolean}
   */ _didHorizontalScrollPositionChange = /*#__PURE__*/ new WeakSet(), /**
   * Resolves the scrolling element and records whether the answer is provisional.
   *
   * A table outside the layout resolves every ancestor style to an empty declaration, which reads as
   * "no ancestor clips or scrolls" and hands the whole grid to the window. A provisional answer is
   * retaken on the next draw that finds the table rendered (see `Overlays#afterDraw`).
   *
   * Re-arming the flag starts a fresh series of retries, so the answer an earlier series gave up on
   * is forgotten with it: `updateMainScrollableElements()` is public and `updateSettings` calls it
   * whenever `height` moves to or from `''`, so a grid that already gave up while it was outside the
   * layout would otherwise match its own stale answer on the first retry and give up again at once.
   *
   * @returns {HTMLElement | Window}
   */ _takeScrollableElement = /*#__PURE__*/ new WeakSet(), /**
   * Computes the element that scrolls the table: the master holder when the trimming container clips
   * overflow, otherwise the nearest scrollable ancestor of the master TABLE.
   *
   * Answers the question and nothing else. Whether the answer is provisional is recorded by the
   * callers, which is also where a provisional answer is acted on.
   *
   * @returns {HTMLElement | Window}
   */ _computeScrollableElement = /*#__PURE__*/ new WeakSet();
/**
 * Owns the scroll state shared across the overlays and the master<->clone scroll synchronization:
 * which element scrolls the table (`scrollableElement`), the per-frame scroll-direction flags, the
 * last scroll offsets, and the callback-position cache that deduplicates the `onScroll*` hooks.
 *
 * It reacts to a scroll event by mirroring the master scroll position onto the overlay clone holders
 * (`syncScrollPositions`), pushes the master scroll position onto the clones after a rendering-state
 * change (`syncScrollWithMaster`), and recomputes the scrollable element + re-binds listeners when
 * the trimming container changes (`updateMainScrollableElements`).
 *
 * Extracted from the Overlays coordinator so the scroll-position lifecycle is self-contained; the
 * coordinator keeps thin public delegates and get/set accessors for the state that its own draw
 * participation and the whitebox tests rely on.
 *
 * @class ScrollSync
 */ export class ScrollSync {
    /**
   * The element that scrolls the table.
   *
   * @returns {HTMLElement | Window}
   */ get scrollableElement() {
        return _class_private_field_get(this, _scrollableElement);
    }
    /**
   * Whether the scrollable element was resolved against a table that had no layout at that moment,
   * so the answer is provisional and has to be retaken once the table is rendered.
   *
   * @returns {boolean}
   */ get isScrollableElementProvisional() {
        return _class_private_field_get(this, _isScrollableElementProvisional);
    }
    /**
   * Whether a vertical scroll happened in the current frame.
   *
   * @returns {boolean}
   */ get verticalScrolling() {
        return _class_private_field_get(this, _verticalScrolling);
    }
    /**
   * @param {boolean} value Whether a vertical scroll happened in the current frame.
   */ set verticalScrolling(value) {
        _class_private_field_set(this, _verticalScrolling, value);
    }
    /**
   * Whether a horizontal scroll happened in the current frame.
   *
   * @returns {boolean}
   */ get horizontalScrolling() {
        return _class_private_field_get(this, _horizontalScrolling);
    }
    /**
   * @param {boolean} value Whether a horizontal scroll happened in the current frame.
   */ set horizontalScrolling(value) {
        _class_private_field_set(this, _horizontalScrolling, value);
    }
    /**
   * Records whether any overlay's rendering state changed in the current draw. Set from the
   * coordinator's `beforeDraw`; consumed (and cleared) by `syncScrollWithMaster`.
   *
   * It latches rather than overwrites. A draw can nest: the master's `beforeDraw` hook may run a
   * full draw of its own, whose `beforeDraw` fires BEFORE the outer draw's `afterDraw`. By then the
   * overlays' render state has already been advanced by the outer `beforeDraw`, so the nested one
   * sees no change and, writing `false`, wiped the flag the outer one had just raised — no draw
   * ever synced the clone, and a `fixedRowsBottom` enabled after a holder scroll came up a whole
   * scroll away from the master.
   *
   * @param {boolean} value Whether any overlay's rendering state changed.
   */ setRenderingStateChanged(value) {
        _class_private_field_set(this, _hasRenderingStateChanged, _class_private_field_get(this, _hasRenderingStateChanged) || value);
    }
    /**
   * Caches the initial vertical and horizontal scroll positions for callback deduplication.
   */ cacheScrollCallbackPositions() {
        _class_private_field_set(this, _lastVerticalScrollPositionForCallback, _class_private_field_get(this, _deps).getTopOverlay().getScrollPosition());
        _class_private_field_set(this, _lastHorizontalScrollPositionForCallback, _class_private_field_get(this, _deps).getInlineStartOverlay().getScrollPosition());
    }
    /**
   * Synchronize scroll position between master table and overlay table.
   */ syncScrollPositions() {
        if (_class_private_field_get(this, _deps).getDestroyed()) {
            return;
        }
        const topOverlay = _class_private_field_get(this, _deps).getTopOverlay();
        const inlineStartOverlay = _class_private_field_get(this, _deps).getInlineStartOverlay();
        const bottomOverlay = _class_private_field_get(this, _deps).getBottomOverlay();
        const wtViewport = _class_private_field_get(this, _deps).getWtViewport();
        const topHolder = topOverlay.clone?.wtTable.holder; // todo rethink
        const leftHolder = inlineStartOverlay.clone?.wtTable.holder; // todo rethink
        const inlineEndOverlay = _class_private_field_get(this, _deps).getInlineEndOverlay();
        // The end clone holds the same rows as the inline-start one, so it takes the same vertical offset.
        const endHolder = inlineEndOverlay.needFullRender ? inlineEndOverlay.clone?.wtTable.holder : null;
        // Each axis is read off the element that scrolls it, which the overlay pinned against that axis
        // holds: the window when it owns the axis, the master holder otherwise. Reading both off one
        // element missed the window's vertical scroll whenever the holder owned the horizontal axis
        // (`preventOverflow: 'horizontal'`, or a definite `width` with no sized `height`), so the
        // vertical scroll callbacks never fired on a page scroll.
        const scrollX = readScrollLeft(inlineStartOverlay.mainTableScrollableElement, _class_private_field_get(this, _deps).rootWindow);
        const scrollY = readScrollTop(topOverlay.mainTableScrollableElement, _class_private_field_get(this, _deps).rootWindow);
        _class_private_field_set(this, _horizontalScrolling, _class_private_field_get(this, _lastScrollX) !== scrollX);
        _class_private_field_set(this, _verticalScrolling, _class_private_field_get(this, _lastScrollY) !== scrollY);
        _class_private_field_set(this, _lastScrollX, scrollX);
        _class_private_field_set(this, _lastScrollY, scrollY);
        _class_private_field_get(this, _deps).tryActivateStickyScroll(_class_private_field_get(this, _verticalScrolling), _class_private_field_get(this, _horizontalScrolling));
        if (_class_private_field_get(this, _horizontalScrolling)) {
            if (isHTMLElement(topHolder)) {
                _class_private_method_get(this, _writeCloneScrollLeft, writeCloneScrollLeft).call(this, topHolder, scrollX);
            }
            const bottomHolder = bottomOverlay.needFullRender ? bottomOverlay.clone?.wtTable.holder : null; // todo rethink
            if (bottomHolder) {
                _class_private_method_get(this, _writeCloneScrollLeft, writeCloneScrollLeft).call(this, bottomHolder, scrollX);
            }
        }
        if (_class_private_field_get(this, _verticalScrolling)) {
            // In window-scroll mode the left overlay's row positions are driven by
            // spreader.style.top; the holder must not accumulate scroll offset.
            // Setting scrollTop to window.scrollY would be capped to the tiny
            // hider/holder size difference caused by fractional zoom rounding,
            // shifting the visible rows and misaligning them with the master table.
            const cloneScrollTop = wtViewport.isVerticallyScrollableByWindow() ? 0 : scrollY;
            if (isHTMLElement(leftHolder)) {
                _class_private_method_get(this, _writeCloneScrollTop, writeCloneScrollTop).call(this, leftHolder, cloneScrollTop);
            }
            if (isHTMLElement(endHolder)) {
                _class_private_method_get(this, _writeCloneScrollTop, writeCloneScrollTop).call(this, endHolder, cloneScrollTop);
            }
        }
        _class_private_field_get(this, _deps).refreshAll();
        _class_private_field_get(this, _deps).syncStickyScrollOffsets();
    }
    /**
   * Fires the `onScroll*` overlay hooks when the scroll position changed since they last fired, then
   * resets the per-frame scroll-direction flags. Called by the coordinator from `refreshAll`.
   */ fireScrollCallbacksAndReset() {
        if (_class_private_field_get(this, _verticalScrolling) && _class_private_method_get(this, _didVerticalScrollPositionChange, didVerticalScrollPositionChange).call(this)) {
            _class_private_field_get(this, _deps).getInlineStartOverlay().onScroll(); // todo the inlineStartOverlay.onScroll() fires hook. Why is it needed there, not in any another place?
        }
        if (_class_private_field_get(this, _horizontalScrolling) && _class_private_method_get(this, _didHorizontalScrollPositionChange, didHorizontalScrollPositionChange).call(this)) {
            _class_private_field_get(this, _deps).getTopOverlay().onScroll();
        }
        _class_private_field_set(this, _verticalScrolling, false);
        _class_private_field_set(this, _horizontalScrolling, false);
    }
    /**
   * Synchronize overlay scrollbars with the master scrollbar.
   */ syncScrollWithMaster() {
        if (!_class_private_field_get(this, _hasRenderingStateChanged)) {
            return;
        }
        const topOverlay = _class_private_field_get(this, _deps).getTopOverlay();
        const bottomOverlay = _class_private_field_get(this, _deps).getBottomOverlay();
        const inlineStartOverlay = _class_private_field_get(this, _deps).getInlineStartOverlay();
        // Per axis, as `syncScrollPositions` reads them: the horizontal offset lives on whatever scrolls
        // the horizontal axis and the vertical one on whatever scrolls the vertical axis, and in split
        // mode those are two different things. Reading both off the top overlay's element gave up here
        // whenever that element was the window, so a clone shown after a holder scroll (`fixedRowsBottom`
        // set at runtime) rendered its band a whole scroll away from the master until the next scroll.
        // An axis the window owns is skipped: a clone holder must not accumulate the page offset (see
        // `syncScrollPositions`). Cross-realm safe through `isHTMLElement`.
        const horizontalOwner = inlineStartOverlay.mainTableScrollableElement;
        const verticalOwner = topOverlay.mainTableScrollableElement;
        if (isHTMLElement(horizontalOwner)) {
            const { scrollLeft } = horizontalOwner;
            if (topOverlay.needFullRender && topOverlay.clone) {
                _class_private_method_get(this, _writeCloneScrollLeft, writeCloneScrollLeft).call(this, topOverlay.clone.wtTable.holder, scrollLeft);
            }
            if (bottomOverlay.needFullRender && bottomOverlay.clone) {
                _class_private_method_get(this, _writeCloneScrollLeft, writeCloneScrollLeft).call(this, bottomOverlay.clone.wtTable.holder, scrollLeft);
            }
        }
        if (isHTMLElement(verticalOwner) && inlineStartOverlay.needFullRender && inlineStartOverlay.clone) {
            _class_private_method_get(this, _writeCloneScrollTop, writeCloneScrollTop).call(this, inlineStartOverlay.clone.wtTable.holder, verticalOwner.scrollTop);
        }
        const inlineEndOverlay = _class_private_field_get(this, _deps).getInlineEndOverlay();
        if (isHTMLElement(verticalOwner) && inlineEndOverlay.needFullRender && inlineEndOverlay.clone) {
            _class_private_method_get(this, _writeCloneScrollTop, writeCloneScrollTop).call(this, inlineEndOverlay.clone.wtTable.holder, verticalOwner.scrollTop);
        }
        _class_private_field_set(this, _hasRenderingStateChanged, false);
    }
    /**
   * Returns the offset the engine last wrote to a clone holder, per axis. A holder never written to
   * is expected at offset zero on both axes - that is where the engine leaves a clone it does not
   * scroll.
   *
   * @param {HTMLElement} holder A clone's `.wtHolder` element.
   * @returns {CloneScrollTarget}
   */ getCloneScrollTarget(holder) {
        const target = _class_private_field_get(this, _cloneScrollTargets).get(holder);
        // A copy: the ledger entry is mutated in place on every write.
        return target ? {
            top: target.top,
            left: target.left
        } : {
            top: 0,
            left: 0
        };
    }
    /**
   * Records the offset a clone holder actually holds after the browser clamped a write of this
   * class to the holder's range.
   *
   * The engine writes the master's offset onto the clones, and during a relayout the master can sit
   * past a clone's momentary range - the browser then clamps the write while the ledger keeps the
   * value asked for. `NativeScrollInput#onCloneScroll` resolves that to no drift, and hands the
   * clamped offset back here so the next scroll event on that holder matches the ledger and returns
   * before any layout read. Only the listener calls it, and only with the value it just resolved,
   * so `ScrollSync` stays the one place a clone's expected offset is written.
   *
   * @param {HTMLElement} holder A clone's `.wtHolder` element.
   * @param {CloneScrollTarget} offset The offset the holder holds.
   */ recordClampedCloneScrollTarget(holder, offset) {
        const target = _class_private_method_get(this, _cloneScrollTarget, cloneScrollTarget).call(this, holder);
        target.top = offset.top;
        target.left = offset.left;
    }
    /**
   * Drops the sizes measured before the layout settled, if `resolveProvisionalLayout()` found any.
   *
   * Called from `Overlays#beforeDraw`, so the draw that follows re-measures the row heights it just
   * invalidated and resizes the elements from the results. Doing it the other way round – dropping
   * the sizes and then asking for a redraw – leaves the row heights dropped for good whenever that
   * redraw renders no cells.
   *
   * "Sizes" is the engine's own record of them: the oversized-row heights and the column-width
   * prefix sum. A rebuilt width cache re-asks `wtTable.getColumnWidth`, so it re-enters
   * `modifyColWidth` and `AutoColumnSize` answers from its own map – a width that plugin measured
   * while the table had no layout is not dropped by this and outlives the settle. That gap is the
   * narrow-container `AutoColumnSize` follow-up, filed separately.
   *
   * The mark is not spent here, because a draw that got this far can still render nothing: a
   * `beforeDraw` hook that sets `skipRender` (NestedRows does this, and so can any user hook) cancels
   * the cell render, and then `markOversizedRows` never runs to take the heights again. It is spent
   * by `confirmSizesRemeasured()`, from the `afterDraw` of a draw that did render the band. The drop
   * is idempotent, so repeating it on the next draw costs one invalidation.
   */ resetSizesMeasuredBeforeLayoutSettled() {
        if (!_class_private_field_get(this, _sizesMeasuredBeforeLayoutSettled)) {
            return;
        }
        _class_private_field_set(this, _sizesAwaitingRemeasure, true);
        const wtViewport = _class_private_field_get(this, _deps).getWtViewport();
        wtViewport.resetAllOversizedRows();
        wtViewport.invalidateColumnWidthCache();
    }
    /**
   * Spends the mark left by `resolveProvisionalLayout()`, once a draw has rendered the cell band and
   * therefore re-measured the sizes that `resetSizesMeasuredBeforeLayoutSettled()` dropped on its way
   * in. Called from `Overlays#afterDraw`.
   *
   * A draw that rendered the cells without having dropped anything spends nothing: the two gates read
   * different values of the same fast/full question (the reset gate reads it at draw entry, the render
   * gate after `createCalculators` could downgrade it), so an escalated scroll draw satisfies the
   * second without ever passing the first.
   */ confirmSizesRemeasured() {
        if (!_class_private_field_get(this, _sizesAwaitingRemeasure)) {
            return;
        }
        _class_private_field_set(this, _sizesAwaitingRemeasure, false);
        _class_private_field_set(this, _sizesMeasuredBeforeLayoutSettled, false);
    }
    /**
   * Settles the layout decisions and measurements of a table that was constructed while it had no
   * layout – most often a light-DOM child of a shadow host whose `<slot>` renders later, or a subtree
   * assembled before it was appended to the document. Such a table reads every ancestor style as an
   * empty declaration and measures every size against nothing, so two things are wrong at once:
   * the scrollable element resolves to the window, and the row heights and column widths describe a
   * layout the table never had.
   *
   * Runs from the `afterDraw` of a full draw, so the overlays have already refreshed their trimming
   * containers and the holder has its final overflow; in `beforeDraw`, and on a fast draw that never
   * aligned the overlays at all, both are still stale and the scrollable element would settle on the
   * window again. While the answer is still the window even though an element
   * trims the table, the layout has not settled yet and the pass is retried on the next draw – but
   * only while the answer keeps changing. `getTrimmingContainer` counts `overflow: hidden` and
   * `getScrollableElement` does not, so the two can disagree permanently, and a table in an iframe
   * driven from the parent realm does exactly that: `MasterTable#alignOverlaysWithTrimmingContainer`
   * misses it with a realm-bound `instanceof` and leaves the holder `overflow: visible`. Retrying
   * such a table forever would rebind every listener on every draw.
   *
   * Once it does settle, the sizes measured before it are marked for dropping, which the next draw
   * does on its way in (`resetSizesMeasuredBeforeLayoutSettled`). Left in place they survive until
   * something else redraws the grid, which is what made it fill short of its container and look like
   * it needed a click to finish loading (DEV-2515).
   */ resolveProvisionalLayout() {
        if (!_class_private_field_get(this, _isScrollableElementProvisional) || !_class_private_field_get(this, _deps).geometryReader.isRendered(_class_private_field_get(this, _deps).wtTable.wtRootElement)) {
            return;
        }
        const { rootWindow } = _class_private_field_get(this, _deps);
        const scrollableElement = _class_private_method_get(this, _computeScrollableElement, computeScrollableElement).call(this);
        const settles = scrollableElement !== rootWindow || _class_private_field_get(this, _deps).getTopOverlay().trimmingContainer === rootWindow;
        if (!settles) {
            // The answer is checked before anything is rebound, so a pass that cannot settle costs one
            // style read. Retry only while the answer keeps changing: a repeated answer is what a
            // permanent disagreement between the two helpers looks like, and rebinding the listeners on
            // every draw would drop every in-flight scroll event for the instance's life.
            _class_private_field_set(this, _isScrollableElementProvisional, scrollableElement !== _class_private_field_get(this, _lastProvisionalScrollableElement));
            _class_private_field_set(this, _lastProvisionalScrollableElement, scrollableElement);
            return;
        }
        this.updateMainScrollableElements();
        // The sizes are not dropped here. Dropping them after a draw leaves them dropped: the follow-up
        // is a redraw request, and a draw that re-renders nothing never re-runs `markOversizedRows`, so
        // the row heights this pass invalidated would never be taken again. The next draw drops them on
        // its way in instead, so reset, re-measure and resize run in the order the draw cycle documents.
        _class_private_field_set(this, _sizesMeasuredBeforeLayoutSettled, true);
    // No redraw is requested from here. The flag stays set until a draw consumes it, and settling
    // means the root element went from no layout to a layout, which is a size change the grid already
    // observes and redraws for. Forcing a draw from this frame instead measures a DOM whose column
    // widths have not settled: it records row heights for rows that leave the band on the next draw,
    // and those records survive – measured as 6 rendered rows and 56px of dead space where 9 rows
    // belong.
    }
    /**
   * Update the main scrollable elements for all the overlays.
   */ updateMainScrollableElements() {
        _class_private_field_get(this, _deps).getInlineStartOverlay().updateMainScrollableElement();
        _class_private_field_get(this, _deps).getTopOverlay().updateMainScrollableElement();
        if (_class_private_field_get(this, _deps).getBottomOverlay().needFullRender) {
            _class_private_field_get(this, _deps).getBottomOverlay().updateMainScrollableElement();
        }
        if (_class_private_field_get(this, _deps).getInlineEndOverlay().needFullRender) {
            _class_private_field_get(this, _deps).getInlineEndOverlay().updateMainScrollableElement();
        }
        _class_private_field_set(this, _scrollableElement, _class_private_method_get(this, _takeScrollableElement, takeScrollableElement).call(this));
        _class_private_field_get(this, _deps).registerScrollableElementListeners();
        _class_private_method_get(this, _rememberBoundOwners, rememberBoundOwners).call(this);
    }
    /**
   * Re-picks the scrolling elements when an axis owner has moved since the listeners were bound.
   *
   * The overlays refresh their owners on every full draw (`adjustElementsSize`), but the scrolling
   * elements and the listeners bound to them are refreshed only by `updateMainScrollableElements()`,
   * which core calls on a `height` change. An owner can move without that call: a `width` that
   * becomes definite hands the horizontal axis from the window to the root, and a `height` removed
   * from the page's CSS hands the vertical axis back to the window. Left as they were, the listeners
   * would watch an element that no longer scrolls the table.
   *
   * Keyed on the owners' identity, and on nothing that is re-derived: a cross-realm owner can
   * disagree with the scrolling element for the instance's life (see `AGENTS.md`), and comparing the
   * two directly would rebind every listener on every draw. A provisional answer is left to
   * `resolveProvisionalLayout`, which settles it with the sizes it has to drop.
   */ resyncScrollableElementsWithOwners() {
        if (_class_private_field_get(this, _isScrollableElementProvisional)) {
            return;
        }
        const topOwner = _class_private_field_get(this, _deps).getTopOverlay().trimmingContainer;
        const inlineStartOwner = _class_private_field_get(this, _deps).getInlineStartOverlay().trimmingContainer;
        if (_class_private_field_get(this, _boundOwners) === null) {
            // The overlays did not exist when this instance was built, so the first full draw records the
            // owners the constructor-time answers were taken against.
            _class_private_field_set(this, _boundOwners, {
                vertical: topOwner,
                horizontal: inlineStartOwner
            });
            return;
        }
        if (_class_private_field_get(this, _boundOwners).vertical === topOwner && _class_private_field_get(this, _boundOwners).horizontal === inlineStartOwner) {
            return;
        }
        this.updateMainScrollableElements();
    }
    /**
   * @param {ScrollSyncDeps} deps The ScrollSync dependencies.
   */ constructor(deps){
        _class_private_method_init(this, _writeCloneScrollTop);
        _class_private_method_init(this, _writeCloneScrollLeft);
        _class_private_method_init(this, _cloneScrollTarget);
        _class_private_method_init(this, _rememberBoundOwners);
        _class_private_method_init(this, _didVerticalScrollPositionChange);
        _class_private_method_init(this, _didHorizontalScrollPositionChange);
        _class_private_method_init(this, _takeScrollableElement);
        _class_private_method_init(this, _computeScrollableElement);
        /**
   * The ScrollSync dependencies.
   *
   * @type {ScrollSyncDeps}
   */ _class_private_field_init(this, _deps, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _scrollableElement, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _isScrollableElementProvisional, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _lastProvisionalScrollableElement, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _boundOwners, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _sizesMeasuredBeforeLayoutSettled, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _sizesAwaitingRemeasure, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _verticalScrolling, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _horizontalScrolling, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _lastScrollX, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _lastScrollY, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _hasRenderingStateChanged, {
            writable: true,
            value: void 0
        });
        /**
   * The offset last written to each clone holder, per axis. The clone holders are composited scroll
   * containers, so the browser can scroll one on its own; `NativeScrollInput#onCloneScroll` reads this
   * ledger to tell such a scroll from the engine's own writes. Every write to a clone holder in this
   * class goes through `#writeCloneScrollTop`/`#writeCloneScrollLeft` so the ledger stays complete,
   * and this class is the only writer of those offsets in the engine: the one other write,
   * `#onCloneScroll`'s correction, re-applies the ledger's own value. A new writer elsewhere would
   * make the ledger lie and its write read as a user scroll - route it through here instead.
   *
   * @type {WeakMap<HTMLElement, CloneScrollTarget>}
   */ _class_private_field_init(this, _cloneScrollTargets, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _lastVerticalScrollPositionForCallback, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _lastHorizontalScrollPositionForCallback, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _isScrollableElementProvisional, false);
        _class_private_field_set(this, _lastProvisionalScrollableElement, null);
        _class_private_field_set(this, _boundOwners, null);
        _class_private_field_set(this, _sizesMeasuredBeforeLayoutSettled, false);
        _class_private_field_set(this, _sizesAwaitingRemeasure, false);
        _class_private_field_set(this, _verticalScrolling, false);
        _class_private_field_set(this, _horizontalScrolling, false);
        _class_private_field_set(this, _hasRenderingStateChanged, false);
        _class_private_field_set(this, _cloneScrollTargets, new WeakMap());
        _class_private_field_set(this, _lastVerticalScrollPositionForCallback, null);
        _class_private_field_set(this, _lastHorizontalScrollPositionForCallback, null);
        _class_private_field_set(this, _deps, deps);
        _class_private_field_set(this, _scrollableElement, _class_private_method_get(this, _takeScrollableElement, takeScrollableElement).call(this));
        _class_private_field_set(this, _lastScrollX, _class_private_field_get(this, _deps).rootWindow.scrollX);
        _class_private_field_set(this, _lastScrollY, _class_private_field_get(this, _deps).rootWindow.scrollY);
    }
}
function writeCloneScrollTop(holder, top) {
    _class_private_method_get(this, _cloneScrollTarget, cloneScrollTarget).call(this, holder).top = top;
    holder.scrollTop = top;
}
function writeCloneScrollLeft(holder, left) {
    _class_private_method_get(this, _cloneScrollTarget, cloneScrollTarget).call(this, holder).left = left;
    holder.scrollLeft = left;
}
function cloneScrollTarget(holder) {
    let target = _class_private_field_get(this, _cloneScrollTargets).get(holder);
    if (!target) {
        target = {
            top: 0,
            left: 0
        };
        _class_private_field_get(this, _cloneScrollTargets).set(holder, target);
    }
    return target;
}
function rememberBoundOwners() {
    _class_private_field_set(this, _boundOwners, {
        vertical: _class_private_field_get(this, _deps).getTopOverlay().trimmingContainer,
        horizontal: _class_private_field_get(this, _deps).getInlineStartOverlay().trimmingContainer
    });
}
function didVerticalScrollPositionChange() {
    const current = _class_private_field_get(this, _deps).getTopOverlay().getScrollPosition();
    if (_class_private_field_get(this, _lastVerticalScrollPositionForCallback) === current) {
        return false;
    }
    _class_private_field_set(this, _lastVerticalScrollPositionForCallback, current);
    return true;
}
function didHorizontalScrollPositionChange() {
    const current = _class_private_field_get(this, _deps).getInlineStartOverlay().getScrollPosition();
    if (_class_private_field_get(this, _lastHorizontalScrollPositionForCallback) === current) {
        return false;
    }
    _class_private_field_set(this, _lastHorizontalScrollPositionForCallback, current);
    return true;
}
function takeScrollableElement() {
    const { wtTable, geometryReader } = _class_private_field_get(this, _deps);
    _class_private_field_set(this, _isScrollableElementProvisional, !geometryReader.isRendered(wtTable.wtRootElement));
    _class_private_field_set(this, _lastProvisionalScrollableElement, null);
    return _class_private_method_get(this, _computeScrollableElement, computeScrollableElement).call(this);
}
function computeScrollableElement() {
    const { wtTable, geometryReader } = _class_private_field_get(this, _deps);
    const tableParentNode = wtTable.wtRootElement.parentNode;
    // Use nodeType === 1 instead of instanceof Element so the check works across realms (iframes).
    // Falls back to getScrollableElement when there is no element parent (null or detached).
    //
    // Read per axis: the holder is the shared scrolling element as soon as the parent traps EITHER
    // axis. A root that clips only the horizontal axis computes its `overflow` shorthand to
    // `"clip visible"`, which a shorthand comparison misses; the overlays then own their axes
    // separately (`Overlay#trimmingContainer`), and this single answer stays the holder so the wheel
    // translation, the sticky scroll and the scrollbar bands keep treating the grid as one that
    // scrolls inside its box.
    const isOverflowClip = tableParentNode !== null && tableParentNode.nodeType === 1 && (()=>{
        const style = geometryReader.getComputedStyle(tableParentNode);
        const traps = (value)=>value === 'hidden' || value === 'clip';
        return traps(style.getPropertyValue('overflow-x')) || traps(style.getPropertyValue('overflow-y'));
    })();
    return isOverflowClip ? wtTable.holder : getScrollableElement(wtTable.TABLE);
}
