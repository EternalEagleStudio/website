"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "TopOverlay", {
    enumerable: true,
    get: function() {
        return TopOverlay;
    }
});
const _element = require("../../../../../helpers/dom/element");
const _browser = require("../../../../../helpers/browser");
const _topTable = /*#__PURE__*/ _interop_require_default(require("../../table/regions/topTable"));
const _base = require("./_base");
const _scrollbarClearance = require("../scrollbarClearance");
const _selection = require("../../selection");
const _constants = require("../constants");
const _errors = require("../../../../../helpers/errors");
const _spreaderOffset = require("../spreaderOffset");
const _hiderCompensation = require("../../axisSizing/hiderCompensation");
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
function _interop_require_default(obj) {
    return obj && obj.__esModule ? obj : {
        default: obj
    };
}
var /**
   * How much narrower than its root the overlay's holder is kept, so an overlay ("floating")
   * vertical scrollbar underneath stays reachable. 0 whenever the scrollbar has real width.
   */ _holderClearance = /*#__PURE__*/ new WeakMap();
class TopOverlay extends _base.Overlay {
    /**
   * Factory method to create a subclass of `Table` that is relevant to this overlay.
   *
   * @see Table#constructor
   * @param {...*} args Parameters that will be forwarded to the `Table` constructor.
   * @returns {TopOverlayTable}
   */ createTable(deps) {
        return new _topTable.default(deps);
    }
    /**
   * Checks if overlay should be fully rendered.
   *
   * @returns {boolean}
   */ shouldBeRendered() {
        return this.wtSettings.getSetting('shouldRenderTopOverlay');
    }
    /**
   * @returns {'block'} This overlay follows the page up and down.
   */ get railAxis() {
        return 'block';
    }
    /**
   * Updates the top overlay position.
   *
   * Reports no position change. `innerBorderTop` is still stamped for backward compatibility, but it
   * shifts no layout since DEV-2786 — the column header carries its `border-bottom` at every scroll
   * position — so there is nothing for the draw cycle to reconcile. The #7256 loop guard went with
   * it: it suppressed the toggle when the table's bottom and the overlay's bottom coincided, because
   * the 1px shift moved the viewport, fired `scroll`, and re-entered the toggle on Chrome. A class
   * that moves nothing cannot start that loop.
   *
   * @returns {boolean}
   */ resetFixedPosition() {
        if (!this.needFullRender || !this.shouldBeRendered() || !this.deps.getWtTable().holder.parentNode || !this.clone) {
            // removed from DOM
            return false;
        }
        const overlayRoot = this.clone.wtTable.holder.parentNode;
        const { rootWindow } = this.deps;
        const wtTable = this.deps.getWtTable();
        const rail = this.getRail();
        let overlayPosition = 0;
        if (this.trimmingContainer === rootWindow) {
            overlayPosition = this.getOverlayOffset();
            // Held at the viewport's top edge by the browser, never by this listener (DEV-126). The inline
            // axis is the page's: this clone spans the table's width and moves with it.
            rail?.pin({
                isRtl: this.isRtl(),
                width: wtTable.getTotalWidth(),
                height: wtTable.getTotalHeight(),
                inline: false,
                block: {
                    pinned: true,
                    edge: 'top'
                }
            });
        } else {
            rail?.release();
            overlayPosition = this.getScrollPosition();
        }
        (0, _element.resetCssTransform)(overlayRoot);
        this.adjustHeaderBordersPosition(overlayPosition);
        this.adjustElementsSize();
        return false;
    }
    /**
   * Sets the main overlay's vertical scroll position.
   *
   * @param {number} pos The scroll position.
   * @returns {boolean}
   */ setScrollPosition(pos) {
        const { rootWindow } = this.deps;
        const scrollableElement = this.mainTableScrollableElement;
        const scrollEl = scrollableElement;
        const getScrollPosition = ()=>{
            return scrollableElement === rootWindow ? rootWindow.scrollY : scrollEl.scrollTop;
        };
        const setScrollPosition = (newPosition)=>{
            if (scrollableElement === rootWindow) {
                rootWindow.scrollTo(rootWindow.scrollX, newPosition);
            } else {
                scrollEl.scrollTop = newPosition;
            }
        };
        const oldScrollPosition = getScrollPosition();
        let result = false;
        if (pos !== oldScrollPosition) {
            setScrollPosition(pos);
            result = oldScrollPosition !== getScrollPosition();
        }
        return result;
    }
    /**
   * Triggers onScroll hook callback.
   */ onScroll() {
        this.wtSettings.getSetting('onScrollHorizontally');
    }
    /**
   * Calculates total sum cells height. Delegates to the viewport's row-height prefix-sum cache
   * (`Viewport#sumRowHeights`), so a call costs O(1) instead of walking every row in the
   * `[from, to)` range — `scrollTo` passes ranges that start at row 0, which made keyboard
   * navigation near the bottom of a large grid re-sum the whole dataset on every keypress.
   *
   * @param {number} from Row index which calculates started from.
   * @param {number} to Row index where calculation is finished.
   * @returns {number} Height sum.
   */ sumCellSizes(from, to) {
        return this.deps.getWtViewport().sumRowHeights(from, to);
    }
    /**
   * Adjust overlay root element, children and master table element sizes (width, height).
   */ adjustElementsSize() {
        this.updateTrimmingContainer();
        if (this.needFullRender) {
            this.adjustRootElementSize();
            this.adjustRootChildrenSize();
        } else if (this.clone) {
            // Stopped rendering: drop the clearance, or its filler stays behind over live cells.
            this.clearScrollbarClearance();
        }
    }
    /**
   * Adjust overlay root element size (width and height).
   */ adjustRootElementSize() {
        if (!this.clone) {
            return;
        }
        const wtTable = this.deps.getWtTable();
        const wtViewport = this.deps.getWtViewport();
        const { rootDocument, rootWindow } = this.deps;
        const overlayRoot = this.clone.wtTable.holder.parentNode;
        const overlayRootStyle = overlayRoot.style;
        // Width is a horizontal question: this overlay is sized against the scrollport whenever an
        // element owns the horizontal axis, whichever owner its own (vertical) axis has.
        const rootSized = !wtViewport.isHorizontallyScrollableByWindow();
        // The master's vertical scrollbar sits along the inline-end edge this overlay spans. Only worth a
        // strip when the holder owns that scrollbar - see `inlineStartOverlay`.
        // A touch-only device has no pointer that could reach the scrollbar - see `canGrabScrollbar`.
        // Clip and band together, or not at all. Every rendered clone has to be clipped or it covers the
        // scrollbar - but clipping one uncovers the master underneath, scrolled elsewhere, so a clip with
        // no band behind it shows the wrong cells in the strip.
        //
        // Being rendered is the whole question. An overlay drawn on this edge covers the scrollbar there
        // whether it carries frozen rows or only a column header, so a header-only grid needs the strip
        // for exactly the reason a frozen one does. Asking instead whether this overlay held frozen rows
        // left the vertical scrollbar covered on any grid with frozen columns but no frozen rows - the
        // commonest arrangement there is. The strips below are published only while the clone is
        // rendered, so nothing further has to be asked here.
        const clearanceApplies = (0, _scrollbarClearance.holderOwnsAxisScrollbar)(wtViewport.isVerticallyScrollableByWindow(), rootWindow);
        _class_private_field_set(this, _holderClearance, (0, _scrollbarClearance.axisScrollbarClearance)(this.deps.geometryReader, wtTable.holder, this.deps.geometryReader.getScrollbarWidth(rootDocument), clearanceApplies && wtViewport.hasVerticalScroll(), 'vertical'));
        if (rootSized) {
            let width = wtViewport.getWorkspaceWidth();
            // Only the holder's own vertical scrollbar takes width off this overlay. When the window owns
            // the vertical axis, `hasVerticalScroll()` reports the page's scrollbar, which sits outside the
            // grid's box.
            if (wtViewport.hasVerticalScroll() && !wtViewport.isVerticallyScrollableByWindow()) {
                width = (0, _scrollbarClearance.overlayExtentBesideScrollbar)(width, this.deps.geometryReader.clientWidth(wtTable.holder), this.deps.geometryReader.getScrollbarWidth(rootDocument), (0, _scrollbarClearance.reservedScrollbarSpace)(this.deps.geometryReader, wtTable.holder, 'vertical'));
            }
            width = Math.min(width, this.deps.geometryReader.scrollWidth(wtTable.wtRootElement));
            overlayRootStyle.width = `${width}px`;
        } else {
            overlayRootStyle.width = '';
        }
        this.clone.wtTable.holder.style.width = overlayRootStyle.width;
        let tableHeight = this.deps.geometryReader.outerHeight(this.clone.wtTable.TABLE);
        if (!wtTable.hasDefinedSize()) {
            tableHeight = 0;
        }
        overlayRootStyle.height = `${tableHeight}px`;
        this.publishScrollbarClearance({
            inlineEnd: _class_private_field_get(this, _holderClearance),
            rtl: this.isRtl()
        }, this.wot.wtOverlays.isScrollbarVisible());
    }
    /**
   * Tells whether the holder must reserve the selection corner's protruding half-height (#6937),
   * needed only when the selection's bottom-end corner falls within the frozen top rows this overlay
   * renders — otherwise the reserved strip leaves a leftover top border at the seam. On mobile the
   * handles always protrude so the range check suffices; on desktop the fill handle must also be
   * enabled (`cornerVisible` truthy), mirroring `Border#appear`.
   *
   * @private
   * @param {Selection|null} focusSelection The focus Selection instance (or `null` when none).
   * @returns {boolean}
   */ shouldReserveSelectionCornerOffset(focusSelection) {
        if (!focusSelection || !focusSelection.cellRange) {
            return false;
        }
        const fixedRowsTop = this.wtSettings.getSetting('fixedRowsTop');
        const bottomEndRow = focusSelection.cellRange.getBottomEndCorner().row;
        // The corner is at the selection's bottom-end; reserve only when it lands inside the frozen rows
        // this overlay renders.
        if (bottomEndRow === null || bottomEndRow >= fixedRowsTop) {
            return false;
        }
        if ((0, _browser.isMobileOrIpadOS)()) {
            return true;
        }
        const border = focusSelection.settings.border;
        const cornerVisible = border?.cornerVisible;
        if (typeof cornerVisible === 'function') {
            return !!cornerVisible(focusSelection.settings.layerLevel);
        }
        return !!cornerVisible;
    }
    /**
   * Adjust overlay root childs size.
   */ adjustRootChildrenSize() {
        if (!this.clone) {
            return;
        }
        const { holder } = this.clone.wtTable;
        const cornerStyle = (0, _selection.getCornerStyle)(this.wot);
        const focusSelection = this.deps.getSelectionManager().getFocusSelection();
        // Reserve the corner's protruding half-height only when it lands in this overlay's frozen rows;
        // otherwise the holder grows taller than its table and leaves a leftover top border at the seam.
        const selectionCornerOffset = this.shouldReserveSelectionCornerOffset(focusSelection) ? parseInt(cornerStyle.height, 10) / 2 : 0;
        this.clone.wtTable.hider.style.width = this.hider.style.width;
        const holderParent = holder.parentNode;
        holder.style.width = holderParent.style.width;
        // Add selection corner protruding part to the holder total height to make sure that
        // borders' corner won't be cut after vertical scroll (#6937).
        holder.style.height = `${parseInt(holderParent.style.height, 10) + selectionCornerOffset}px`;
    }
    /**
   * Adjust the overlay dimensions and position.
   */ applyToDOM() {
        const total = this.wtSettings.getSetting('totalRows') ?? 0;
        const rowsRenderCalculator = this.deps.getWtViewport().rowsRenderCalculator;
        // During a native scrollbar drag the sticky-scroll strategy positions the spreader itself;
        // the offset is only recorded then, and the transform returns on release.
        const suspended = this.deps.getWtOverlays().isStickyScrollActive();
        if (typeof rowsRenderCalculator?.startPosition === 'number') {
            (0, _spreaderOffset.setSpreaderOffset)(this.spreader, 'y', rowsRenderCalculator.startPosition, suspended);
        } else if (total === 0 || rowsRenderCalculator === null) {
            // 0 rows, or nothing rendered yet — a `null` calculator is the drawn-but-never-rendered state
            // a skipped first draw leaves behind (see `restoreRenderedStateIfSafe` in `table/drawCycle.ts`).
            (0, _spreaderOffset.setSpreaderOffset)(this.spreader, 'y', 0, suspended);
        } else {
            (0, _errors.throwWithCause)('Incorrect value of the rowsRenderCalculator');
        }
        this.spreader.style.bottom = '';
        if (this.needFullRender) {
            this.syncOverlayOffset();
        }
    }
    /**
   * Synchronize calculated left position to an element.
   */ syncOverlayOffset() {
        if (!this.clone) {
            return;
        }
        const { spreader } = this.clone.wtTable;
        const columnsRenderCalculator = this.deps.getWtViewport().columnsRenderCalculator;
        const start = typeof columnsRenderCalculator?.startPosition === 'number' ? columnsRenderCalculator.startPosition : 0;
        // The clone is suspended only while the strategy positions the clones itself (element mode).
        const suspended = this.deps.getWtOverlays().isStickyScrollOwningClones();
        (0, _spreaderOffset.setSpreaderOffset)(spreader, 'x', this.isRtl() ? -start : start, suspended);
    }
    /**
   * Scrolls vertically to a row.
   *
   * @param {number} sourceRow Row index which you want to scroll to.
   * @param {boolean} [bottomEdge] If `true`, scrolls according to the bottom edge (top edge is by default).
   * @returns {boolean}
   */ scrollTo(sourceRow, bottomEdge) {
        const { wot, wtSettings } = this;
        const { geometryReader } = this.deps;
        const sourceInstance = wot.cloneSource ? wot.cloneSource : wot;
        const mainHolder = sourceInstance.wtTable.holder;
        let newY = this.getTableParentOffset();
        let scrollbarCompensation = 0;
        if (bottomEdge) {
            const rowHeight = this.deps.getWtTable().getRowHeight(sourceRow) ?? 0;
            const viewportHeight = this.deps.getWtViewport().getViewportHeight();
            if (rowHeight > viewportHeight) {
                bottomEdge = false;
            }
        }
        if (bottomEdge && geometryReader.offsetHeight(mainHolder) !== geometryReader.clientHeight(mainHolder)) {
            scrollbarCompensation = geometryReader.getScrollbarWidth(this.deps.rootDocument);
        }
        if (bottomEdge) {
            const fixedRowsBottom = wtSettings.getSetting('fixedRowsBottom');
            const totalRows = wtSettings.getSetting('totalRows');
            newY += this.sumCellSizes(0, sourceRow + 1);
            newY -= wot.wtViewport.getViewportHeight() - this.sumCellSizes(totalRows - fixedRowsBottom, totalRows);
            // The summed row heights leave out the top border the first body row draws when no column header owns
            // that gridline, so the row's real bottom edge is one pixel lower and the target moves with it. The
            // heights are not short in two cases, the ones `getHiderHeightCompensation()` answers 0 for: a column
            // header owns the gridline (DEV-2786), or AutoRowSize measures the rows and counts that border in the
            // first rendered row's height. The extra pixel then put the row 1px above the bottom clone: its bottom
            // border and the clone's top border, the freeze line, showed as a double line where the border belongs
            // under the clone's first pixel row (DEV-3984). Without frozen bottom rows the extra pixel is kept as
            // it was: nothing is drawn over the viewport's last pixel row there.
            if (fixedRowsBottom === 0 || (0, _hiderCompensation.getHiderHeightCompensation)(wtSettings) > 0) {
                newY += 1;
            }
        } else {
            newY += this.sumCellSizes(wtSettings.getSetting('fixedRowsTop'), sourceRow);
        }
        newY += scrollbarCompensation;
        // No header-border compensation. Scrolling from the very top to the very bottom used to gain the
        // column header's `border-bottom` on the way, so the target had to be nudged by 1px and the hider
        // expanded to match. The header carries that border at every scroll position now (DEV-2786), so
        // the scroll range reads the same at both ends.
        return this.setScrollPosition(newY);
    }
    /**
   * Gets table parent top position.
   *
   * @returns {number}
   */ getTableParentOffset() {
        if (this.mainTableScrollableElement === this.deps.rootWindow) {
            return this.deps.getWtTable().holderOffset.top;
        }
        return 0;
    }
    /**
   * Gets the main overlay's vertical scroll position.
   *
   * @returns {number} Main table's vertical scroll position.
   */ getScrollPosition() {
        return (0, _element.getScrollTop)(this.mainTableScrollableElement, this.deps.rootWindow);
    }
    /**
   * Gets the main overlay's vertical overlay offset.
   *
   * @returns {number} Main table's vertical overlay offset.
   */ getOverlayOffset() {
        const { rootWindow } = this.deps;
        let overlayOffset = 0;
        if (this.trimmingContainer === rootWindow) {
            const rootHeight = this.deps.getWtTable().getTotalHeight();
            const overlayRootHeight = this.clone ? this.clone.wtTable.getTotalHeight() : 0;
            const maxOffset = rootHeight - overlayRootHeight;
            overlayOffset = Math.max(this.getScrollPosition() - this.getTableParentOffset(), 0);
            if (overlayOffset > maxOffset) {
                overlayOffset = 0;
            }
        }
        return overlayOffset;
    }
    /**
   * Stamps the `emptyColumns` and `innerBorderTop` classes on the master's root element.
   *
   * `emptyColumns` is live — `_base.scss` reads it to give the row header the grid's own inline-end
   * frame when no column stands beside it. `innerBorderTop` is kept for backward compatibility only:
   * no stylesheet has read it since DEV-2786 handed the seam under the column header to the header's
   * own `border-bottom` at every scroll position. It is not a usable "has scrolled" signal either —
   * it only toggles on a grid that has column headers and no frozen top rows.
   *
   * @param {number} position Header Y position if trimming container is window or scroll top if not.
   */ adjustHeaderBordersPosition(position) {
        const { wtSettings } = this;
        const masterParent = this.deps.getWtTable().holder.parentNode;
        const totalColumns = wtSettings.getSetting('totalColumns') ?? 0;
        if (totalColumns) {
            (0, _element.removeClass)(masterParent, 'emptyColumns');
        } else {
            (0, _element.addClass)(masterParent, 'emptyColumns');
        }
        if (wtSettings.getSetting('preventOverflow') === 'horizontal') {
            return;
        }
        const fixedRowsTop = wtSettings.getSetting('fixedRowsTop');
        const areFixedRowsTopChanged = this.cachedFixedRowsTop !== fixedRowsTop;
        const columnHeaders = wtSettings.getSetting('columnHeaders');
        if ((areFixedRowsTopChanged || fixedRowsTop === 0) && columnHeaders.length > 0) {
            if (position || wtSettings.getSetting('totalRows') === 0) {
                (0, _element.addClass)(masterParent, 'innerBorderTop');
            } else {
                (0, _element.removeClass)(masterParent, 'innerBorderTop');
            }
            this.cachedFixedRowsTop = fixedRowsTop;
        }
    }
    /**
   */ constructor(deps){
        super(deps, _constants.CLONE_TOP), _class_private_field_init(this, _holderClearance, {
            writable: true,
            value: void 0
        }), /**
   * Cached value which holds the previous value of the `fixedRowsTop` option.
   * It is used as a comparison value that can be used to detect changes in this value.
   *
   * @type {number}
   */ this.cachedFixedRowsTop = -1, _class_private_field_set(this, _holderClearance, 0);
        this.cachedFixedRowsTop = this.wtSettings.getSetting('fixedRowsTop');
    }
}
