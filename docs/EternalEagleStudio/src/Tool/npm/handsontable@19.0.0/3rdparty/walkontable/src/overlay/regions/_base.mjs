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
import { getScrollableElement, getTrimmingContainer, isHTMLElement, setAttribute } from '../../../../../helpers/dom/element.mjs';
import { defineGetter } from '../../../../../helpers/object.mjs';
import { warn } from '../../../../../helpers/console.mjs';
import { CLONE_TYPES, CLONE_CLASS_NAMES, CLONE_TOP, CLONE_BOTTOM, CLONE_INLINE_START, CLONE_INLINE_END, INLINE_END_CLONE_TYPES } from '../constants.mjs';
import { resolveAxisOwner } from '../axisOwner.mjs';
import Clone from '../../core/clone.mjs';
import { applyOverlayScrollbarClearance } from '../scrollbarClearance.mjs';
import { A11Y_PRESENTATION } from '../../../../../helpers/a11y.mjs';
import { throwWithCause } from '../../../../../helpers/errors.mjs';
import { getSpreaderOffset } from '../spreaderOffset.mjs';
import { OverlayRail, railCarriesAxis } from '../overlayRail.mjs';
/**
 * Assembles the dependency set shared by every overlay (and its corner subclasses) from the engine
 * composition context. Overlays still hold `wot` (the master instance) — the clone they build is a
 * second Walkontable instance that also reaches back to the master, so `wot` is a structural handle,
 * not a reach-through to be thunked away in this pass. The DOM roots are folded in flat.
 *
 * @param {EngineContext} ctx The engine composition context.
 * @returns {object} The overlay dependency set.
 */ export function createOverlayDeps(ctx) {
    return {
        wot: ctx.wot,
        facadeGetter: ctx.getFacade(),
        wtSettings: ctx.wtSettings,
        rootDocument: ctx.rootDocument,
        rootWindow: ctx.rootWindow,
        geometryReader: ctx.geometryReader,
        // The master table (its DOM elements are mirrored onto the overlay at construction).
        getWtTable: ctx.getWtTable,
        // Resolved when the overlay builds its clone (see `createCloneDeps`). The clone shares the
        // master's viewport and selection manager, and takes the master's event as its Event parent.
        getWtViewport: ctx.getWtViewport,
        getWtOverlays: ctx.getWtOverlays,
        getWtEvent: ctx.getWtEvent,
        getSelectionManager: ctx.getSelectionManager
    };
}
/**
 * Assembles the dependency set for the clone (a second Walkontable instance the overlay renders).
 * Replaces the former inline `this.wot.wtViewport` / `this.wot.wtEvent` / `this.wot.selectionManager`
 * reach-throughs: the shared master collaborators now come through the overlay's declared deps, and
 * the clone's back-reference to the master (`source`) and its owning `overlay` are passed explicitly.
 *
 * @param {OverlayDeps} deps The owning overlay's dependency set.
 * @param {Overlay} overlay The overlay that renders the clone.
 * @returns {object} The clone dependency set.
 */ export function createCloneDeps(deps, overlay) {
    return {
        source: deps.wot,
        overlay,
        viewport: deps.getWtViewport(),
        event: deps.getWtEvent(),
        selectionManager: deps.getSelectionManager(),
        // The master's geometry reader, shared into the clone so one reader serves the master and every
        // overlay clone (see `CoreAbstract` constructor).
        geometryReader: deps.geometryReader
    };
}
var /**
   * The overlay module dependencies (holds the DOM roots and the master instance handle).
   *
   * @type {OverlayDeps}
   */ _deps = /*#__PURE__*/ new WeakMap(), /**
   * The scroll axis this overlay is pinned against: `'y'` for the top and bottom overlays, `'x'` for
   * the inline-start overlay, `null` for the corners.
   *
   * @type {OverflowAxis | null}
   */ _axis = /*#__PURE__*/ new WeakMap(), /**
   * The bands this overlay last asked to keep clear, so they can be re-applied when the scrollbar
   * appears or fades without recomputing anything (#10370).
   */ _clearanceStrips = /*#__PURE__*/ new WeakMap(), /**
   * The rail that pins this overlay's clone to the viewport's inline-start edge, once asked for.
   */ _rail = /*#__PURE__*/ new WeakMap(), /**
   * Resolves the owner of this overlay's axis (see `trimmingContainer`).
   *
   * @returns {HTMLElement | Window}
   */ _resolveTrimmingContainer = /*#__PURE__*/ new WeakSet(), /**
   * Computes the element that scrolls the table on this overlay's axis: the window when the window
   * owns the axis, the master holder when the root's parent traps that axis, and otherwise the
   * nearest scrollable ancestor of the master table (an owner that is an ancestor further up, or the
   * cross-realm case documented in `AGENTS.md`, where the two helpers disagree).
   *
   * The parent's overflow is read per axis. The shorthand read the engine used to make here compares
   * `overflow` against `'hidden'`/`'clip'`, and a root that clips one axis only computes to
   * `"clip visible"`, which matches neither — the case this whole per-axis resolution exists for.
   *
   * A window-owned axis resolves to the window only while the holder cannot scroll that axis
   * itself, and for the horizontal axis that is not always true — see `#ownsWindowScroll()`.
   *
   * The corners have no axis; they keep the single-answer form (the parent's `overflow` shorthand,
   * then the scrollable ancestor). `preventOverflow` has no say there: it names one axis, and a
   * corner belongs to both.
   *
   * @returns {HTMLElement | Window}
   */ _computeMainScrollableElement = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether the window really scrolls this overlay's axis, given that it owns it.
   *
   * It always does on the vertical axis: `alignHolderWithSplitOwners` leaves a window-owned axis to
   * the DOM, which vertically means `height: auto` — a holder whose content is its own height and
   * which therefore has nothing to scroll.
   *
   * Horizontally the same rule leaves a block-fill width, and the holder's stylesheet
   * `overflow: auto` then does scroll it whenever the table is wider. That is the reverse split
   * (`preventOverflow: 'vertical'`, or an ancestor clipping the vertical axis only): the holder
   * takes the vertical owner's pixel height, so it is a real scroll port, and CSS cannot scroll one
   * axis while letting the perpendicular one overflow visibly — `overflow: visible` beside an `auto`
   * axis computes to `auto`. So the columns scroll inside the holder there whatever the owner says.
   * In window mode the holder is unsized on both axes and `MasterTable` clears its overflow, so
   * nothing scrolls inside it and the window is the answer for both axes.
   *
   * Narrowed with `isHTMLElement()`, never `instanceof HTMLElement`: the latter is bound to this
   * module's realm, so for a grid rendered into an iframe it reports `false` for a real element
   * owner, the window shortcut is taken, and the horizontal listener binds to the window while the
   * holder scrolls the columns — the exact failure this method exists to stop.
   *
   * @returns {boolean}
   */ _ownsWindowScroll = /*#__PURE__*/ new WeakSet(), /**
   * The distance from the Walkontable root's inline-start edge to this overlay's clone, in pixels.
   *
   * @returns {number}
   */ _getCloneInlineStart = /*#__PURE__*/ new WeakSet();
