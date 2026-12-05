"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "BottomInlineEndCornerOverlay", {
    enumerable: true,
    get: function() {
        return BottomInlineEndCornerOverlay;
    }
});
const _element = require("../../../../../helpers/dom/element");
const _bottomInlineEndCornerTable = /*#__PURE__*/ _interop_require_default(require("../../table/regions/bottomInlineEndCornerTable"));
const _base = require("./_base");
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
   * How far the rendered master table reaches past the bottom of its holder - see
   * `BottomInlineStartCornerOverlay#masterTableOverflow`.
   *
   * @returns {number}
   */ _masterTableOverflow = /*#__PURE__*/ new WeakSet(), /**
   * Holds the corner with CSS on each axis the window owns (see `overlay/overlayRail.ts`).
   *
   * @param {OverlayRail | null} rail The corner's rail.
   * @param {object} where What the window owns and how tall the corner is.
   * @param {boolean} where.inlineOnWindow Whether the window owns the inline axis.
   * @param {boolean} where.blockOnWindow Whether the window owns the block axis.
   * @param {number} where.tableHeight The corner table's height.
   */ _pinInRail = /*#__PURE__*/ new WeakSet();
class BottomInlineEndCornerOverlay extends _base.Overlay {
    /**
   * Factory method to create a subclass of `Table` that is relevant to this overlay.
   *
   * @see Table#constructor
   * @param {...*} args Parameters that will be forwarded to the `Table` constructor.
   * @returns {BottomInlineEndCornerOverlayTable}
   */ createTable(deps) {
        return new _bottomInlineEndCornerTable.default(deps);
    }
    /**
   * Checks if overlay should be fully rendered.
   *
   * @returns {boolean}
   */ shouldBeRendered() {
        return this.wtSettings.getSetting('shouldRenderBottomOverlay') && this.wtSettings.getSetting('shouldRenderInlineEndOverlay');
    }
    /**
   * Updates the corner overlay position. An idle corner does no geometry reads: nothing pins it, and
   * `Overlay#reset()` already took it out of its rail.
   *
   * @returns {boolean}
   */ resetFixedPosition() {
        const { clone } = this;
        if (!this.needFullRender || !this.wot.wtTable.holder.parentNode || !clone) {
            return false;
        }
        const overlayRoot = clone.wtTable.holder.parentNode;
        const { rootWindow, geometryReader } = this.deps;
        const rail = this.getRail();
        const inlineOnWindow = this.inlineEndOverlay.isScrolledByWindow();
        const blockOnWindow = this.bottomOverlay.trimmingContainer === rootWindow;
        overlayRoot.style.top = '';
        // Measured before positioning: a rail hangs the clone from its top edge, so it needs the height.
        let tableHeight = geometryReader.outerHeight(clone.wtTable.TABLE);
        const tableWidth = geometryReader.outerWidth(clone.wtTable.TABLE);
        if (!this.deps.getWtTable().hasDefinedSize()) {
            tableHeight = 0;
        }
        if (inlineOnWindow || blockOnWindow) {
            _class_private_method_get(this, _pinInRail, pinInRail).call(this, rail, {
                inlineOnWindow,
                blockOnWindow,
                tableHeight
            });
            (0, _element.resetCssTransform)(overlayRoot);
        } else {
            rail?.release();
            // Releasing hands the clone's own `top` inset back, and a box with both a `top` and a `bottom` inset
            // stays at the top: this corner rests on the bottom edge.
            overlayRoot.style.top = '';
            (0, _element.resetCssTransform)(overlayRoot);
            this.repositionOverlay();
        }
        overlayRoot.style.height = `${tableHeight}px`;
        overlayRoot.style.width = `${tableWidth}px`;
        clone.wtTable.holder.style.height = overlayRoot.style.height;
        // Drawn over both the bottom overlay and the end overlay, so it re-covers the strips they leave
        // clear for an overlay scrollbar (#10370). Both strips are read from their owners, never recomputed,
        // for the reason spelled out in `BottomInlineStartCornerOverlay#resetFixedPosition`.
        this.publishScrollbarClearance({
            bottom: this.bottomOverlay.getBottomClearance(),
            inlineEnd: this.inlineEndOverlay.getInlineEndClearance(),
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
   * Places the corner at the holder's bottom and inline-end edges when an element scrolls both axes.
   */ repositionOverlay() {
        if (!this.clone) {
            return;
        }
        const cloneRoot = this.clone.wtTable.holder.parentNode;
        const [end, start] = this.isRtl() ? [
            'left',
            'right'
        ] : [
            'right',
            'left'
        ];
        cloneRoot.style.bottom = `${this.bottomOverlay.getBottomInset()}px`;
        cloneRoot.style[start] = '';
        cloneRoot.style[end] = `${this.inlineEndOverlay.getInlineEndInset()}px`;
    }
    /**
   * @param {BottomOverlay} bottomOverlay The instance of the Bottom overlay.
   * @param {InlineEndOverlay} inlineEndOverlay The instance of the InlineEnd overlay.
   */ constructor(deps, bottomOverlay, inlineEndOverlay){
        super(deps, _constants.CLONE_BOTTOM_INLINE_END_CORNER), _class_private_method_init(this, _masterTableOverflow), _class_private_method_init(this, _pinInRail);
        this.bottomOverlay = bottomOverlay;
        this.inlineEndOverlay = inlineEndOverlay;
    }
}
function masterTableOverflow() {
    const { geometryReader } = this.deps;
    const masterTableRect = geometryReader.getBoundingClientRect(this.deps.getWtTable().TABLE);
    const masterHolderRect = geometryReader.getBoundingClientRect(this.deps.getWtTable().holder);
    return Math.max(0, masterTableRect.bottom - masterHolderRect.bottom);
}
function pinInRail(rail, { inlineOnWindow, blockOnWindow, tableHeight }) {
    const wtTable = this.deps.getWtTable();
    // The fractional-zoom correction belongs to the VERTICAL axis, and only while the window owns it -
    // see `BottomInlineStartCornerOverlay#resetFixedPosition`.
    const overflow = blockOnWindow ? _class_private_method_get(this, _masterTableOverflow, masterTableOverflow).call(this) : 0;
    const bottom = this.bottomOverlay.getOverlayOffset() - overflow;
    // A rail that spans the block axis reaches the table's painted bottom, so the clone rests there;
    // one that does not hangs from its own bottom edge at the offset. On an axis an element owns, the
    // rail spans the box the holder shows and the corner stands at its inline-end edge.
    rail?.pin({
        isRtl: this.isRtl(),
        width: inlineOnWindow ? wtTable.getTotalWidth() : this.deps.getWtViewport().getWorkspaceWidth() - this.inlineEndOverlay.getInlineEndInset(),
        height: blockOnWindow ? wtTable.getTotalHeight() + overflow : tableHeight,
        inline: inlineOnWindow,
        inlineEdge: 'end',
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
}
