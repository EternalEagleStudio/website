import type { HotInstance } from './core/types';
import type { IndexMapper } from './translations';
import type { WalkontableInstance } from './3rdparty/walkontable/src/types';
import EventManager from './eventManager';
import { RenderSizeProbe } from './renderSizeProbe';
/**
 * The frozen counts the grid draws, as visual counts (hidden tracks included).
 */
interface EffectiveFixedCounts {
    start: number;
    end: number;
    top: number;
    bottom: number;
}
/**
 * @class TableView
 * @private
 */
declare class TableView {
    #private;
    /**
     * Instance of {@link Handsontable}.
     *
     * @private
     * @type {Handsontable}
     */
    hot: HotInstance;
    /**
     * Instance of {@link EventManager}.
     *
     * @private
     * @type {EventManager}
     */
    eventManager: EventManager;
    /**
     * Current Handsontable's GridSettings object.
     *
     * @private
     * @type {GridSettings}
     */
    settings: import("./settings").GridSettings;
    /**
     * Main <THEAD> element.
     *
     * @private
     * @type {HTMLTableSectionElement}
     */
    THEAD: HTMLTableSectionElement;
    /**
     * Main <TBODY> element.
     *
     * @private
     * @type {HTMLTableSectionElement}
     */
    TBODY: HTMLTableSectionElement;
    /**
     * Main Walkontable instance.
     *
     * @private
     * @type {Walkontable}
     */
    _wt: WalkontableInstance;
    /**
     * Main Walkontable instance.
     *
     * @type {Walkontable}
     */
    activeWt: WalkontableInstance;
    /**
     * The measurement-only probe of the rendered grid. Runs after each full master draw to record
     * content-driven row and column-header heights. It does not yet feed those values back into
     * rendering (see {@link RenderSizeProbe}).
     *
     * @type {RenderSizeProbe}
     */
    renderSizeProbe: RenderSizeProbe;
    /**
     * The frozen counts the grid draws while `limitFixedToViewport` is on, as visual counts (hidden tracks included).
     * `null` when the option is off, so every reader falls back to the configured counts. It is refreshed on each
     * full render, before the draw, and kept through scroll-only draws. It is not a `#` field on purpose: the unit tests
     * of the count accessors run them on `Object.create(TableView.prototype)`, which has no private fields.
     */
    _effectiveFixed: EffectiveFixedCounts | null;
    /**
     * @param {Hanstontable} hotInstance Instance of {@link Handsontable}.
     */
    constructor(hotInstance: HotInstance);
    /**
     * Renders WalkontableUI.
     */
    render(): void;
    /**
     * Adjust overlays elements size and master table size.
     *
     * Legacy. Nothing in the codebase needs to call this any more: Walkontable compares the geometry
     * it is about to write against the geometry it last wrote, and resizes itself on the draw where
     * those differ (`Overlays#currentLayoutSignature`).
     *
     * Kept because it is reachable as `hot.view.adjustElementsSize()`, and still useful to an
     * integrator who moved or resized the grid outside anything the engine observes and wants the new
     * sizes in the same tick, before the next draw. Its contract has changed: it used to schedule a
     * resize for the next render, and it now resizes straight away — but only if the geometry really
     * differs, so calling it on a steady grid costs nothing. `flush` skips that check and resizes
     * unconditionally.
     *
     * @param {boolean} [flush=false] If `true`, resize unconditionally instead of only when the
     *                                geometry changed.
     */
    adjustElementsSize(flush?: boolean): void;
    /**
     * Returns td object given coordinates.
     *
     * @param {CellCoords} coords Renderable cell coordinates.
     * @param {boolean} topmost Indicates whether the cell should be calculated from the topmost.
     * @returns {HTMLTableCellElement|null}
     */
    getCellAtCoords(coords: {
        row: number;
        col: number;
    }, topmost: boolean): number | HTMLTableCellElement | null;
    /**
     * Scroll viewport to a cell.
     *
     * @param {CellCoords} coords Renderable cell coordinates.
     * @param {'auto' | 'start' | 'end'} [horizontalSnap] If `'start'`, viewport is scrolled to show
     * the cell on the left of the table. If `'end'`, viewport is scrolled to show the cell on the right of
     * the table. When `'auto'`, the viewport is scrolled only when the column is outside of the viewport.
     * @param {'auto' | 'top' | 'bottom'} [verticalSnap] If `'top'`, viewport is scrolled to show
     * the cell on the top of the table. If `'bottom'`, viewport is scrolled to show the cell on the bottom of
     * the table. When `'auto'`, the viewport is scrolled only when the row is outside of the viewport.
     * @returns {boolean}
     */
    scrollViewport(coords: {
        row: number;
        col: number;
    }, horizontalSnap?: string, verticalSnap?: string): boolean;
    /**
     * Scroll viewport to a column.
     *
     * @param {number} column Renderable column index.
     * @param {'auto' | 'start' | 'end'} [snap] If `'start'`, viewport is scrolled to show
     * the cell on the left of the table. If `'end'`, viewport is scrolled to show the cell on the right of
     * the table. When `'auto'`, the viewport is scrolled only when the column is outside of the viewport.
     * @returns {boolean}
     */
    scrollViewportHorizontally(column: number, snap: string): boolean;
    /**
     * Scroll viewport to a row.
     *
     * @param {number} row Renderable row index.
     * @param {'auto' | 'top' | 'bottom'} [snap] If `'top'`, viewport is scrolled to show
     * the cell on the top of the table. If `'bottom'`, viewport is scrolled to show the cell on
     * the bottom of the table. When `'auto'`, the viewport is scrolled only when the row is outside of
     * the viewport.
     * @returns {boolean}
     */
    scrollViewportVertically(row: number, snap: string): boolean;
    /**
     * Prepares DOMElements and adds correct className to the root element.
     *
     * @private
     */
    createElements(): void;
    /**
     * Attaches necessary listeners.
     *
     * @private
     */
    registerEvents(): void;
    /**
     * Returns the number of times the column widths were invalidated (see `#columnWidthEpoch`).
     *
     * @returns {number}
     */
    getColumnWidthEpoch(): number;
    /**
     * Invalidates Walkontable viewport caches for row heights and column widths (per-index axis sizes).
     */
    invalidateIndexSizesCache(): void;
    /**
     * Invalidates Walkontable viewport cache for column widths.
     */
    invalidateColumnWidthCache(): void;
    /**
     * Invalidates Walkontable viewport cache for row heights.
     */
    invalidateRowHeightCache(): void;
    /**
     * Translate renderable cell coordinates to visual coordinates.
     *
     * @param {CellCoords} coords The cell coordinates.
     * @returns {CellCoords}
     */
    translateFromRenderableToVisualCoords({ row, col }: {
        row: number;
        col: number;
    }): import("./base").CellCoords;
    /**
     * Translate renderable row and column indexes to visual row and column indexes.
     *
     * @param {number} renderableRow Renderable row index.
     * @param {number} renderableColumn Renderable columnIndex.
     * @returns {number[]}
     */
    translateFromRenderableToVisualIndex(renderableRow: number, renderableColumn: number): [number, number];
    /**
     * Returns the number of renderable indexes.
     *
     * @private
     * @param {IndexMapper} indexMapper The IndexMapper instance for specific axis.
     * @param {number} maxElements Maximum number of elements (rows or columns).
     *
     * @returns {number|*}
     */
    countRenderableIndexes(indexMapper: IndexMapper, maxElements: number): number;
    /**
     * Returns the number of renderable columns.
     *
     * @returns {number}
     */
    countRenderableColumns(): number;
    /**
     * Returns the number of renderable rows.
     *
     * @returns {number}
     */
    countRenderableRows(): number;
    /**
     * Returns number of not hidden row indexes counting from the passed starting index.
     * The counting direction can be controlled by `incrementBy` argument.
     *
     * @param {number} visualIndex The visual index from which the counting begins.
     * @param {number} incrementBy If `-1` then counting is backwards or forward when `1`.
     * @returns {number}
     */
    countNotHiddenRowIndexes(visualIndex: number, incrementBy: number): number;
    /**
     * Returns number of not hidden column indexes counting from the passed starting index.
     * The counting direction can be controlled by `incrementBy` argument.
     *
     * @param {number} visualIndex The visual index from which the counting begins.
     * @param {number} incrementBy If `-1` then counting is backwards or forward when `1`.
     * @returns {number}
     */
    countNotHiddenColumnIndexes(visualIndex: number, incrementBy: number): number;
    /**
     * Returns number of not hidden indexes counting from the passed starting index.
     * The counting direction can be controlled by `incrementBy` argument.
     *
     * @param {number} visualIndex The visual index from which the counting begins.
     * @param {number} incrementBy If `-1` then counting is backwards or forward when `1`.
     * @param {IndexMapper} indexMapper The IndexMapper instance for specific axis.
     * @param {number} renderableIndexesCount Total count of renderable indexes for specific axis.
     * @returns {number}
     */
    countNotHiddenIndexes(visualIndex: number, incrementBy: number, indexMapper: IndexMapper, renderableIndexesCount: number): number;
    /**
     * The function returns the number of not hidden column indexes that fit between the first and
     * last fixed column in the left (or right in RTL mode) overlay.
     *
     * @returns {number}
     */
    countNotHiddenFixedColumnsStart(): number;
    /**
     * The function returns the number of not hidden column indexes that fit between the first and
     * last fixed column in the right (or left in RTL mode) overlay.
     *
     * The count is the one the grid draws: the requested one, or with `limitFixedToViewport` the count the last
     * render resolved (`countFixedColumnsEnd()`). Walkontable cuts it down against `fixedColumnsStart`
     * (`Settings#getSetting('fixedColumnsEnd')`), so the two bands never overlap.
     *
     * @returns {number}
     */
    countNotHiddenFixedColumnsEnd(): number;
    /**
     * Returns how many of the LAST visual columns form the inline-end band, hidden columns included.
     *
     * It is the single source of the band size for everything outside Walkontable (editors, scrolling,
     * shortcuts, plugins). The total is `hot.countCols()`: the same one `countNotHiddenFixedColumnsEnd()` and so
     * the renderer count the band from, which is the not trimmed columns capped by `maxCols`. Reading any other
     * total (for example the uncapped source column count) puts the band on columns the grid never draws.
     * The band is cut down by `fixedColumnsStart`, which has priority.
     *
     * The difference from `countNotHiddenFixedColumnsEnd()`: this count is visual and keeps hidden columns
     * in the band, so `hot.countCols() - this` is the first band column. The not-hidden variant is the number of
     * columns Walkontable draws in the end overlay.
     *
     * @returns {number} A non-negative integer; `0` when the option is not set.
     */
    countFixedColumnsEnd(): number;
    /**
     * Returns how many of the FIRST visual columns form the inline-start band, hidden columns included.
     *
     * With `limitFixedToViewport` on, it is the count the grid draws: the configured count cut down to the columns
     * that leave a scrollable strip. Otherwise it is the configured count. Everything outside Walkontable that
     * compares a column against the frozen band (scrolling, editors, shortcuts, plugins) reads this, never the
     * option. The code that describes what the data means (`alter()`, sorting, export) keeps reading the option.
     *
     * @returns {number} A non-negative number; `0` when the option is not set.
     */
    countFixedColumnsStart(): number;
    /**
     * Returns how many of the FIRST visual rows form the top band, hidden rows included. Follows the same rule as
     * `countFixedColumnsStart()`.
     *
     * @returns {number} A non-negative number; `0` when the option is not set.
     */
    countFixedRowsTop(): number;
    /**
     * Returns how many of the LAST visual rows form the bottom band, hidden rows included. Follows the same rule as
     * `countFixedColumnsStart()`.
     *
     * @returns {number} A non-negative number; `0` when the option is not set.
     */
    countFixedRowsBottom(): number;
    /**
     * Returns the size of one track as the frozen area counts it: a hidden track takes no room, a column has its
     * width, and a row has the height it is drawn at (the larger of the engine's value and its rendered height), or the
     * default height when it was never drawn.
     *
     * @param {boolean} isColumn `true` for a column, `false` for a row.
     * @param {number} visualIndex The visual index.
     * @param {boolean} [measureDom=false] `true` to also read the rendered height of a row. Only valid after a draw:
     * before one, the engine's row filter can be stale and the lookup of a cell throws.
     * @returns {number}
     */
    getFrozenTrackSize(isColumn: boolean, visualIndex: number, measureDom?: boolean): number;
    /**
     * Returns the room the frozen bands of an axis share: the workspace without the headers. It measures the DOM live
     * through the free functions, not through `Viewport#getWorkspaceWidth()`: in the single-pass layout that goes
     * through a snapshot whose calculators read the frozen counts, so asking it here would freeze this draw on the
     * counts of the previous one.
     *
     * @param {boolean} isColumn `true` for the width, `false` for the height.
     * @returns {number}
     */
    getFrozenViewportSize(isColumn: boolean): number;
    /**
     * Checks whether the grid can draw the column as one more frozen start column next to the CONFIGURED start band.
     * Always `true` without `limitFixedToViewport`.
     *
     * It measures the tracks and never reads the memo of the last render, so a second freeze before the next render
     * counts from the band the first one wrote. A band that was cut, or is the most that fits, answers `false`: the
     * column would be moved to the freeze line, and the next render would cut it out of the band again.
     *
     * @param {number} visualColumn The visual column that would be frozen.
     * @returns {boolean}
     */
    canFreezeStartColumn(visualColumn: number): boolean;
    /**
     * The function returns the number of not hidden row indexes that fit between the first and
     * last fixed row in the top overlay.
     *
     * @returns {number}
     */
    countNotHiddenFixedRowsTop(): number;
    /**
     * The function returns the number of not hidden row indexes that fit between the first and
     * last fixed row in the bottom overlay.
     *
     * @returns {number}
     */
    countNotHiddenFixedRowsBottom(): number;
    /**
     * The function returns the number of renderable column indexes within the passed range of the visual indexes.
     *
     * @param {number} columnStart The column visual start index.
     * @param {number} columnEnd The column visual end index.
     * @returns {number}
     */
    countRenderableColumnsInRange(columnStart: number, columnEnd: number): number;
    /**
     * The function returns the number of renderable row indexes within the passed range of the visual indexes.
     *
     * @param {number} rowStart The row visual start index.
     * @param {number} rowEnd The row visual end index.
     * @returns {number}
     */
    countRenderableRowsInRange(rowStart: number, rowEnd: number): number;
    /**
     * Checks if at least one cell than belongs to the main table is not covered by the top, bottom,
     * inline-start or inline-end overlay.
     *
     * The inline-end band is counted the way Walkontable renders it: cut down by the inline-start band,
     * which has priority, so the two never count the same column twice.
     *
     * Unlike the start band, the end columns are not always among the columns the main table renders: it
     * draws them (under the inline-end overlay) only once the grid is scrolled close enough to its end. So
     * the end columns are taken off the rendered count only when they are in it. Adding the end band to the
     * fixed columns unconditionally reports a grid as covered while a column still scrolls beside the bands.
     *
     * @returns {boolean}
     */
    isMainTableNotFullyCoveredByOverlays(): boolean;
    /**
     * Defines default configuration and initializes WalkOnTable instance.
     *
     * @private
     */
    initializeWalkontable(): void;
    /**
     * Checks if it's possible to create text selection in element.
     *
     * @private
     * @param {HTMLElement} el The element to check.
     * @returns {boolean}
     */
    isTextSelectionAllowed(el: HTMLElement): boolean;
    /**
     * Checks if user's been called mousedown.
     *
     * @private
     * @returns {boolean}
     */
    isMouseDown(): boolean;
    /**
     * Checks if active cell is editing.
     *
     * @private
     * @returns {boolean}
     */
    isCellEdited(): boolean | undefined;
    /**
     * `beforeDraw` callback.
     *
     * @private
     * @param {boolean} force If `true` rendering was triggered by a change of settings or data or `false` if
     *                        rendering was triggered by scrolling or moving selection.
     * @param {object} skipRender Object with `skipRender` property, if it is set to `true ` the next rendering
     *                            cycle will be skipped.
     */
    beforeRender(force: boolean, skipRender: boolean): void;
    /**
     * Renders when a resize of the window changed the counts that fit. A grid that the window scrolls keeps the size of
     * its root when the window is resized (its height follows its content), so `refreshDimensions()` finds no change
     * and does not render, while the room the frozen bands share is the size of the window.
     *
     * `Core#refreshDimensions()` calls it after the `beforeRefreshDimensions` hook let the resize through and when it
     * did not render itself, so a resize that a listener blocked stays blocked.
     */
    renderWhenWindowResizeMovedFixed(): void;
    /**
     * Hands the engine the row-height mode the current options ask for, before a draw. A mode that
     * changed drops the row-height cache, because the heights it holds were summed under the old one.
     *
     * `render()` runs it, and so does `updateSettings()` right after the merge: with rendering suspended
     * a scroll still draws, and that draw has to read the new mode next to the new heights.
     */
    syncRowHeightMode(): void;
    /**
     * `afterRender` callback.
     *
     * The engine fires `onDraw` only from a draw that rendered the cell band, which is what spends the
     * pending theme-measurement drop: the sizes it invalidated have just been taken again against the
     * resolved styles (see `#discardSizesMeasuredWithoutStyles`).
     *
     * @private
     * @param {boolean} force If `true` rendering was triggered by a change of settings or data or `false` if
     *                        rendering was triggered by scrolling or moving selection.
     */
    afterRender(force: boolean): void;
    /**
     * Append row header to a TH element.
     *
     * @private
     * @param {number} visualRowIndex The visual row index.
     * @param {HTMLTableHeaderCellElement} TH The table header element.
     */
    appendRowHeader(visualRowIndex: number, TH: HTMLTableCellElement): void;
    /**
     * Gets the position of a column header element among the corners of its table: the index of the row
     * header column it sits in, or `-1` when it is not a corner. A corner is one of the row header columns
     * its table draws first in every header row. The rendering engine offsets a corner's negative index by
     * the first rendered column, so in a table scrolled horizontally `afterGetColHeader` gets the corner
     * with the index of the column before the first rendered one. A hook that draws into column headers
     * tells the corner by this position, not by a negative index alone.
     *
     * @private
     * @param {HTMLTableCellElement} TH The table header element.
     * @returns {number}
     */
    getColumnHeaderCornerIndex(TH: HTMLTableCellElement): number;
    /**
     * Checks whether a column header element is a corner. See {@link TableView#getColumnHeaderCornerIndex}.
     *
     * @private
     * @param {HTMLTableCellElement} TH The table header element.
     * @returns {boolean}
     */
    isColumnHeaderCorner(TH: HTMLTableCellElement): boolean;
    /**
     * Append column header to a TH element.
     *
     * @private
     * @param {number} visualColumnIndex Visual column index.
     * @param {HTMLTableCellElement} TH The table header element.
     * @param {Function} [label] The function that returns the header label.
     * @param {number} [headerLevel=0] The index of header level counting from the top (positive
     *                                 values counting from 0 to N).
     */
    appendColHeader(visualColumnIndex: number, TH: HTMLTableCellElement, label?: (column?: number, headerLevel?: number) => string | string[], headerLevel?: number): void;
    /**
     * Updates header cell content.
     *
     * @private
     * @param {HTMLElement} element Element to update.
     * @param {number} index Row index or column index.
     * @param {Function} content Function which should be returns content for this cell.
     * @param {number} [headerLevel=0] The index of header level counting from the top (positive
     *                                 values counting from 0 to N).
     */
    updateCellHeader(element: HTMLElement, index: number, content: (index: number, headerLevel?: number) => unknown, headerLevel?: number): void;
    /**
     * Given a element's left (or right in RTL mode) position relative to the viewport, returns maximum
     * element width until the right (or left) edge of the viewport (before scrollbar).
     *
     * @private
     * @param {number} inlineOffset The left (or right in RTL mode) offset.
     * @returns {number}
     */
    maximumVisibleElementWidth(inlineOffset: number): number;
    /**
     * Given a element's top position relative to the viewport, returns maximum element height until the bottom
     * edge of the viewport (before scrollbar).
     *
     * @private
     * @param {number} topOffset The top offset.
     * @returns {number}
     */
    maximumVisibleElementHeight(topOffset: number): number;
    /**
     * Sets new dimensions of the container.
     *
     * @param {number} width The table width.
     * @param {number} height The table height.
     */
    setLastSize(width: number, height: number): void;
    /**
     * Returns cached dimensions.
     *
     * @returns {object}
     */
    getLastSize(): {
        width: number;
        height: number;
    };
    /**
     * Returns the first rendered row in the DOM (usually is not visible in the table's viewport).
     *
     * @returns {number | null}
     */
    getFirstRenderedVisibleRow(): number | null;
    /**
     * Returns the last rendered row in the DOM (usually is not visible in the table's viewport).
     *
     * @returns {number | null}
     */
    getLastRenderedVisibleRow(): number | null;
    /**
     * Returns the first rendered column in the DOM (usually is not visible in the table's viewport).
     *
     * @returns {number | null}
     */
    getFirstRenderedVisibleColumn(): number | null;
    /**
     * Returns the last rendered column in the DOM (usually is not visible in the table's viewport).
     *
     * @returns {number | null}
     */
    getLastRenderedVisibleColumn(): number | null;
    /**
     * Returns the first fully visible row in the table viewport. When the table has overlays the method returns
     * the first row of the master table that is not overlapped by overlay.
     *
     * @returns {number}
     */
    getFirstFullyVisibleRow(): number | null;
    /**
     * Returns the last fully visible row in the table viewport. When the table has overlays the method returns
     * the first row of the master table that is not overlapped by overlay.
     *
     * @returns {number}
     */
    getLastFullyVisibleRow(): number | null;
    /**
     * Returns the first fully visible column in the table viewport. When the table has overlays the method returns
     * the first row of the master table that is not overlapped by overlay.
     *
     * @returns {number}
     */
    getFirstFullyVisibleColumn(): number | null;
    /**
     * Returns the last fully visible column in the table viewport. When the table has overlays the method returns
     * the first row of the master table that is not overlapped by overlay.
     *
     * @returns {number}
     */
    getLastFullyVisibleColumn(): number | null;
    /**
     * Returns the first partially visible row in the table viewport. When the table has overlays the method returns
     * the first row of the master table that is not overlapped by overlay.
     *
     * @returns {number}
     */
    getFirstPartiallyVisibleRow(): number | null;
    /**
     * Returns the last partially visible row in the table viewport. When the table has overlays the method returns
     * the first row of the master table that is not overlapped by overlay.
     *
     * @returns {number}
     */
    getLastPartiallyVisibleRow(): number | null;
    /**
     * Returns the first partially visible column in the table viewport. When the table has overlays the method returns
     * the first row of the master table that is not overlapped by overlay.
     *
     * @returns {number}
     */
    getFirstPartiallyVisibleColumn(): number | null;
    /**
     * Returns the last partially visible column in the table viewport. When the table has overlays the method returns
     * the first row of the master table that is not overlapped by overlay.
     *
     * @returns {number}
     */
    getLastPartiallyVisibleColumn(): number | null;
    /**
     * Returns the total count of the rendered column headers.
     *
     * @returns {number}
     */
    getColumnHeadersCount(): number;
    /**
     * Returns the total count of the rendered row headers.
     *
     * @returns {number}
     */
    getRowHeadersCount(): number;
    /**
     * Returns the table's viewport width. When the table has defined the size of the container,
     * and the columns do not fill the entire viewport, the viewport width is equal to the sum of
     * the columns' widths.
     *
     * @returns {number}
     */
    getViewportWidth(): number;
    /**
     * Returns the table's total width including the scrollbar width.
     *
     * @returns {number}
     */
    getWorkspaceWidth(): number;
    /**
     * Returns the table's viewport height. When the table has defined the size of the container,
     * and the rows do not fill the entire viewport, the viewport height is equal to the sum of
     * the rows' heights.
     *
     * @returns {number}
     */
    getViewportHeight(): number;
    /**
     * Returns the table's total height including the scrollbar height.
     *
     * @returns {number}
     */
    getWorkspaceHeight(): number;
    /**
     * Checks to what overlay the provided element belongs.
     *
     * @param {HTMLElement} element The DOM element to check.
     * @returns {'master'|'inline_start'|'inline_end'|'top'|'top_inline_start_corner'|'top_inline_end_corner'|'bottom'|'bottom_inline_start_corner'|'bottom_inline_end_corner'}
     */
    getElementOverlayName(element: HTMLElement): string;
    /**
     * Gets the overlay instance by its name.
     *
     * @param {'inline_start'|'inline_end'|'top'|'top_inline_start_corner'|'top_inline_end_corner'|'bottom'|'bottom_inline_start_corner'|'bottom_inline_end_corner'} overlayName The overlay name.
     * @returns {Overlay | null}
     */
    getOverlayByName(overlayName: string): WalkontableInstance | import("./3rdparty/walkontable/src/overlay").Overlay | null;
    /**
     * Gets the name of the overlay that currently renders the table. If the method is called out of the render cycle
     * the 'master' name is returned.
     *
     * @returns {string}
     */
    getActiveOverlayName(): string;
    /**
     * Checks if the table is visible or not.
     *
     * @returns {boolean}
     */
    isVisible(): boolean;
    /**
     * Checks if the table has a horizontal scrollbar.
     *
     * @returns {boolean}
     */
    hasVerticalScroll(): boolean;
    /**
     * Checks if the table has a vertical scrollbar.
     *
     * @returns {boolean}
     */
    hasHorizontalScroll(): boolean;
    /**
     * Gets table's width. The returned width is the width of the rendered cells that fit in the
     * current viewport. The value may change depends on the viewport position (scroll position).
     *
     * @returns {boolean}
     */
    getTableWidth(): number;
    /**
     * Gets table's height. The returned height is the height of the rendered cells that fit in the
     * current viewport. The value may change depends on the viewport position (scroll position).
     *
     * @returns {boolean}
     */
    getTableHeight(): number;
    /**
     * Gets table's total width. The returned width is the width of all rendered cells (including headers)
     * that can be displayed in the table.
     *
     * @returns {boolean}
     */
    getTotalTableWidth(): number;
    /**
     * Gets table's total height. The returned height is the height of all rendered cells (including headers)
     * that can be displayed in the table.
     *
     * @returns {boolean}
     */
    getTotalTableHeight(): number;
    /**
     * Gets the table's offset.
     *
     * @returns {{ left: number, top: number }}
     */
    getTableOffset(): {
        left: number;
        top: number;
    };
    /**
     * Gets the current scroll position of the table.
     *
     * @returns {{ left: number, top: number }} The current scroll position.
     */
    getTableScrollPosition(): {
        left: number;
        top: number;
    };
    /**
     * Sets the table's scroll position.
     *
     * @param {{ left: number, top: number }} position The scroll position.
     */
    setTableScrollPosition(position: Record<string, number>): void;
    /**
     * Gets the row header width. If there are multiple row headers, the width of
     * the sum of all of them is returned.
     *
     * @returns {number}
     */
    getRowHeaderWidth(): number;
    /**
     * Gets the column header height. If there are multiple column headers, the height
     * of the sum of all of them is returned.
     *
     * @returns {number}
     */
    getColumnHeaderHeight(): number;
    /**
     * Checks if the table uses the window as a viewport and if there is a vertical scrollbar.
     *
     * @returns {boolean}
     */
    isVerticallyScrollableByWindow(): boolean;
    /**
     * Checks if the table uses the window as a viewport and if there is a horizontal scrollbar.
     *
     * @returns {boolean}
     */
    isHorizontallyScrollableByWindow(): boolean;
    /**
     * Destroys internal WalkOnTable's instance. Detaches all of the bonded listeners.
     *
     * @private
     */
    destroy(): void;
}
export default TableView;