/**
 * Creates an overlay over the original Walkontable instance. The overlay renders the clone of the original Walkontable
 * and (optionally) implements behavior needed for native horizontal and vertical scrolling.
 *
 * @abstract
 * @class Overlay
 * @property {Walkontable} wot The Walkontable instance.
 */ export class Overlay {
    /**
   * Read-only access to the dependencies, for the overlay subclasses (top/bottom/inline-start and
   * the corner overlays), which are defined outside this class and so cannot reach the private
   * `#deps`.
   *
   * @returns {OverlayDeps}
   */ get deps() {
        return _class_private_field_get(this, _deps);
    }
    /**
   * The scroll axis an overlay of the given type is pinned against.
   *
   * @param {string} type The overlay type name (clone name).
   * @returns {OverflowAxis | null}
   */ static axisOf(type) {
        if (type === CLONE_TOP || type === CLONE_BOTTOM) {
            return 'y';
        }
        if (type === CLONE_INLINE_START || type === CLONE_INLINE_END) {
            return 'x';
        }
        return null;
    }
    /**
   * Whether the window scrolls the columns (and not the holder). It reads the element that really scrolls
   * them (`mainTableScrollableElement`), never the horizontal axis owner (`trimmingContainer`): with
   * `preventOverflow: 'vertical'` (or an ancestor that clips the vertical axis only) the window owns the
   * horizontal axis while the holder scrolls the columns. Anything that is only true while the window
   * scrolls them (the page offset in front of the grid, a clone held at the viewport's edge) asks this.
   *
   * @returns {boolean}
   */ isScrolledByWindow() {
        return this.mainTableScrollableElement === this.deps.rootWindow;
    }
    /**
   * The rail that holds this overlay's clone at the viewport's edge while the window scrolls the grid
   * (`overlay/overlayRail.ts`). Used by every overlay that follows the page: the inline-start one and
   * both corners sideways, the top and bottom ones and both corners up and down.
   *
   * @returns {OverlayRail | null} `null` when the overlay has no clone.
   */ getRail() {
        if (!this.clone) {
            return null;
        }
        if (_class_private_field_get(this, _rail) === null) {
            _class_private_field_set(this, _rail, new OverlayRail(this.clone.wtTable.holder.parentNode, _class_private_field_get(this, _deps).rootDocument));
        }
        return _class_private_field_get(this, _rail);
    }
    /**
   * The axis this overlay follows while the window owns it, which decides whether a rail already
   * carries its offset. The corners follow both, so they name none and keep the default: there is no
   * single axis to answer for, and {@link Overlay#getOverlayTransformOffset} then reports the whole
   * offset rather than the answer for the other axis.
   *
   * @returns {'inline' | 'block' | null}
   */ get railAxis() {
        return null;
    }
    /**
   * The part of {@link Overlay#getOverlayOffset} that the layout does not already carry.
   *
   * A reader that places something from a clone element's document position (`offsetLeft`, the
   * `offset()` helper) has to add the overlay offset only when the clone is moved by something that
   * position cannot see – a transform. A clone pinned by its rail is shifted by `position: sticky`,
   * which IS in the layout, so adding the offset again would count the scroll twice.
   *
   * @returns {number}
   */ getOverlayTransformOffset() {
        return railCarriesAxis(_class_private_field_get(this, _rail), this.railAxis) ? 0 : this.getOverlayOffset();
    }
    /**
   * Checks if the overlay rendering state has changed.
   *
   * @returns {boolean}
   */ hasRenderingStateChanged() {
        return this.needFullRender !== this.shouldBeRendered();
    }
    /**
   * Records the bands this overlay keeps clear for an overlay scrollbar, and applies them (#10370).
   *
   * @param {OverlayScrollbarClearanceStrips} strips The bands to keep clear, in pixels.
   * @param {ScrollbarBandsOpen} open Which bands are currently showing.
   */ publishScrollbarClearance(strips, open) {
        if (!this.clone) {
            return;
        }
        _class_private_field_set(this, _clearanceStrips, strips);
        applyOverlayScrollbarClearance(this.clone.wtTable.holder.parentNode, strips, open);
    }
    /**
   * Whether this overlay is currently keeping a strip clear along one of the scrollbar edges.
   *
   * The track band is drawn only where the answer is yes for at least one overlay. A band with nothing
   * clipped behind it is a gray strip painted over live cells, and it swallows presses there.
   *
   * The strips are the single source of truth here, and an overlay publishes one only while its clone
   * is rendered - so this asks nothing else. Two gates for one decision is how this feature drifted: a
   * band was suppressed while the clip that needed it stayed.
   *
   * @param {'bottom' | 'inlineEnd'} edge The scrollbar edge to ask about.
   * @returns {boolean}
   */ coversScrollbarEdge(edge) {
        // `clone` exists for every overlay type whether or not it is being rendered, so it cannot answer
        // this on its own: a grid with nothing frozen still owns a bottom-corner clone, and asking only
        // whether the object exists drew a band for an overlay that paints nothing.
        if (!this.clone || !this.needFullRender || !_class_private_field_get(this, _clearanceStrips)) {
            return false;
        }
        return (_class_private_field_get(this, _clearanceStrips)[edge] ?? 0) > 0;
    }
    /**
   * Drops the clearance this overlay was keeping, for when it stops rendering altogether.
   *
   * The record has to go with it. Leaving it behind meant the next scrollbar flip re-applied a stale
   * strip to a stopped overlay, and made it look as though the edge were still covered.
   */ clearScrollbarClearance() {
        if (!this.clone) {
            return;
        }
        _class_private_field_set(this, _clearanceStrips, null);
        applyOverlayScrollbarClearance(this.clone.wtTable.holder.parentNode, {});
    }
    /**
   * Re-applies the recorded bands after the scrollbar appears or fades. Paint only - nothing is
   * measured or resized, which is what keeps a fade off the layout path.
   *
   * @param {ScrollbarBandsOpen} open Which bands are currently showing.
   */ refreshScrollbarClearance(open) {
        if (!this.clone || !_class_private_field_get(this, _clearanceStrips)) {
            return;
        }
        applyOverlayScrollbarClearance(this.clone.wtTable.holder.parentNode, _class_private_field_get(this, _clearanceStrips), open);
    }
    /**
   * Updates internal state with an information about the need of full rendering of the overlay in the next draw cycles.
   *
   * If the state is changed to render the overlay, the `needFullRender` property is set to `true` which means that
   * the overlay will be fully rendered in the current draw cycle. If the state is changed to not render the overlay,
   * the `needFullRender` property is set to `false` which means that the overlay will be fully rendered in the
   * current draw cycle but it will not be rendered in the next draw cycles.
   *
   * @param {'before' | 'after'} drawPhase The phase of the rendering process.
   */ updateStateOfRendering(drawPhase) {
        if (drawPhase === 'before' && this.shouldBeRendered()) {
            this.needFullRender = true;
        } else if (drawPhase === 'after' && !this.shouldBeRendered()) {
            this.needFullRender = false;
        }
    }
    /**
   * Checks if overlay should be fully rendered.
   *
   * @returns {boolean}
   */ shouldBeRendered() {
        return true;
    }
    /**
   * Update the trimming container (the owner of this overlay's axis).
   */ updateTrimmingContainer() {
        this.trimmingContainer = _class_private_method_get(this, _resolveTrimmingContainer, resolveTrimmingContainer).call(this);
    }
    /**
   * Update the main scrollable element.
   *
   * The owner is re-resolved first, so the answer never rests on one a previous draw left behind.
   * A draw refreshes the owners on its way in, but this is also reached from
   * `updateSettings` — through `ScrollSync#updateMainScrollableElements()` — and a suspended render
   * has drawn nothing in between.
   */ updateMainScrollableElement() {
        this.updateTrimmingContainer();
        this.mainTableScrollableElement = _class_private_method_get(this, _computeMainScrollableElement, computeMainScrollableElement).call(this);
    }
    /**
   * Calculates coordinates of the provided element, relative to the root Handsontable element.
   * NOTE: The element needs to be a child of the overlay in order for the method to work correctly.
   *
   * @param {HTMLElement} element The cell element to calculate the position for.
   * @param {number} rowIndex Visual row index.
   * @param {number} columnIndex Visual column index.
   * @returns {{top: number, start: number}|undefined}
   */ getRelativeCellPosition(element, rowIndex, columnIndex) {
        if (!this.clone || this.clone.wtTable.holder.contains(element) === false) {
            warn(`The provided element is not a child of the ${this.type} overlay`);
            return;
        }
        const windowScroll = this.mainTableScrollableElement === _class_private_field_get(this, _deps).rootWindow;
        const fixedColumnStart = columnIndex < this.wtSettings.getSetting('fixedColumnsStart');
        const fixedRowTop = rowIndex < this.wtSettings.getSetting('fixedRowsTop');
        const fixedRowBottom = rowIndex >= this.wtSettings.getSetting('totalRows') - this.wtSettings.getSetting('fixedRowsBottom');
        const { geometryReader } = _class_private_field_get(this, _deps);
        // The spreader is placed with a transform (`overlay/spreaderOffset.ts`), which the offset chain
        // does not see, so read the recorded offset. `x` is negative in RTL and the math below wants the
        // distance from the inline start, hence the magnitude.
        const { x: spreaderX, y: spreaderY } = getSpreaderOffset(this.clone.wtTable.spreader);
        const spreaderOffset = {
            start: Math.abs(spreaderX),
            top: spreaderY
        };
        const elementOffset = {
            start: this.getRelativeStartPosition(element),
            top: geometryReader.offsetTop(element)
        };
        let offsetObject = null;
        if (windowScroll) {
            offsetObject = this.getRelativeCellPositionWithinWindow(fixedRowTop, fixedColumnStart, elementOffset, spreaderOffset);
        } else {
            offsetObject = this.getRelativeCellPositionWithinHolder(fixedRowTop, fixedRowBottom, fixedColumnStart, elementOffset, spreaderOffset);
        }
        if (INLINE_END_CLONE_TYPES.includes(this.type)) {
            // The cell lives in a clone that stands at the inline-end edge: its place is the clone's own
            // inline start (read from the rendered boxes, so the window-pinned and the element-positioned
            // clone answer alike) plus the cell's offset inside the clone.
            offsetObject = {
                ...offsetObject,
                start: _class_private_method_get(this, _getCloneInlineStart, getCloneInlineStart).call(this) + elementOffset.start
            };
        }
        return offsetObject;
    }
    /**
   * Get inline start value depending of direction.
   *
   * @param {HTMLElement} el Element.
   * @returns {number}
   */ getRelativeStartPosition(el) {
        const { geometryReader } = _class_private_field_get(this, _deps);
        if (!this.isRtl()) {
            return geometryReader.offsetLeft(el);
        }
        const offsetParentWidth = geometryReader.offsetWidth(geometryReader.offsetParent(el));
        return offsetParentWidth - geometryReader.offsetLeft(el) - geometryReader.offsetWidth(el);
    }
    /**
   * Calculates coordinates of the provided element, relative to the root Handsontable element within a table with window
   * as a scrollable element.
   *
   * @private
   * @param {boolean} onFixedRowTop `true` if the coordinates point to a place within the top fixed rows.
   * @param {boolean} onFixedColumn `true` if the coordinates point to a place within the fixed columns.
   * @param {number} elementOffset Offset position of the cell element.
   * @param {number} spreaderOffset Offset position of the spreader element.
   * @returns {{top: number, left: number}}
   */ getRelativeCellPositionWithinWindow(onFixedRowTop, onFixedColumn, elementOffset, spreaderOffset) {
        const { geometryReader } = _class_private_field_get(this, _deps);
        const wtViewport = _class_private_field_get(this, _deps).getWtViewport();
        const wtOverlays = _class_private_field_get(this, _deps).getWtOverlays();
        const absoluteRootElementPosition = geometryReader.getBoundingClientRect(_class_private_field_get(this, _deps).getWtTable().wtRootElement);
        // This overlay scrolls with the window on its own axis, but the master may still scroll its
        // holder on the other one (a definite `width` with no sized `height`, or `preventOverflow`).
        // `wtRootElement` does not move with that scroll, so subtract the master scroll from
        // spreader-based offsets on every holder-owned axis to align with the visible cell (#10403).
        const tableScrollPosition = {
            horizontal: wtViewport.isHorizontallyScrollableByWindow() ? 0 : wtOverlays.inlineStartOverlay.getScrollPosition(),
            vertical: wtViewport.isVerticallyScrollableByWindow() ? 0 : wtOverlays.topOverlay.getScrollPosition()
        };
        let horizontalOffset = 0;
        let verticalOffset = 0;
        if (!onFixedColumn) {
            horizontalOffset = spreaderOffset.start - tableScrollPosition.horizontal;
        } else {
            let absoluteRootElementStartPosition = absoluteRootElementPosition.left;
            if (this.isRtl()) {
                absoluteRootElementStartPosition = _class_private_field_get(this, _deps).rootWindow.innerWidth - (absoluteRootElementPosition.left + absoluteRootElementPosition.width + geometryReader.getScrollbarWidth());
            }
            horizontalOffset = absoluteRootElementStartPosition <= 0 ? -1 * absoluteRootElementStartPosition : 0;
        }
        if (onFixedRowTop && this.clone) {
            const absoluteOverlayPosition = geometryReader.getBoundingClientRect(this.clone.wtTable.TABLE);
            verticalOffset = absoluteOverlayPosition.top - absoluteRootElementPosition.top;
        } else {
            verticalOffset = spreaderOffset.top - tableScrollPosition.vertical;
        }
        return {
            start: elementOffset.start + horizontalOffset,
            top: elementOffset.top + verticalOffset
        };
    }
    /**
   * Calculates coordinates of the provided element, relative to the root Handsontable element within a table with window
   * as a scrollable element.
   *
   * @private
   * @param {boolean} onFixedRowTop `true` if the coordinates point to a place within the top fixed rows.
   * @param {boolean} onFixedRowBottom `true` if the coordinates point to a place within the bottom fixed rows.
   * @param {boolean} onFixedColumn `true` if the coordinates point to a place within the fixed columns.
   * @param {number} elementOffset Offset position of the cell element.
   * @param {number} spreaderOffset Offset position of the spreader element.
   * @returns {{top: number, left: number}}
   */ getRelativeCellPositionWithinHolder(onFixedRowTop, onFixedRowBottom, onFixedColumn, elementOffset, spreaderOffset) {
        const wtViewport = _class_private_field_get(this, _deps).getWtViewport();
        const wtOverlays = _class_private_field_get(this, _deps).getWtOverlays();
        // The mirror of the guard in `getRelativeCellPositionWithinWindow`. This path runs whenever ANY
        // axis is holder-owned, which in split mode includes a grid whose other axis scrolls with the
        // window. That axis' `getScrollPosition()` returns the window scroll, and `wtRootElement` moves
        // with the page too, so subtracting it would offset the result by the whole page scroll.
        const tableScrollPosition = {
            horizontal: wtViewport.isHorizontallyScrollableByWindow() ? 0 : wtOverlays.inlineStartOverlay.getScrollPosition(),
            vertical: wtViewport.isVerticallyScrollableByWindow() ? 0 : wtOverlays.topOverlay.getScrollPosition()
        };
        let horizontalOffset = 0;
        let verticalOffset = 0;
        if (!onFixedColumn) {
            horizontalOffset = tableScrollPosition.horizontal - spreaderOffset.start;
        }
        if (onFixedRowBottom && this.clone) {
            const { geometryReader } = _class_private_field_get(this, _deps);
            const absoluteRootElementPosition = geometryReader.getBoundingClientRect(_class_private_field_get(this, _deps).getWtTable().wtRootElement);
            const absoluteOverlayPosition = geometryReader.getBoundingClientRect(this.clone.wtTable.TABLE); // todo refactoring: DEMETER
            verticalOffset = absoluteOverlayPosition.top * -1 + absoluteRootElementPosition.top;
        } else if (!onFixedRowTop) {
            verticalOffset = tableScrollPosition.vertical - spreaderOffset.top;
        }
        return {
            start: elementOffset.start - horizontalOffset,
            top: elementOffset.top - verticalOffset
        };
    }
    /**
   * Make a clone of table for overlay.
   *
   * @returns {Clone}
   */ makeClone() {
        if (CLONE_TYPES.indexOf(this.type) === -1) {
            throwWithCause(`Clone type "${this.type}" is not supported.`);
        }
        const wtTable = _class_private_field_get(this, _deps).getWtTable();
        const { wtSettings } = this;
        const { rootDocument } = _class_private_field_get(this, _deps);
        const clone = rootDocument.createElement('div');
        const clonedTable = rootDocument.createElement('table');
        const tableParent = wtTable.wtRootElement.parentNode;
        if (!tableParent) {
            throwWithCause('The Walkontable root element has no parent node.');
        }
        clone.className = `${CLONE_CLASS_NAMES.get(this.type)} handsontable`;
        clone.setAttribute('dir', this.isRtl() ? 'rtl' : 'ltr');
        clone.style.position = 'absolute';
        clone.style.top = '0';
        clone.style.overflow = 'visible';
        // The clones of the end columns stand at the inline-end edge, every other clone at the inline-start one.
        // Physical sides: the inline start is the left edge in LTR and the right edge in RTL.
        const atInlineEnd = INLINE_END_CLONE_TYPES.includes(this.type);
        if (this.isRtl() !== atInlineEnd) {
            clone.style.right = '0';
        } else {
            clone.style.left = '0';
        }
        if (wtSettings.getSetting('ariaTags')) {
            setAttribute(clone, [
                A11Y_PRESENTATION()
            ]);
        }
        clonedTable.className = wtTable.TABLE.className;
        // Clone the main table's `role` attribute to the cloned table.
        const mainTableRole = wtTable.TABLE.getAttribute('role');
        if (mainTableRole) {
            clonedTable.setAttribute('role', mainTableRole);
        }
        clone.appendChild(clonedTable);
        tableParent.appendChild(clone);
        this.mainTableScrollableElement = _class_private_method_get(this, _computeMainScrollableElement, computeMainScrollableElement).call(this);
        // Create a new instance of the Walkontable class
        return new Clone(clonedTable, this.wtSettings, createCloneDeps(_class_private_field_get(this, _deps), this));
    }
    /**
   * Refresh/Redraw overlay.
   *
   * @param {boolean} [fastDraw=false] When `true`, try to refresh only the positions of borders without rerendering
   *                                   the data. It will only work if Table.draw() does not force
   *                                   rendering anyway.
   */ refresh(fastDraw = false) {
        if (this.needFullRender && this.clone) {
            const cloneSource = this.clone.cloneSource;
            cloneSource.activeOverlayName = this.clone.wtTable.name;
            this.clone.draw(fastDraw);
            cloneSource.activeOverlayName = 'master';
        }
    }
    /**
   * Reset overlay styles to initial values.
   */ reset() {
        if (!this.clone) {
            return;
        }
        // Back out of the rail too: a clone in normal flow with its width cleared would stretch to the
        // rail's full width, where an absolutely positioned one shrinks to its empty table.
        _class_private_field_get(this, _rail)?.release();
        const holder = this.clone.wtTable.holder; // todo refactoring: DEMETER
        const hider = this.clone.wtTable.hider; // todo refactoring: DEMETER
        const holderStyle = holder.style;
        const hiderStyle = hider.style;
        const rootStyle = holder.parentNode.style;
        [
            holderStyle,
            hiderStyle,
            rootStyle
        ].forEach((style)=>{
            style.width = '';
            style.height = '';
        });
    }
    /**
   * Determine if Walkontable is running in RTL mode.
   *
   * @returns {boolean}
   */ isRtl() {
        return this.wtSettings.getSetting('rtlMode');
    }
    /**
   * Destroy overlay instance.
   */ destroy() {
        // Every clone owns its own `Event` instance, and only the master's is reached by
        // `CoreAbstract#destroy()`. Destroying it here clears the timers the clone armed - the 200 ms
        // momentum-scroll timer (registered on touch devices), plus the double-click and long-press
        // ones. Left pending, the momentum timer fires after `Core#destroy()` and calls
        // `runHooks('afterMomentumScroll')` on a destroyed instance, which throws (issue #13120).
        if (this.clone instanceof Clone) {
            this.clone.wtEvent.destroy();
        }
        this.clone?.eventManager.destroy(); // todo check if it is good place for that operation
    }
    /**
   * @param {OverlayDeps} deps The overlay module dependencies.
   * @param {CLONE_TYPES_ENUM} type The overlay type name (clone name).
   */ constructor(deps, type){
        _class_private_method_init(this, _resolveTrimmingContainer);
        _class_private_method_init(this, _computeMainScrollableElement);
        _class_private_method_init(this, _ownsWindowScroll);
        _class_private_method_init(this, _getCloneInlineStart);
        _class_private_field_init(this, _deps, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _axis, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _clearanceStrips, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _rail, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _clearanceStrips, null);
        _class_private_field_set(this, _rail, null);
        defineGetter(this, 'wot', deps.wot, {
            writable: false
        });
        _class_private_field_set(this, _deps, deps);
        this.facadeGetter = deps.facadeGetter;
        this.wtSettings = deps.wtSettings;
        const { TABLE, hider, spreader, holder, wtRootElement } = deps.getWtTable();
        this.type = type;
        this.TABLE = TABLE;
        this.hider = hider;
        this.spreader = spreader;
        this.holder = holder;
        this.wtRootElement = wtRootElement;
        _class_private_field_set(this, _axis, Overlay.axisOf(type));
        this.trimmingContainer = _class_private_method_get(this, _resolveTrimmingContainer, resolveTrimmingContainer).call(this);
        this.needFullRender = this.shouldBeRendered();
        this.clone = this.makeClone();
    }
}
function resolveTrimmingContainer() {
    const base = this.hider.parentNode?.parentNode ?? this.hider;
    if (_class_private_field_get(this, _axis) === null) {
        return getTrimmingContainer(base);
    }
    return resolveAxisOwner(base, _class_private_field_get(this, _axis), this.wtSettings.getSetting('preventOverflow'));
}
function computeMainScrollableElement() {
    const wtTable = _class_private_field_get(this, _deps).getWtTable();
    const { rootWindow, geometryReader } = _class_private_field_get(this, _deps);
    const tableParent = wtTable.wtRootElement.parentNode;
    const parentStyle = tableParent && tableParent.nodeType === 1 ? geometryReader.getComputedStyle(tableParent) : null;
    const traps = (value)=>value === 'hidden' || value === 'clip';
    if (_class_private_field_get(this, _axis) === null) {
        if (parentStyle && traps(parentStyle.getPropertyValue('overflow'))) {
            return wtTable.holder;
        }
        return getScrollableElement(wtTable.TABLE);
    }
    if (this.trimmingContainer === rootWindow && _class_private_method_get(this, _ownsWindowScroll, ownsWindowScroll).call(this)) {
        return rootWindow;
    }
    if (parentStyle && traps(parentStyle.getPropertyValue(_class_private_field_get(this, _axis) === 'x' ? 'overflow-x' : 'overflow-y'))) {
        return wtTable.holder;
    }
    return getScrollableElement(wtTable.TABLE);
}
function ownsWindowScroll() {
    if (_class_private_field_get(this, _axis) === 'y') {
        return true;
    }
    const verticalOwner = resolveAxisOwner(this.wtRootElement, 'y', this.wtSettings.getSetting('preventOverflow'));
    return !isHTMLElement(verticalOwner);
}
function getCloneInlineStart() {
    const { geometryReader } = _class_private_field_get(this, _deps);
    const rootRect = geometryReader.getBoundingClientRect(_class_private_field_get(this, _deps).getWtTable().wtRootElement);
    const cloneRect = geometryReader.getBoundingClientRect(this.clone.wtTable.holder.parentNode);
    return this.isRtl() ? rootRect.right - cloneRect.right : cloneRect.left - rootRect.left;
}
