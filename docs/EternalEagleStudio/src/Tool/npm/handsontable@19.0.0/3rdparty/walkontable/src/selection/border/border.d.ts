import type { WalkontableInstance } from '../../types';
import type EventManager from '../../../../../eventManager';
import type { BorderInstanceSettings, CornerDefaultStyle, SelectionHandles, AdjustHandles, MoveZone } from './types';
import type { InteriorEdges, RenderedBand } from './utils';
import type { Overlay } from '../../overlay/regions/_base';
import type { AdjustHandleEdge, AdjustHandlesAxisLayout, AdjustHandlesLayout, AxisVisibleRange, CornerCellLayout } from './adjustHandlesOwnership';
/**
 * A selection box in container-relative pixels, as `measure()` computes it for the border edges.
 */
interface SelectionBox {
    top: number;
    inlineStart: number;
    width: number;
    height: number;
}
/**
 * What `measure()` resolved about the edge-adjustment handles before it wrote any style: which edges
 * this overlay draws, and the box they are centered on.
 */
interface AdjustHandlesPlan {
    owned: Record<AdjustHandleEdge, boolean>;
    box: SelectionBox;
}
/**
 * Everything `Border#paint()` needs, read by `Border#measure()` before any border writes a style.
 */
interface BorderMeasurement {
    fromRow: number;
    fromColumn: number;
    toRow: number;
    toColumn: number;
    toTDEl: HTMLElement;
    toOffset: {
        top: number;
        left: number;
    };
    isMultiple: boolean;
    isRtl: boolean;
    top: number;
    inlineStartPos: number;
    width: number;
    height: number;
    adjustHandlesPlan: AdjustHandlesPlan | null;
    firstRenderedRow: number;
    lastRenderedRow: number;
    firstRenderedColumn: number;
    lastRenderedColumn: number;
    tableSize: {
        width: number;
        height: number;
    } | null;
    mergedBlockEdges: {
        checkRow: number;
        checkCol: number;
        interiorEdges: InteriorEdges | null;
    };
    handlesOwnership: MultipleSelectionHandlesOwnership;
}
/**
 * Which of the two mobile selection handles an overlay draws (DEV-749).
 */
interface MultipleSelectionHandlesOwnership {
    top: boolean;
    bottom: boolean;
}
/**
 * A cell's document position and outer size.
 */
interface DOMRectLike {
    top: number;
    left: number;
    width: number;
    height: number;
}
/**
 *
 */
