"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "BottomInlineStartCornerOverlay", {
    enumerable: true,
    get: function() {
        return BottomInlineStartCornerOverlay;
    }
});
const _element = require("../../../../../helpers/dom/element");
const _bottomInlineStartCornerTable = /*#__PURE__*/ _interop_require_default(require("../../table/regions/bottomInlineStartCornerTable"));
const _base = require("./_base");
const _scrollbarClearance = require("../scrollbarClearance");
const _constants = require("../constants");
function _check_private_redeclaration(obj, privateCollection) {
    if (privateCollection.has(obj)) {
        throw new TypeError("Cannot initialize the same private elements twice on an object");
    }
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
function _interop_require_default(obj) {
    return obj && obj.__esModule ? obj : {
        default: obj
    };
}
var /**
   * How far the rendered master table reaches past the bottom of its holder.
   *
   * At fractional zoom the browser rounds each row's border to a physical pixel, so the table ends
   * a fraction of a CSS pixel below the holder's integer height. Only meaningful while the holder's
   * height is the DOM's to decide; against a holder sized in pixels by an element owner this is the
   * whole clipped remainder of the table, not a rounding error.
   *
   * @returns {number}
   */ _masterTableOverflow = /*#__PURE__*/ new WeakSet();
class BottomInlineStartCornerOverlay extends _base.Overlay {
    /**
   * Factory method to create a subclass of `Table` that is relevant to this overlay.
   *
   * @see Table#constructor
   * @param {...*} args Parameters that will be forwarded to the `Table` constructor.
   * @returns {BottomInlineStartCornerOverlayTable}
   */ createTable(deps) {
        return new _bottomInlineStartCornerTable.default(deps);
    }
    /**
   * Checks if overlay should be fully rendered.
   *
   * @returns {boolean}
   */ shouldBeRendered() {
        return this.wtSettings.getSetting('shouldRenderBottomOverlay') && this.wtSettings.getSetting('shouldRenderInlineStartOverlay');
    }
    /**
   * Updates the corner overlay position.
   *
   * @returns {boolean}
   */ resetFixedPosition() {
        const { wot } = this;
        const { clone } = this;
        const { rootWindow } = this.deps;
        if (!wot.wtTable.holder.parentNode || !clone) {
            // removed from DOM
            return false;
        }
        const overlayRoot = clone.wtTable.holder.parentNode;
        const rail = this.getRail();
        const inlineOnWindow = this.deps.getWtViewport().isHorizontallyScrollableByWindow();
        const blockOnWindow = this.bottomOverlay.trimmingContainer === rootWindow;
        // This corner travels on both axes the window owns (DEV-127 sideways, DEV-126 up and down). A
        // corner that does not render stays out of the rail, as `reset()` left it, and keeps the insets
        // below.
        const railed = this.needFullRender && (inlineOnWindow || blockOnWindow);
        if (!railed) {
            // Before the insets below: releasing restores the clone's own top inset.
            rail?.release();
        }
        overlayRoot.style.top = '';
        // Measured before positioning: a rail hangs the clone from its top edge, so it needs the height.
        let tableHeight = this.deps.geometryReader.outerHeight(clone.wtTable.TABLE);
        const tableWidth = this.deps.geometryReader.outerWidth(clone.wtTable.TABLE);
        if (!this.deps.getWtTable().hasDefinedSize()) {
            tableHeight = 0;
        }
        // Same rule as the top corner: the positioned form whenever either neighbor's axis is owned by
        // the window; each neighbor reports a 0 offset on an element-owned axis.
        const anyAxisOnWindow = blockOnWindow || inlineOnWindow;
        if (anyAxisOnWindow) {
            const wtTable = this.deps.getWtTable();
            const inlineStartOffset = this.inlineStartOverlay.getOverlayOffset();
            // The fractional-zoom correction belongs to the VERTICAL axis, and only while the window owns
            // it - it is the same subtraction `BottomOverlay#resetFixedPosition` makes on its own window
            // branch, against a holder whose height the DOM decides. When an element owns the vertical
            // axis the holder has that owner's pixel height, the clipped table reaches far past it, and
            // subtracting that overflow pushed this corner hundreds of pixels below the grid.
            const overflow = blockOnWindow ? _class_private_method_get(this, _masterTableOverflow, masterTableOverflow).call(this) : 0;
            const bottom = this.bottomOverlay.getOverlayOffset() - overflow;
            if (railed && rail) {
                // A rail that spans the block axis reaches the table's painted bottom, so the clone rests
                // there; one that does not hangs from its own bottom edge at the offset.
                overlayRoot.style.bottom = '';
                rail.pin({
                    isRtl: this.isRtl(),
                    width: wtTable.getTotalWidth(),
                    height: blockOnWindow ? wtTable.getTotalHeight() + overflow : tableHeight,
                    inline: inlineOnWindow,
                    block: blockOnWindow ? {
                        pinned: true,
                        edge: 'bottom'
                    } : {
                        pinned: false,
                        edge: 'bottom',
                        offset: bottom,
                        height: tableHeight
                    }
                });
            } else {
                overlayRoot.style[this.isRtl() ? 'right' : 'left'] = `${inlineStartOffset}px`;
                overlayRoot.style.bottom = `${bottom}px`;
            }
        } else {
            (0, _element.resetCssTransform)(overlayRoot);
            this.repositionOverlay();
        }
        // This corner is drawn over the bottom edge, on top of both the frozen-column and frozen-bottom-row
        // overlays, so it would re-cover the strip they leave clear for an overlay scrollbar (#10370).
        // Only while this corner is actually painting. Its `clone` exists either way, and unlike its
        // siblings it still has to be repositioned when it is not rendering (four positioning specs pin
        // that), so the guard belongs on the clearance rather than on the whole method. Without it the
        // corner recomputed a live strip on a dead overlay every draw, and went on reporting the bottom
        // edge as covered - which is what decides whether a band is drawn at all.
        // The strip is the frozen-bottom-rows overlay's own, read rather than recomputed: this corner is
        // drawn over that overlay, so if the two disagree the band is left half-covered - a notch along
        // the bottom edge where the frozen columns stop and the frozen rows carry on. That overlay keys
        // the strip on the element that scrolls the COLUMNS (the scrollbar it clears is the horizontal
        // one; its own `trimmingContainer` is the vertical owner, and in split mode that is the window)
        // and on whether it rests on the holder's bottom edge, and the draw cycle positions it before
        // this corner.
        const bottomClearance = this.needFullRender ? this.bottomOverlay.getBottomClearance() : 0;
        overlayRoot.style.height = `${tableHeight}px`;
        overlayRoot.style.width = `${tableWidth}px`;
        clone.wtTable.holder.style.height = overlayRoot.style.height;
        this.publishScrollbarClearance({
            bottom: bottomClearance,
            rtl: this.isRtl()
        }, this.wot.wtOverlays.isScrollbarVisible());
        return true;
    }
    /**
   * Sets the scroll position (no-op for corner overlay).
   * @param {number} _pos The scroll position (unused).
   * @returns {boolean} Always returns false.
   */ setScrollPosition(_pos) {
        return false;
    }
    /**
   * Gets the scroll position (no-op for corner overlay).
   * @returns {number} Always returns 0.
   */ getScrollPosition() {
        return 0;
    }
    /**
   * Gets the table parent offset (no-op for corner overlay).
   * @returns {number} Always returns 0.
   */ getTableParentOffset() {
        return 0;
    }
    /**
   * Gets the overlay offset (no-op for corner overlay).
   * @returns {number} Always returns 0.
   */ getOverlayOffset() {
        return 0;
    }
    /**
   * Handles scroll events (no-op for corner overlay).
   */ onScroll() {}
    /**
   * Sums the size of cells between two indexes (no-op for corner overlay).
   * @param {number} _from The starting cell index (unused).
   * @param {number} _to The ending cell index (unused).
   * @returns {number} Always returns 0.
   */ sumCellSizes(_from, _to) {
        return 0;
    }
    /**
   * Adjusts the size of overlay elements (intentionally empty).
   */ adjustElementsSize() {}
    /**
   * Applies changes to the DOM (intentionally empty).
   */ applyToDOM() {}
    /**
   * Scrolls to a specified cell index (no-op for corner overlay).
   * @param {number} _sourceIndex The source row or column index (unused).
   * @param {boolean} _snapToEdge Whether to snap to the edge (unused).
   * @returns {boolean} Always returns false.
   */ scrollTo(_sourceIndex, _snapToEdge) {
        return false;
    }
    /**
   * Reposition the overlay.
   */ repositionOverlay() {
        if (!this.clone) {
            return;
        }
        const wtTable = this.deps.getWtTable();
        const wtViewport = this.deps.getWtViewport();
        const cloneRoot = this.clone.wtTable.holder.parentNode;
        let bottomOffset = 0;
        if (!wtViewport.hasVerticalScroll()) {
            bottomOffset += wtViewport.getWorkspaceHeight() - wtTable.getTotalHeight();
        }
        if (wtViewport.hasVerticalScroll() && wtViewport.hasHorizontalScroll()) {
            // The master holder's real gutter, for the reason spelled out in `BottomOverlay#repositionOverlay`.
            bottomOffset += (0, _scrollbarClearance.reservedScrollbarSpace)(this.deps.geometryReader, wtTable.holder, 'horizontal');
        }
        cloneRoot.style.bottom = `${bottomOffset}px`;
    }
    /**
   * @param {BottomOverlay} bottomOverlay The instance of the Top overlay.
   * @param {InlineStartOverlay} inlineStartOverlay The instance of the InlineStart overlay.
   */ constructor(deps, bottomOverlay, inlineStartOverlay){
        super(deps, _constants.CLONE_BOTTOM_INLINE_START_CORNER), _class_private_method_init(this, _masterTableOverflow);
        this.bottomOverlay = bottomOverlay;
        this.inlineStartOverlay = inlineStartOverlay;
    }
}
function masterTableOverflow() {
    const { geometryReader } = this.deps;
    const masterTableRect = geometryReader.getBoundingClientRect(this.deps.getWtTable().TABLE);
    const masterHolderRect = geometryReader.getBoundingClientRect(this.deps.getWtTable().holder);
    return Math.max(0, masterTableRect.bottom - masterHolderRect.bottom);
}