declare class Border {
    /**
     * @type {EventManager}
     */
    eventManager: EventManager;
    /**
     * @type {WalkontableInstance}
     */
    wot: WalkontableInstance;
    /**
     * @type {BorderInstanceSettings}
     */
    settings: BorderInstanceSettings;
    /**
     * @type {boolean}
     */
    mouseDown: boolean;
    /**
     * @type {HTMLDivElement | null}
     */
    main: HTMLDivElement | null;
    /**
     * @type {HTMLElement | null}
     */
    top: HTMLElement | null;
    /**
     * @type {HTMLElement | null}
     */
    bottom: HTMLElement | null;
    /**
     * @type {HTMLElement | null}
     */
    start: HTMLElement | null;
    /**
     * @type {HTMLElement | null}
     */
    end: HTMLElement | null;
    /**
     * @type {CSSStyleDeclaration | null}
     */
    topStyle: CSSStyleDeclaration | null;
    /**
     * @type {CSSStyleDeclaration | null}
     */
    bottomStyle: CSSStyleDeclaration | null;
    /**
     * @type {CSSStyleDeclaration | null}
     */
    startStyle: CSSStyleDeclaration | null;
    /**
     * @type {CSSStyleDeclaration | null}
     */
    endStyle: CSSStyleDeclaration | null;
    /**
     * @type {CornerDefaultStyle}
     */
    cornerDefaultStyle: CornerDefaultStyle;
    /**
     * @type {number}
     */
    cornerCenterPointOffset: number;
    /**
     * @type {HTMLElement | null}
     */
    corner: HTMLElement | null;
    /**
     * @type {CSSStyleDeclaration | null}
     */
    cornerStyle: CSSStyleDeclaration | null;
    /**
     * Where the fill handle was drawn when {@link Border#getCornerScrollbarShift} moved it, in the
     * coordinates of the handle's own style (`inlineStart` in the inline position property, `top`), or
     * `null` on an axis it did not move. The resize pills read it so they do not sit on the moved handle.
     */
    cornerScrollbarAvoidance: {
        inlineStart: number | null;
        top: number | null;
    };
    /**
     * Created in the constructor only when `isMobileOrIpadOS()` is true. Guard every use —
     * `isIpadOS()` reads `navigator.maxTouchPoints` live, so Chrome device toolbar can flip
     * it after construction and leave this undefined.
     *
     * @type {SelectionHandles | undefined}
     */
    selectionHandles: SelectionHandles | undefined;
    /**
     * Created lazily on the first `appear()` whose visibility predicate resolves truthy, so it stays
     * `undefined` while the `selectionHandles` option is off.
     *
     * @type {AdjustHandles | undefined}
     */
    adjustHandles: AdjustHandles | undefined;
    /**
     * Created lazily on the first `appear()` whose visibility predicate resolves truthy, so it stays
     * `undefined` while the `moveCells` option is off.
     *
     * @type {MoveZone | undefined}
     */
    moveZone: MoveZone | undefined;
    /**
     * @type {boolean}
     */
    disabled: boolean;
    /**
     * @param {WalkontableFacade} wotInstance The Walkontable instance.
     * @param {object} settings The border settings.
     */
    constructor(wotInstance: WalkontableInstance, settings: BorderInstanceSettings);
    /**
     * Register all necessary events.
     */
    registerListeners(): void;
    /**
     * Mouse down listener.
     *
     * @private
     */
    onMouseDown(): void;
    /**
     * Mouse up listener.
     *
     * @private
     */
    onMouseUp(): void;
    /**
     * Mouse enter listener for fragment selection functionality.
     *
     * @private
     * @param {Event} event Dom event.
     * @param {HTMLElement} parentElement Part of border element.
     */
    onMouseEnter(event: MouseEvent, parentElement: HTMLElement): void;
    /**
     * Create border elements.
     *
     * @param {object} settings The border settings.
     */
    createBorders(settings: BorderInstanceSettings): void;
    /**
     * Create multiple selector handler for mobile devices.
     */
    createMultipleSelectorHandles(): void;
    /**
     * Creates the four edge-adjustment handle elements used by the `selectionHandles` feature.
     * Visual styling (size, background, border, border-radius, cursor, z-index) is driven entirely
     * by CSS via the `--ht-cell-selection-handle-*` tokens defined in the theme stylesheets.
     * JS sets only `display:none` (initial hidden state) and the positioning `top`/`left` values
     * during `positionAdjustHandles`. Class names (`wtSelectionHandle--<edge>`) carry orientation.
     *
     * Called lazily from `appear()` on the first draw whose `adjustHandlesVisible` predicate resolves
     * truthy, so the elements never exist for instances that leave `selectionHandles` off. Because
     * `registerListeners` has already run by then, each handle attaches its own `mousedown` listener
     * here.
     *
     * @returns {AdjustHandles} The created handle set, so the caller can use it without a null check.
     */
    createAdjustHandles(): AdjustHandles;
    /**
     * Creates the four edge move-zone band elements. Each band is a thin overlay div positioned along
     * one selection edge. Hovering a band shows a `grab` cursor; a `mousedown` on a band calls the
     * `onSelectionEdgeMouseDown` Walkontable setting so the core can initiate a move drag.
     *
     * Bands sit at z-index 100 — below the resize pills (z-index 115) and below the autofill fill
     * handle (`.wtBorder.corner`, z-index 110), so both keep winning their own pixels in the corner
     * regions where the bands overlap them. All four bands are created hidden; `positionMoveZone`
     * + `appear` control their visibility.
     *
     * Called lazily from `appear()` on the first draw whose `moveEnabled` predicate resolves truthy,
     * so the bands never exist for instances that leave `moveCells` off.
     *
     * @private
     */
    createMoveZone(): void;
    /**
     * Positions the four move-zone bands along the selection edges. Each band is `MOVE_ZONE_THICKNESS`
     * pixels tall (or wide for the vertical bands) and centered on its respective edge line. RTL layout
     * is handled by using `right` instead of `left` for the inline axis, mirroring `positionAdjustHandles`.
     *
     * Only the bands in `owned` are shown. A selection that crosses a freeze line is drawn once per
     * overlay, each slice clamped to what that overlay renders, and a band on a clamped edge would sit
     * on the freeze line inside the selection (see `getMoveZoneOwnership`).
     *
     * @private
     * @param {number} top The selection border top (px, container-relative).
     * @param {number} inlineStart The selection border inline-start (px, container-relative).
     * @param {number} width The selection border width (px).
     * @param {number} height The selection border height (px).
     * @param {object} owned One flag per edge (`top`, `bottom`, `start`, `end`), `true` for a band this
     * overlay draws.
     */
    positionMoveZone(top: number, inlineStart: number, width: number, height: number, owned: Record<AdjustHandleEdge, boolean>): void;
    /**
     * Checks if the given coordinates are south-east of the area selection. If `true` then
     * the fill handler should be visible.
     *
     * @param {number} row The visual row index.
     * @param {number} col The visual column index.
     * @returns {boolean}
     */
    isSouthEastOfAreaSelection(row: number, col: number): boolean;
    /**
     * @param {number} fromRow The renderable row index of the selection's top-left corner.
     * @param {number} fromCol The renderable column index of the selection's top-left corner.
     * @param {number} toRow The renderable row index of the selection's bottom-right corner.
     * @param {number} toCol The renderable column index of the selection's bottom-right corner.
     * @param {number} top The top position of the handler.
     * @param {number} left The left position of the handler.
     * @param {number} width The width of the handler.
     * @param {number} height The height of the handler.
     * @param {boolean} [rendersBottomEnd=true] Whether this overlay renders the selection's bottom-end
     *   corner. `false` for an overlay that renders only part of a merged block, whose own box ends on a
     *   freeze line inside the block (DEV-143); the bottom handle belongs to the overlay that renders
     *   the block's real corner.
     * @param {{width: number, height: number}|null} [tableSize] The table size `measure()` read, so the
     *   handles are positioned without a geometry read between style writes.
     * @param {{top: boolean, bottom: boolean}} [ownership] Which handles this overlay owns, by the pane
     *   that holds each handle's corner cell (DEV-749, {@link Border#getMultipleSelectionHandlesOwnership}).
     *   The bottom handle is drawn only when this overlay also renders the bottom-end corner
     *   (`rendersBottomEnd`).
     */
    updateMultipleSelectionHandlesPosition(fromRow: number, fromCol: number, toRow: number, toCol: number, top: number, left: number, width: number, height: number, rendersBottomEnd?: boolean, tableSize?: {
        width: number;
        height: number;
    } | null, ownership?: MultipleSelectionHandlesOwnership): void;
    /**
     * Tells which of the two mobile selection handles this overlay draws. Each handle is drawn only by
     * the overlay that owns its corner cell: the top handle by the owner of the selection's top-start
     * cell, the bottom handle by the owner of its bottom-end cell. The master also renders the frozen
     * panes' cells under the clones, and its copy would hang out past the freeze line into its own
     * visible area, next to the clone's copy (DEV-749).
     *
     * Resolved once per draw in {@link Border#measure}, from the fixed-pane settings alone: the segments
     * need no visible range and no geometry read. A border without mobile handles owns none.
     *
     * @private
     * @param {number[]} corners The raw `[fromRow, fromColumn, toRow, toColumn]` corners.
     * @param {number} checkRow The row of the selection's real bottom-end corner (a merged block's own).
     * @param {number} checkCol The column of the selection's real bottom-end corner.
     * @returns {{top: boolean, bottom: boolean}}
     */
    getMultipleSelectionHandlesOwnership(corners: number[], checkRow: number, checkCol: number): MultipleSelectionHandlesOwnership;
    /**
     * Returns the segments of one axis and the one this overlay renders, without the visible range
     * {@link Border#getAdjustHandlesAxisLayout} also reads.
     *
     * @private
     * @param {'row'|'column'} axis The axis to resolve.
     * @returns {{main: number[], overlaySegment: string}}
     */
    getCornerCellAxisLayout(axis: 'row' | 'column'): CornerCellLayout['row'];
    /**
     * Tells whether this overlay's top mobile selection handle, drawn hanging outside the selection's
     * top-start corner, would land under an overlay clone.
     *
     * The question is which clone renders, not how many rows or columns are frozen, and the two are
     * not the same: with `fixedRowsTop: 0` and column headers on, the `top` clone still renders and
     * row 0's top edge sits flush against it, exactly where row `fixedRowsTop` sits with a frozen
     * pane. {@link Border#isFrozenBoundaryEdge} answers the narrower freeze-line question and is
     * therefore wrong here. The test applies to every overlay that is on the scrollable side of the
     * axis, not only to the master: the `inline_start` clone owns the handles of its frozen cells
     * (DEV-749), and the `top_inline_start_corner` clone covers the top handle of its row
     * `fixedRowsTop` just as the `top` clone does for the master's.
     *
     * An overlay on the END side of an axis (the `bottom` clone, the `inline_end` clone, and their
     * corners) owns the handles of its first track too, and its `.wtHolder` clips a handle hanging out
     * past that track's start edge. So the handle is pulled inside there as well
     * ({@link Border#isFirstTrackOfEndPane}). Before DEV-749 the master's copy reached past the freeze
     * line into the master's visible area once the grid was scrolled to the end.
     *
     * @private
     * @param {'row'|'column'} axis The clone axis to test (`row` for `top`, `column` for `inline_start`).
     * @param {number} fromIndex The selection's top (`row`) or inline-start (`column`) corner index.
     * @returns {boolean}
     */
    isTopHandleOccludedByClone(axis: 'row' | 'column', fromIndex: number): boolean;
    /**
     * Mirror of {@link Border#isBottomHandleOccludedByClone} on the inline axis: whether the bottom
     * handle of a cell in the last scrollable column would hang into the `inline_end` clone, which
     * paints over every overlay on the scrollable side of the column axis.
     *
     * @private
     * @param {number} toColumn The selection's end corner column index, as drawn by this table.
     * @returns {boolean}
     */
    isBottomHandleOccludedByInlineEndClone(toColumn: number): boolean;
    /**
     * Tells whether an index is the first track of the frozen end pane on one axis: the first
     * `fixedRowsBottom` row or the first `fixedColumnsEnd` column.
     *
     * @private
     * @param {'row'|'column'} axis The axis to test.
     * @param {number} index The renderable index.
     * @returns {boolean}
     */
    isFirstTrackOfEndPane(axis: 'row' | 'column', index: number): boolean;
    /**
     * Mirror of {@link Border#isTopHandleOccludedByClone} for the bottom mobile selection handle,
     * which hangs past the selection's bottom-end corner and so meets the `bottom` clone rather than
     * the `top` one. No headers case here: the `bottom` clone renders only for `fixedRowsBottom`.
     *
     * @private
     * @param {number} toRow The selection's bottom corner row index, as drawn by this table.
     * @returns {boolean}
     */
    isBottomHandleOccludedByClone(toRow: number): boolean;
    /**
     * Tells whether a selection edge lands exactly on a frozen-pane boundary and is therefore owned by
     * the frozen overlay. Depends only on the fixed-pane settings and the raw corner, so every overlay
     * evaluates it on identical inputs.
     *
     * @private
     * @param {'row'|'column'} axis The freeze axis to test (`row` → `fixedRowsTop`, `column` → `fixedColumnsStart`).
     * @param {number} fromIndex The selection's top (`row`) or inline-start (`column`) corner index.
     * @returns {boolean}
     */
    isFrozenBoundaryEdge(axis: 'row' | 'column', fromIndex: number): boolean;
    /**
     * Tells whether a selection's bottom or end edge lands immediately before a top or start frozen pane.
     *
     * @private
     * @param {'row'|'column'} axis The freeze axis to test.
     * @param {number} toIndex The selection's bottom (`row`) or inline-end (`column`) corner index.
     * @returns {boolean}
     */
    isFrozenStartBoundaryOppositeEdge(axis: 'row' | 'column', toIndex: number): boolean;
    /**
     * Tells whether the selection's boundary corner (the cell flush with a frozen-pane line) has
     * scrolled behind the frozen pane in the master viewport. The frozen overlay can't detect this
     * itself (its rendered range is sticky), so we consult the scroll-aware master and stop drawing the
     * edge once the cell is occluded by the pane.
     *
     * @private
     * @param {'row'|'column'} axis The freeze axis to test (`row` → vertical, `column` → horizontal).
     * @param {number} fromIndex The selection's boundary corner index on that axis.
     * @returns {boolean} `true` when the boundary corner is scrolled out (edge must not be drawn).
     */
    isBoundaryCornerScrolledOut(axis: 'row' | 'column', fromIndex: number): boolean;
    /**
     * Mirror of {@link Border#isFrozenBoundaryEdge} for the bottom freeze line: tells whether the
     * selection's bottom edge lands exactly on the `fixedRowsBottom` boundary (the line between the last
     * non-frozen row and the first bottom-frozen row), and is therefore owned by the bottom overlay.
     *
     * @private
     * @param {number} toIndex The selection's bottom corner row index.
     * @returns {boolean}
     */
    isFrozenBottomBoundaryEdge(toIndex: number): boolean;
    /**
     * Mirror of {@link Border#isFrozenStartBoundaryOppositeEdge} for the bottom freeze line: tells
     * whether the selection's top edge lands exactly on the `fixedRowsBottom` boundary (the selection
     * starts at the first bottom-frozen row), so the top handle sits on the freeze line and must be
     * suppressed there like every other frozen-seam edge.
     *
     * @private
     * @param {number} fromIndex The selection's top corner row index.
     * @returns {boolean}
     */
    isFrozenBottomBoundaryOppositeEdge(fromIndex: number): boolean;
    /**
     * Inline-end mirror of {@link Border#isFrozenBottomBoundaryEdge}: tells whether the selection's
     * inline-end edge lands exactly on the `fixedColumnsEnd` boundary (the line between the last
     * scrollable column and the first end column), and is therefore owned by the end overlay.
     *
     * @private
     * @param {number} toIndex The selection's inline-end corner column index.
     * @returns {boolean}
     */
    isFrozenEndBoundaryEdge(toIndex: number): boolean;
    /**
     * Inline-end mirror of {@link Border#isFrozenBottomBoundaryOppositeEdge}: tells whether the
     * selection's inline-start edge lands exactly on the `fixedColumnsEnd` boundary (the selection starts
     * at the first end column), so the start handle sits on the freeze line and must be suppressed there
     * like every other frozen-seam edge.
     *
     * @private
     * @param {number} fromIndex The selection's inline-start corner column index.
     * @returns {boolean}
     */
    isFrozenEndBoundaryOppositeEdge(fromIndex: number): boolean;
    /**
     * Tells whether scrolling lined a track up with a freeze line on this draw: the master shows it whole on that
     * side of its viewport and no other track is partly hidden there, so the track's edge touches the frozen area.
     * Read from the visible ranges the draw snapshots before any overlay draws its selection
     * (`Overlays#selectionVisibleRange`), so every overlay decides on the same scroll state and no geometry is read.
     *
     * @private
     * @param {'row'|'column'} axis The axis of the track.
     * @param {0|1} side `0` for the top or inline-start side of the viewport, `1` for the bottom or inline-end side.
     * @param {number} index The track's index.
     * @returns {boolean}
     */
    isTrackLinedUpWithFreezeLine(axis: 'row' | 'column', side: 0 | 1, index: number): boolean;
    /**
     * Tells whether the selection's top (`row`) or inline-start (`column`) edge lies on the `fixedRowsTop` or
     * `fixedColumnsStart` freeze line: the selection starts at the first track after the frozen ones
     * ({@link Border#isFrozenBoundaryEdge}), or at a later track that scrolling lined up with the frozen area.
     * The master and the frozen overlay then draw the edge's two halves around the line, as for the first track.
     * Never true for a custom border: the frozen overlays draw no copy of it, so its edge is not on the line.
     *
     * @private
     * @param {'row'|'column'} axis The freeze axis to test.
     * @param {number} fromIndex The selection's top (`row`) or inline-start (`column`) corner index.
     * @returns {boolean}
     */
    isEdgeOnStartFreezeLine(axis: 'row' | 'column', fromIndex: number): boolean;
    /**
     * Tells whether the selection's inline-end edge lies on the `fixedColumnsEnd` freeze line: its column is a
     * scrollable one lined up with the end band. The end clones' first column reaches one pixel over the line
     * (`TableRenderer#getFreezeLineOverlap`), so that column's own border is the line, and the end clones draw the
     * edge's pixels there (see {@link Border#drawFrozenBoundaryEdge}).
     *
     * @private
     * @param {number} toColumn The selection's inline-end column index.
     * @returns {boolean}
     */
    isEdgeOnEndFreezeLine(toColumn: number): boolean;
    /**
     * Tells whether scrolling lined a scrollable row up with the `fixedRowsBottom` freeze line: the row ends where
     * the bottom clone starts. The bottom clone's first row draws its own top border one pixel above the height the
     * row calculators count, over the lined-up row's bottom border, so that border's pixel is the freeze line.
     *
     * That holds while the clone's first row has no height of its own. With one, the clone is as tall as counted
     * and the lined-up row keeps its own border in view above the clone, so the row is treated as any other
     * (`Overlays#bottomCloneCoversLinedUpRow` says which, once per draw).
     *
     * @private
     * @param {number} toRow The row index.
     * @returns {boolean}
     */
    isRowLinedUpWithBottomFreezeLine(toRow: number): boolean;
    /**
     * Block-axis mirror of {@link Border#isEdgeOnEndFreezeLine}: tells whether the selection's bottom edge lies on
     * the `fixedRowsBottom` freeze line. Its row is the last scrollable one ({@link Border#isFrozenBottomBoundaryEdge}),
     * or an earlier one that scrolling lined up with the bottom rows. The master and the bottom overlay then draw
     * the edge's two halves around the line.
     *
     * @private
     * @param {number} toRow The selection's bottom row index.
     * @returns {boolean}
     */
    isEdgeOnBottomFreezeLine(toRow: number): boolean;
    /**
     * Tells whether this border draws a `customBorders` range rather than a selection.
     *
     * @private
     * @returns {boolean}
     */
    isCustomBorder(): boolean;
    /**
     * Resolves the last column of the selection's bottom-end cell, past a merged block. A selected merged cell
     * reaches the border as its first cell only, so a block that starts on the column lined up with the end band
     * but runs into the band does not end there: the end clones draw its outline themselves.
     *
     * @private
     * @param {number} toRow The selection's bottom row index.
     * @param {number} toColumn The selection's inline-end column index.
     * @returns {number}
     */
    getBlockEndColumn(toRow: number, toColumn: number): number;
    /**
     * Mirror of {@link Border#isBoundaryCornerScrolledOut} for the bottom freeze line: tells whether the
     * selection's bottom boundary cell has scrolled behind the bottom frozen pane in the master viewport
     * (it then drops below the last visible master row), so the edge must not be drawn.
     *
     * @private
     * @param {number} toIndex The selection's bottom boundary corner row index.
     * @returns {boolean} `true` when the boundary corner is scrolled out (edge must not be drawn).
     */
    isBottomBoundaryCornerScrolledOut(toIndex: number): boolean;
    /**
     * Draws the selection-border edge(s) that lie exactly on a frozen-pane boundary, where the master
     * renders them on the freeze line under the occluding frozen overlay. Re-draws each such edge
     * inside the frozen overlay(s) that own it (clamped to each overlay's rendered range), while
     * `appear` hides the matching master edge so exactly one line is drawn per segment.
     *
     * @param {number[]} corners The selection corners `[fromRow, fromColumn, toRow, toColumn]`.
     * @returns {boolean} `true` when a boundary edge was drawn (regular drawing should be skipped).
     */
    drawFrozenBoundaryEdge(corners: number[]): boolean;
    /**
     * Shared inline-axis writer for the row/bottom freeze edges. Given the boundary cells and an
     * already-resolved vertical position, writes the horizontal anchor + width (RTL-aware) on the
     * supplied border element and reveals it. The top and bottom freeze edges differ only in which
     * gridline they sit on and which element they reuse, so they delegate the identical inline math
     * here. Cheap range/cell-lookup guards run before any reflow-forcing `geometryReader.offset()`, so non-drawing
     * calls leave the styles untouched.
     *
     * @private
     * @param {number} boundaryRow The row whose edge carries the freeze line.
     * @param {CSSStyleDeclaration} style The border element to position (`topStyle` or `bottomStyle`).
     * @param {number} firstColumn The first column index to span (clamped to the overlay).
     * @param {number} lastColumn The last column index to span (clamped to the overlay).
     * @param {boolean} isRtl Whether the grid is rendered right-to-left.
     * @param {number} delta The along-axis length extension (`ceil(borderWidth / 2)`).
     * @param {Function} resolveTop Resolves the edge's `top` (px) from the boundary cell and offsets.
     * @returns {boolean} `true` when the edge was drawn.
     */
    drawHorizontalFreezeEdge(boundaryRow: number, style: CSSStyleDeclaration, firstColumn: number, lastColumn: number, isRtl: boolean, delta: number, resolveTop: (boundaryTD: HTMLElement, boundaryOffset: {
        top: number;
        left: number;
    }, containerTop: number) => number): boolean;
    /**
     * Resolves how far a row freeze edge starts before its first cell: `1` overlaps the border shared with
     * the previous column, mirroring `appear`, and `0` starts on the cell itself. Column 0 has no previous
     * column. In the end corners the band's first cell draws the end freeze line itself at every scroll offset
     * (`TableRenderer#getFreezeLineOverlap`), and a shift would stick out one pixel past that line, outside the
     * selection. An edge that starts on a later column of the band keeps the shift, onto the gridline the column
     * before it draws. Decided by index, not read from the cell's border: an RTL numeric or time cell
     * (`dir="ltr"`) has that border on the other side.
     *
     * @private
     * @param {number} firstColumn The first column index the edge spans.
     * @returns {number}
     */
    getFreezeEdgeStartShift(firstColumn: number): number;
    /**
     * Draws the selection's top edge on the row freeze line across the given (clamped) column span,
     * anchored one pixel inside the freeze line by a constant so borders of different widths line up.
     *
     * @private
     * @param {number} firstColumn The first column index to span (clamped to the overlay).
     * @param {number} lastColumn The last column index to span (clamped to the overlay).
     * @param {boolean} isRtl Whether the grid is rendered right-to-left.
     * @param {number} delta The along-axis length extension (`ceil(borderWidth / 2)`).
     * @returns {boolean} `true` when the edge was drawn.
     */
    drawRowFreezeEdge(firstColumn: number, lastColumn: number, isRtl: boolean, delta: number): boolean;
    /**
     * Mirror of {@link Border#drawRowFreezeEdge} for the bottom freeze line: draws the selection's
     * bottom edge on the `fixedRowsBottom` line across the given (clamped) column span. The boundary
     * cell is the FIRST bottom-frozen row, and the freeze line is its TOP edge (= bottom of the last
     * non-frozen row). Uses the `bottom` border element.
     *
     * @private
     * @param {number} firstColumn The first column index to span (clamped to the overlay).
     * @param {number} lastColumn The last column index to span (clamped to the overlay).
     * @param {boolean} isRtl Whether the grid is rendered right-to-left.
     * @param {number} delta The along-axis length extension (`ceil(borderWidth / 2)`).
     * @returns {boolean} `true` when the edge was drawn.
     */
    drawRowFreezeBottomEdge(firstColumn: number, lastColumn: number, isRtl: boolean, delta: number): boolean;
    /**
     * Draws the selection's inline-start edge on the column freeze line across the given (clamped) row
     * span, anchored one pixel inside the freeze line by a constant so borders of different widths line
     * up. Guard/reflow behavior mirrors `drawRowFreezeEdge`.
     *
     * @private
     * @param {number} firstRow The first row index to span (clamped to the overlay).
     * @param {number} lastRow The last row index to span (clamped to the overlay).
     * @param {boolean} isRtl Whether the grid is rendered right-to-left.
     * @param {number} delta The along-axis length extension (`ceil(borderWidth / 2)`).
     * @returns {boolean} `true` when the edge was drawn.
     */
    drawColumnFreezeEdge(firstRow: number, lastRow: number, isRtl: boolean, delta: number): boolean;
    /**
     * Draws the selection's inline-end edge on the `fixedColumnsEnd` freeze line across the given (clamped) row
     * span, in an end clone. The edge lands where the master draws it: on the inline-end border of the column
     * lined up with the band, which the clone's first column covers (`TableRenderer#getFreezeLineOverlap`). The
     * pixels past the clone's start are the master's, so the clone's holder may clip them.
     *
     * @private
     * @param {number} firstRow The first row index to span (clamped to the overlay).
     * @param {number} lastRow The last row index to span (clamped to the overlay).
     * @param {boolean} isRtl Whether the grid is rendered right-to-left.
     * @param {number} delta The along-axis length extension (`ceil(borderWidth / 2)`).
     * @returns {boolean} `true` when the edge was drawn.
     */
    drawColumnFreezeEndEdge(firstRow: number, lastRow: number, isRtl: boolean, delta: number): boolean;
    /**
     * Shared block-axis writer for the column freeze edges: spans the boundary column's cells from `firstRow` to
     * `lastRow`, like `appear` spans a selection's start and end edges, and takes the inline position from the
     * caller. Cheap range and cell-lookup guards run before any reflow-forcing `geometryReader.offset()`.
     *
     * @private
     * @param {number} boundaryColumn The column whose cells the edge runs along.
     * @param {CSSStyleDeclaration} style The border element to position (`startStyle` or `endStyle`).
     * @param {number} firstRow The first row index to span (clamped to the overlay).
     * @param {number} lastRow The last row index to span (clamped to the overlay).
     * @param {number} delta The along-axis length extension (`ceil(borderWidth / 2)`).
     * @param {Function} resolveInline Resolves the inline anchor property and its value (px).
     * @returns {boolean} `true` when the edge was drawn.
     */
    drawVerticalFreezeEdge(boundaryColumn: number, style: CSSStyleDeclaration, firstRow: number, lastRow: number, delta: number, resolveInline: (boundaryTD: HTMLElement, boundaryOffset: {
        top: number;
        left: number;
    }, containerOffset: {
        top: number;
        left: number;
    }) => ['left' | 'right', number]): boolean;
    /**
     * Shared writer for the freeze-corner squares. Draws the `borderWidth`-sized square bridging a
     * row/bottom edge and the inline-start edge where a selection corner lands on both freeze lines,
     * since that square sits in the corner overlay's frozen×frozen region that occludes both edges'
     * tips. Anchored one pixel inside the freeze column; the caller resolves the vertical position and
     * the border element to reuse. Reflow/guard behavior mirrors the freeze-edge helpers.
     *
     * @private
     * @param {number} boundaryRow The row whose edge carries the freeze line.
     * @param {CSSStyleDeclaration} style The border element to position (`topStyle` or `bottomStyle`).
     * @param {boolean} isRtl Whether the grid is rendered right-to-left.
     * @param {number} borderWidth The configured border width in pixels.
     * @param {Function} resolveTop Resolves the square's `top` (px) from the boundary cell and offsets.
     * @returns {boolean} `true` when the corner square was drawn.
     */
    drawFreezeCorner(boundaryRow: number, style: CSSStyleDeclaration, isRtl: boolean, borderWidth: number, resolveTop: (boundaryTD: HTMLElement, boundaryOffset: {
        top: number;
        left: number;
    }, containerTop: number) => number): boolean;
    /**
     * Draws the corner square bridging the top and inline-start edges where a selection corner lands on
     * both the `fixedRowsTop` and `fixedColumnsStart` freeze lines. Reuses the `top` border element.
     *
     * @private
     * @param {boolean} isRtl Whether the grid is rendered right-to-left.
     * @param {number} borderWidth The configured border width in pixels.
     * @returns {boolean} `true` when the corner square was drawn.
     */
    drawFrozenBoundaryCorner(isRtl: boolean, borderWidth: number): boolean;
    /**
     * Bottom mirror of {@link Border#drawFrozenBoundaryCorner}: draws the corner square bridging the
     * bottom and inline-start edges where a selection corner lands on both the `fixedRowsBottom` and
     * `fixedColumnsStart` freeze lines. The boundary cell is the FIRST bottom-frozen row and the bottom
     * freeze line is its TOP edge. Reuses the `bottom` border element.
     *
     * @private
     * @param {boolean} isRtl Whether the grid is rendered right-to-left.
     * @param {number} borderWidth The configured border width in pixels.
     * @returns {boolean} `true` when the corner square was drawn.
     */
    drawFrozenBottomBoundaryCorner(isRtl: boolean, borderWidth: number): boolean;
    /**
     * Resolves the position the fill handle's overflow checks measure from, in the same space as the
     * trimming container they compare against: viewport coordinates when the window trims the grid,
     * otherwise the offset inside the scrollable content.
     *
     * A cell's own `offsetLeft`/`offsetTop` are relative to the `<table>`, and the master shifts that
     * table through the spreader by the frozen-pane size and by the first rendered column/row offset.
     * That shift is missing from the cell offsets, so the handle could measure as "inside" while it
     * protruded past the content edge and forced a spurious scrollbar. The hider spans the whole
     * scrollable content, so measuring from it puts the shift back.
     *
     * @private
     * @param {HTMLElement} TD The cell that carries the fill handle (the selection's bottom-end cell).
     * @param {{ top: number, left: number }} TDOffset The cell's already-measured document offset.
     * @param {boolean} trimToWindow Whether the grid is trimmed by the window rather than an element.
     * @returns {{ top: number, left: number }}
     */
    getFillHandleAnchor(TD: HTMLElement, TDOffset: {
        top: number;
        left: number;
    }, trimToWindow: boolean): {
        top: number;
        left: number;
    };
    /**
     * Tells whether the fill handle must be pulled back inside the selection's inline-end edge instead
     * of straddling it. Two columns need that: the grid's last column, where the overhang would spill out
     * of the trimming container and force a scrollbar, and the last scrollable column before the
     * `fixedColumnsEnd` columns, where the end overlay is painted above the master and would cover the
     * overhang. A selection ending on the last frozen-start column
     * does not: the frozen overlay draws that handle itself and already lands it flush against its own
     * edge, which `border.spec.js` pins to the pixel — lifting it there moves it off that line.
     *
     * @private
     * @param {number} toColumn The selection's inline-end column index.
     * @param {number} anchorInlineStart The fill handle anchor's inline-start offset.
     * @param {HTMLElement} TD The cell that carries the fill handle.
     * @param {HTMLElement | Window} trimmingContainer The container that clips the grid.
     * @param {boolean} isRtl Whether the grid renders right-to-left.
     * @returns {boolean}
     */
    isCornerLiftedAtInlineEnd(toColumn: number, anchorInlineStart: number, TD: HTMLElement, trimmingContainer: HTMLElement | Window, isRtl: boolean): boolean;
    /**
     * The strip the master holder's overlay ("floating") scrollbar is painted over, on the edge the
     * fill handle of the grid's last column (`'vertical'`) or last row (`'horizontal'`) has to keep
     * clear of. An overlay scrollbar takes no layout space and is painted over the content at the
     * holder's edge, so the scrollbar takes the hover and the press there, and the handle cannot be
     * dragged (Firefox and Chrome on Windows 11, macOS with "Show scroll bars" set to "Automatically"
     * or "When scrolling"). It is the strip the frozen overlays keep clear for that scrollbar
     * (`axisScrollbarClearance`), so it is 0 for a space-taking scrollbar, for an axis the holder does
     * not scroll or the window owns, and on a touch-only device.
     *
     * Only the master's handle on the grid's last track is covered. With `fixedColumnsEnd` or
     * `fixedRowsBottom` the last track is drawn by an end clone, and a frozen row's or column's handle
     * by the `top` or `inline_start` clone; those clones are clipped out of the strip while its band is
     * open, and their handles are out of scope here.
     *
     * @private
     * @param {number} toIndex The selection's inline-end column (`'vertical'`) or bottom row (`'horizontal'`).
     * @param {'vertical' | 'horizontal'} axis The scrollbar whose strip to clear.
     * @returns {number} The strip, in pixels, or 0 when nothing covers the handle.
     */
    getCornerScrollbarClearance(toIndex: number, axis: 'vertical' | 'horizontal'): number;
    /**
     * How far the fill handle of the grid's last column (`'vertical'`) or last row (`'horizontal'`)
     * moves past the flush lift so it stays out of the overlay scrollbar's strip
     * ({@link Border#getCornerScrollbarClearance}), or `null` when the strip does not reach it.
     *
     * The answer comes from the cell's distance to the holder's visible edge on that axis (the
     * inline-end edge, which is the left one in RTL, or the bottom edge), not from whether the handle
     * is already lifted. A last column that ends a few pixels short of that edge is not lifted and
     * still sits under the scrollbar, and an RTL grid narrower than its holder is lifted against its
     * own edge, far from the scrollbar. A non-`null` answer means the caller lifts the handle (and its
     * hit area, through `wtCornerInlineEndEdge` / `wtCornerBlockEndEdge`) and moves it that much more.
     * The shift never moves the handle out of its own cell, so a track narrower than the strip keeps
     * the handle at the cell's start rather than on the previous track (1px inside it, past the cell's
     * start border).
     *
     * @private
     * @param {number} toIndex The selection's inline-end column (`'vertical'`) or bottom row (`'horizontal'`).
     * @param {'vertical' | 'horizontal'} axis The scrollbar whose strip to clear.
     * @param {HTMLElement} TD The cell that carries the fill handle.
     * @param {boolean} isRtl Whether the grid renders right-to-left.
     * @returns {number | null} The extra shift past the flush lift, in pixels, or `null`.
     */
    getCornerScrollbarShift(toIndex: number, axis: 'vertical' | 'horizontal', TD: HTMLElement, isRtl: boolean): number | null;
    /**
     * Block-axis mirror of {@link Border#isCornerLiftedAtInlineEnd}. Two rows pull the fill handle back
     * inside the selection's bottom edge: the grid's last row, where the overhang would spill out of
     * the trimming container, and the last scrollable row above the `fixedRowsBottom` line, where the
     * bottom overlay is painted above the master and would cover the overhang. The last frozen-top row
     * is not one of them — like the frozen-start column, that handle is drawn by the overlay itself and
     * already sits flush against its edge.
     *
     * @private
     * @param {number} toRow The selection's bottom row index.
     * @param {number} anchorTop The fill handle anchor's top offset.
     * @param {HTMLElement} TD The cell that carries the fill handle.
     * @param {HTMLElement | Window} trimmingContainer The container that clips the grid.
     * @returns {boolean}
     */
    isCornerLiftedAtBlockEnd(toRow: number, anchorTop: number, TD: HTMLElement, trimmingContainer: HTMLElement | Window): boolean;
    /**
     * Tells whether this overlay may draw the fill handle (and the mobile bottom handle) of a selection
     * whose bottom-end corner is on the given cell. Only the `top` overlay is restricted. Its holder
     * reaches a few pixels below the frozen rows so the handle can hang past them (#6937), and that
     * strip paints above both inline frozen panes, which the corner overlays cover down to the frozen
     * rows' bottom edge only. The `top` overlay renders the same column band as the master, frozen and
     * off-screen columns included, so a handle it drew for a column the viewport does not show landed
     * in that strip over the row headers or a frozen column.
     *
     * So the `top` overlay draws the handle only for a scrollable column whose inline-end edge, where
     * the handle is centered, is on screen. A frozen column's handle is drawn by its corner overlay, and
     * a column whose inline-end edge is past the holder's edge gets no handle (it was clipped there
     * anyway). The test is by column, like the adjust handles': when the edge is on screen but closer
     * than half a handle to a pane, the handle can still overlap the pane by that much. The grid's last
     * column is the exception to "fully visible": the visible range reports it only when it is whole,
     * and a column wider than the viewport never is, so there the edge is read off the cell itself.
     *
     * @private
     * @param {number} row The renderable row of the selection's bottom-end corner.
     * @param {number} column The renderable column of the selection's bottom-end corner.
     * @returns {boolean}
     */
    canOverlayDrawFillCorner(row: number, column: number): boolean;
    /**
     * Tells whether the inline-end edge of a cell lies within a pixel of this overlay's holder edge or
     * inside it. A fractional position (browser zoom) at the end of the scroll range reads as arrived.
     *
     * @private
     * @param {number} row The renderable row of the cell.
     * @param {number} column The renderable column of the cell.
     * @returns {boolean}
     */
    isCellEndWithinHolder(row: number, column: number): boolean;
    /**
     * Resolves which corner the fill handle is drawn for and which edges of the box lie inside a
     * merged block (DEV-143).
     *
     * A merged focus cell reaches `appear()` as one coordinate, so the box is measured from the
     * block's root cell, and each overlay renders that cell over its own band only. An overlay that
     * renders part of the block therefore measures a box ending on the freeze line. The
     * `onModifyGetCellCoords` setting reports the block's extent, and every edge the block reaches past
     * this overlay's band is interior: the overlay that renders the block's outline there draws it.
     * The same answer moves the fill-handle check onto the block's bottom-end corner. Not a layout
     * read, so `appear()` may ask it before its style writes. On an end overlay a second `'meta'`-sourced
     * hook call supplies the block's own first column, because the `'render'` answer of a virtualized
     * merge clamps it to the overlay's band. See {@link resolveBlockExtent} for what
     * counts as a usable extent - a plain cell must not lose its handle to an unrelated hook.
     *
     * @param {number} toRow The box's bottom row, clamped to this overlay's band.
     * @param {number} toColumn The box's end column, clamped to this overlay's band.
     * @param {boolean} isMultiple Whether the box spans more than one coordinate. A multi-cell range
     *   keeps all its edges; only the single-coordinate path measures a merged block from its root.
     * @param {RenderedBand} band This overlay's rendered band.
     * @returns {{ checkRow: number, checkCol: number, interiorEdges: InteriorEdges | null }}
     */
    resolveMergedBlockEdges(toRow: number, toColumn: number, isMultiple: boolean, band: RenderedBand): {
        checkRow: number;
        checkCol: number;
        interiorEdges: InteriorEdges | null;
    };
    /**
     * Hides the edges of a merged block's box that lie inside the block (see `getEdgesInsideBlock` in
     * `utils.ts`).
     *
     * @param {InteriorEdges} interiorEdges The edges to hide.
     */
    hideInteriorEdges(interiorEdges: InteriorEdges): void;
    /**
     * Show border around one or many cells: {@link Border#measure} first, then {@link Border#paint}.
     * A pass over many borders measures all of them before painting any (see `SelectionManager#render`).
     *
     * @param {Array} corners The corner coordinates.
     */
    appear(corners: number[]): void;
    /**
     * Reads every piece of geometry {@link Border#paint} needs. It must not write to the DOM: a write
     * between two geometry reads forces the browser to lay the table out again, and a pass over
     * thousands of borders then costs one layout per border.
     *
     * @param {Array} corners The corner coordinates.
     * @returns {BorderMeasurement|null} The measurement, or `null` when nothing is to be drawn.
     */
    measure(corners: number[]): BorderMeasurement | null;
    /**
     * Whether an inline-start overlay is painted over the gridline in front of a cell of this table,
     * because its table ends where the cell starts. The master table's cells sit under the inline-start
     * clone, those of the top and bottom clones under the start corners. A cell of the inline-start
     * clone and of the corners is in the overlay's own layer, which draws the edge itself.
     *
     * @param {HTMLElement} cell The cell the border starts on.
     * @param {boolean} isRtl `true` when the grid is laid out right to left.
     * @returns {boolean}
     */
    isStartGridlineCoveredByOverlay(cell: HTMLElement, isRtl: boolean): boolean;
    /**
     * Whether the top overlay is painted over the gridline above a cell of this table, because its table
     * ends where the cell starts. The master table's cells sit under the top clone, those of the
     * inline-start and inline-end clones under the top corners. A cell of the top clone and of the corners
     * is in the overlay's own layer, which draws the edge itself.
     *
     * @param {HTMLElement} cell The cell the border starts on.
     * @returns {boolean}
     */
    isTopGridlineCoveredByOverlay(cell: HTMLElement): boolean;
    /**
     * Reads the rectangle of the table of the overlay that covers this table, when that overlay renders.
     * A grid with nothing frozen on that side has no overlay there to paint over anything.
     *
     * @param {object} overlaysByTable The covering overlay by the name of the table it covers.
     * @returns {DOMRect|null}
     */
    getCoveringOverlayRect(overlaysByTable: Record<string, Overlay | undefined>): DOMRect | null;
    /**
     * Writes the border from the measurement {@link Border#measure} took.
     *
     * The fill handle is normally centered on the selection's bottom-end corner, so half of it hangs
     * past that corner. Where that overhang cannot survive — a container edge, or a frozen pane that
     * clips or covers it — the handle is pulled back inside instead, and `wtCornerInlineEndEdge` /
     * `wtCornerBlockEndEdge` pull its hit area along. See {@link Border#isCornerLiftedAtInlineEnd} and
     * {@link Border#isCornerLiftedAtBlockEnd} for which edges those are.
     *
     * @param {Array} corners The corner coordinates.
     * @param {BorderMeasurement|null} measurement The measurement, or `null` to hide the border.
     */
    paint(corners: number[], measurement: BorderMeasurement | null): void;
    /**
     * Check whether an entire column of cells is selected.
     *
     * @private
     * @param {number} startRowIndex Start row index.
     * @param {number} endRowIndex End row index.
     * @returns {boolean}
     */
    isEntireColumnSelected(startRowIndex: number, endRowIndex: number): boolean;
    /**
     * Check whether an entire row of cells is selected.
     *
     * @private
     * @param {number} startColumnIndex Start column index.
     * @param {number} endColumnIndex End column index.
     * @returns {boolean}
     */
    isEntireRowSelected(startColumnIndex: number, endColumnIndex: number): boolean;
    /**
     * Get left/top index and width/height depending on the `direction` provided.
     *
     * @private
     * @param {string} direction `rows` or `columns`, defines if an entire column or row is selected.
     * @param {number} fromIndex Start index of the selection.
     * @param {number} toIndex End index of the selection.
     * @param {number} headerIndex The unclamped selection corner on the perpendicular axis. A
     *   negative value is a header coordinate (`-1` is closest to the cells). A non-negative value is
     *   a body index and resolves to the closest header.
     * @param {number} containerOffset Offset of the container.
     * @returns {Array|boolean} Returns an array of [headerElement, inlineOrBlockStart, size] —
     *   `[th, left, width]` in LTR columns, `[th, right, width]` in RTL columns, `[th, top, height]`
     *   for rows — or `false` when the headers cannot be resolved.
     */
    getDimensionsFromHeader(direction: string, fromIndex: number, toIndex: number, headerIndex: number, containerOffset: {
        top: number;
        left: number;
    }): false | [HTMLElement, number, number];
    /**
     * Resolves the edge-adjustment handles (`selectionHandles`) for this overlay's slice of the
     * selection: which of them this overlay draws, and the box they are centered on. Reads only, so
     * `appear()` calls it before it writes any style (see {@link Border#applyAdjustHandles}).
     *
     * A selection that crosses a frozen-pane line is drawn once per overlay, each slice clamped to what
     * that overlay renders. The rules in `adjustHandlesOwnership.ts` give every handle exactly one
     * owning overlay and center it on the owner's visible segment. Without them each slice would carry
     * a full handle set, with handles on the freeze line in the middle of the selection.
     *
     * @private
     * @param {SelectionBox} box The selection box as drawn by this overlay.
     * @param {number[]} corners The raw `[fromRow, fromColumn, toRow, toColumn]` renderable corners.
     * @param {number[]} clampedCorners The corners clamped to the range this overlay renders.
     * @param {HTMLElement} fromTD The cell at the clamped top-start corner.
     * @param {HTMLElement} toTD The cell at the clamped bottom-end corner.
     * @returns {AdjustHandlesPlan|null} `null` when this overlay draws no handle.
     */
    planAdjustHandles(box: SelectionBox, corners: number[], clampedCorners: number[], fromTD: HTMLElement, toTD: HTMLElement): AdjustHandlesPlan | null;
    /**
     * Shows, positions, or hides the edge-adjustment handles as {@link Border#planAdjustHandles}
     * resolved them. Writes only.
     *
     * @private
     * @param {AdjustHandlesPlan|null} plan The resolved plan, or `null` to hide every handle.
     * @param {number[]} corners The raw `[fromRow, fromColumn, toRow, toColumn]` renderable corners.
     */
    applyAdjustHandles(plan: AdjustHandlesPlan | null, corners: number[]): void;
    /**
     * Hides the four edge-adjustment handles, if they have been created.
     *
     * @private
     */
    hideAdjustHandles(): void;
    /**
     * Tells which of the four `moveCells` bands this overlay draws for its slice of the selection. Reads
     * settings only, no DOM, so it is safe after `appear()` has written its styles (the shared axis
     * layout also carries the visible range, which the band rule does not use). Resolved independently
     * of {@link Border#planAdjustHandles}, which gives up when the adjust handles are off.
     *
     * @private
     * @param {number[]} corners The raw `[fromRow, fromColumn, toRow, toColumn]` renderable corners.
     * @param {number[]} clampedCorners The corners clamped to the range this overlay renders.
     * @returns {object} One flag per edge (`top`, `bottom`, `start`, `end`).
     */
    getMoveZoneOwnership(corners: number[], clampedCorners: number[]): Record<AdjustHandleEdge, boolean>;
    /**
     * Resolves what the handle-ownership rules need to know about one axis: the frozen-pane segments,
     * which segment this overlay renders, and the master's visible range.
     *
     * The visible range, not the rendered one, is what decides. The master renders more tracks than it
     * shows (the rendering offset, the directional overscan, `renderAllRows`/`renderAllColumns`), and
     * those extra tracks sit behind a frozen pane or outside the holder. The range comes from the
     * snapshot the master draw cycle takes before the overlays render
     * (`Overlays#selectionVisibleRange`), so every overlay decides on the same one; before the first
     * snapshot it is read live.
     *
     * @private
     * @param {'row'|'column'} axis The axis to resolve.
     * @returns {AdjustHandlesAxisLayout}
     */
    getAdjustHandlesAxisLayout(axis: 'row' | 'column'): AdjustHandlesAxisLayout;
    /**
     * Reads the master's visible range on one axis directly, for a draw that has no snapshot yet.
     *
     * @private
     * @param {'row'|'column'} axis The axis to read.
     * @returns {AxisVisibleRange}
     */
    readMasterVisibleRange(axis: 'row' | 'column'): AxisVisibleRange;
    /**
     * Narrows this overlay's selection box to the part the handles are centered on: the selection
     * inside this overlay's own segment and, in the scrollable segment, inside the master's visible
     * range (`getHandlesSpan`). The master and the scroll-synced clones also render tracks nobody can see (the frozen
     * rows or columns at the start of their band while scrolled to it, and the rendering overscan), so
     * a handle centered on the whole box can land on the freeze line, behind a frozen pane, or outside
     * the holder. Reads cell geometry only for an edge it actually narrows.
     *
     * @private
     * @param {object} layout The per-axis layout (`row`, `column`).
     * @param {SelectionBox} box The selection box as drawn by this overlay.
     * @param {number[]} clampedCorners The corners clamped to the range this overlay renders.
     * @param {HTMLElement} fromTD The cell at the clamped top-start corner.
     * @param {HTMLElement} toTD The cell at the clamped bottom-end corner.
     * @returns {SelectionBox}
     */
    getAdjustHandlesBox(layout: AdjustHandlesLayout, box: SelectionBox, clampedCorners: number[], fromTD: HTMLElement, toTD: HTMLElement): SelectionBox;
    /**
     * Measures how far a track's edge (the start or end edge of a row or column) lies from the same
     * edge of a reference cell, in pixels. Used to narrow a selection box by whole tracks without
     * re-deriving its border compensations.
     *
     * The edge is read from a rendered cell in that track whose own block starts (or ends) on it. A
     * merged cell stands for its whole block, and `getCell` resolves a covered coordinate to the
     * block's root, so the first cell tried may belong to a merge that reaches across the track's
     * edge; the next rows (or columns) of the selection are tried until one does not. The reference
     * cell needs no such care: the selection box was measured from it, so its edge is the box's edge
     * even when it is merged.
     *
     * @private
     * @param {HTMLElement} referenceTD The cell the box edge was computed from.
     * @param {'row'|'column'} axis The axis of the track.
     * @param {number} index The renderable index of the track.
     * @param {'start'|'end'} side Which edge of the track to measure.
     * @param {number[]} crossRange The `[from, to]` range to search on the other axis.
     * @param {Function} edge Picks the edge coordinate from a cell's document rect.
     * @returns {number} The absolute distance, or `0` when no rendered cell has its edge on the track.
     */
    measureTrackEdgeDelta(referenceTD: HTMLElement, axis: 'row' | 'column', index: number, side: 'start' | 'end', [crossFrom, crossTo]: [number, number], edge: (rect: DOMRectLike) => number): number;
    /**
     * The fallback of {@link Border#measureTrackEdgeDelta} for a track on which no rendered cell has its
     * own edge: every cell there belongs to a merge reaching across it, as when the selection is itself
     * one merged block crossing a freeze line. The distance is then summed from the engine's own track
     * sizes (the size caches the viewport lays the grid out with), between the reference cell's edge and
     * the track's. It skips the border compensations the DOM path keeps, which costs at most a pixel of
     * centering on this rare path.
     *
     * @private
     * @param {HTMLElement} referenceTD The cell the box edge was computed from.
     * @param {'row'|'column'} axis The axis of the track.
     * @param {number} index The renderable index of the track.
     * @param {'start'|'end'} side Which edge of the track to measure.
     * @returns {number} The absolute distance, or `0` when the reference cell cannot be located or the
     * size cache is not built.
     */
    measureTrackEdgeDeltaFromSizes(referenceTD: HTMLElement, axis: 'row' | 'column', index: number, side: 'start' | 'end'): number;
    /**
     * Reads a cell's document position and outer size through the geometry reader.
     *
     * @private
     * @param {HTMLElement} cell The cell element.
     * @returns {DOMRectLike}
     */
    readCellRect(cell: HTMLElement): DOMRectLike;
    /**
     * Positions the four edge-adjustment handles at the midpoint of each edge, hiding any handle
     * whose edge is flush with the grid boundary. Called at the end of `appear()` when the
     * `selectionHandles` feature is enabled for this highlight.
     *
     * Handle dimensions are sourced from the `--ht-cell-selection-handle-size` and
     * `--ht-cell-selection-handle-length` CSS tokens via a cached stylesHandler read
     * (no layout-forcing DOM access). Top/bottom handles are horizontal pills
     * (width = length, height = size); start/end handles are vertical pills (width = size, height = length).
     *
     * @private
     * @param {number} top The selection border top (px, container-relative).
     * @param {number} inlineStart The selection border inline-start (px, container-relative).
     * @param {number} width The selection border width (px).
     * @param {number} height The selection border height (px).
     * @param {number[]} corners The raw `[fromRow, fromColumn, toRow, toColumn]` visual corners.
     */
    positionAdjustHandles(top: number, inlineStart: number, width: number, height: number, corners: number[]): void;
    /**
     * Change border style.
     *
     * @private
     * @param {string} borderElement Coordinate where add/remove border: top, bottom, start, end.
     * @param {object} border The border object descriptor.
     */
    changeBorderStyle(borderElement: 'top' | 'bottom' | 'start' | 'end', border: Record<string, unknown>): void;
    /**
     * Change border style to default.
     *
     * @private
     * @param {string} position The position type ("top", "bottom", "start", "end") to change.
     */
    changeBorderToDefaultStyle(position: 'top' | 'bottom' | 'start' | 'end'): void;
    /**
     * Toggle class 'hidden' to element.
     *
     * @private
     * @param {string} borderElement Coordinate where add/remove border: top, bottom, start, end.
     * @param {boolean} [remove] Defines type of the action to perform.
     */
    toggleHiddenClass(borderElement: 'top' | 'bottom' | 'start' | 'end', remove: boolean): void;
    /**
     * Hide border.
     */
    disappear(): void;
    /**
     * Cleans up all the DOM state related to a Border instance. Call this prior to deleting a Border instance.
     */
    destroy(): void;
}
export default Border;
