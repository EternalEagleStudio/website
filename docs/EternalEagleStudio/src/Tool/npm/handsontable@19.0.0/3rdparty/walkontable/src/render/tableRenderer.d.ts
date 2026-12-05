import type { RowHeadersRenderer } from './rowHeaders';
import type { ColumnHeaderRowsRenderer } from './columnHeaderRows';
import type { ColumnHeadersRenderer } from './columnHeaders';
import type { ColGroupRenderer } from './colGroup';
import type { RowsRenderer } from './rows';
import type { CellsRenderer } from './cells';
import type RowFilter from '../filter/row';
import type ColumnFilter from '../filter/column';
import type RowUtils from '../axisSizing/rowUtils';
import type ColumnUtils from '../axisSizing/columnUtils';
import type { StylesHandler } from '../types';
/**
 * Asked for every cell in the rendered band before the cell element is reset and painted.
 * Answering `false` leaves the element exactly as the previous draw left it. `band` is the identity
 * of the rendered band (the overlay with its offsets and sizes); `stableBand` is the overlay name
 * alone, offered where the rows recycle so a cell that kept its element across a scroll can read as
 * unchanged, and `null` where it may not be used.
 */
export type ShouldPaintCell = (sourceRow: number, sourceColumn: number, TD: HTMLTableCellElement, band: string, stableBand: string | null) => boolean;
/**
 * TableRenderer class collects all renderers and properties necessary for table creation. It's
 * responsible for adjusting and rendering each renderer.
 *
 * Below is a diagram of the renderers together with an indication of what they are responisble for.
 *   <table>
 *     <colgroup>  \ (root node)
 *       <col>      \
 *       <col>       \___ ColGroupRenderer
 *       <col>       /
 *       <col>      /
 *     </colgroup> /
 *     <thead>     \ (root node)
 *       <tr>       --- ColumnHeaderRowsRenderer
 *         <th>      \
 *         <th>       \__ ColumnHeadersRenderer
 *         <th>       /
 *         <th>      /
 *       </tr>      /
 *     </thead>    /
 *     <tbody>   ¯¯¯¯¯¯¯¯¯¯¯¯¯¯¯¯¯¯¯\ (root node)
 *       <tr>   (root node)          \
 *         <th>  --- RowHeadersRenderer
 *         <td>  \                     \
 *         <td>   -- CellsRenderer      \
 *         <td>  /                       \
 *       </tr>                            \
 *       <tr>   (root node)                \
 *         <th>  --- RowHeadersRenderer     \
 *         <td>  \                           \___ RowsRenderer
 *         <td>   -- CellsRenderer           /
 *         <td>  /                          /
 *       </tr>                             /
 *       <tr>   (root node)               /
 *         <th>  --- RowHeadersRenderer  /
 *         <td>  \                      /
 *         <td>   -- CellsRenderer     /
 *         <td>  /                    /
 *       </tr>                       /
 *     </tbody>  ___________________/
 *   </table>.
 *
 * @class {RowsRenderer}
 */
export declare class TableRenderer {
    #private;
    /**
     * Table element which will be used to render the children element.
     *
     * @type {HTMLTableElement}
     */
    rootNode: HTMLTableElement;
    /**
     * Document owner of the root node.
     *
     * @type {HTMLDocument}
     */
    rootDocument: Document;
    /**
     * Renderer class responsible for rendering row headers.
     *
     * @type {RowHeadersRenderer}
     */
    rowHeaders: RowHeadersRenderer | null;
    /**
     * Renderer class responsible for rendering column header rows (TR elements in THEAD).
     *
     * @type {ColumnHeaderRowsRenderer}
     */
    columnHeaderRows: ColumnHeaderRowsRenderer | null;
    /**
     * Renderer class responsible for rendering column headers (TH elements in TR).
     *
     * @type {ColumnHeadersRenderer}
     */
    columnHeaders: ColumnHeadersRenderer | null;
    /**
     * Renderer class responsible for rendering col in colgroup.
     *
     * @type {ColGroupRenderer}
     */
    colGroup: ColGroupRenderer | null;
    /**
     * Renderer class responsible for rendering rows in tbody.
     *
     * @type {RowsRenderer}
     */
    rows: RowsRenderer | null;
    /**
     * Renderer class responsible for rendering cells.
     *
     * @type {CellsRenderer}
     */
    cells: CellsRenderer | null;
    /**
     * Row filter which contains all necessary information about row index transformation.
     *
     * @type {RowFilter}
     */
    rowFilter: RowFilter | null;
    /**
     * Column filter which contains all necessary information about column index transformation.
     *
     * @type {ColumnFilter}
     */
    columnFilter: ColumnFilter | null;
    /**
     * Row utils class which contains all necessary information about sizes of the rows.
     *
     * @type {RowUtils}
     */
    rowUtils: RowUtils | null;
    /**
     * Column utils class which contains all necessary information about sizes of the columns.
     *
     * @type {ColumnUtils}
     */
    columnUtils: ColumnUtils | null;
    /**
     * Indicates how much rows should be rendered to fill whole table viewport.
     *
     * @type {number}
     */
    rowsToRender: number;
    /**
     * Indicates how much columns should be rendered to fill whole table viewport.
     *
     * @type {number}
     */
    columnsToRender: number;
    /**
     * The visible row index the cell and row-header renderers start painting from on this render.
     * The rows before it keep their TR children exactly as the previous render left them: no reset,
     * no `cellRenderer` call, no `shouldPaintCell` question, no header repaint. `0` paints the whole
     * band — the default, and the state after every `render()`. Set per render through
     * `setPaintWindow`; the row-band refill in `table/drawCycle.ts` is the one caller.
     *
     * @type {number}
     */
    paintFromRow: number;
    /**
     * An array of functions to be used as a content factory to row headers.
     *
     * @type {Function[]}
     */
    rowHeaderFunctions: Function[];
    /**
     * Count of the function used to render row headers.
     *
     * @type {number}
     */
    rowHeadersCount: number;
    /**
     * An array of functions to be used as a content factory to column headers.
     *
     * @type {Function[]}
     */
    columnHeaderFunctions: Function[];
    /**
     * Count of the function used to render column headers.
     *
     * @type {number}
     */
    columnHeadersCount: number;
    /**
     * Cell renderer used to render cells content.
     *
     * @type {Function}
     */
    cellRenderer: Function;
    /**
     * Tells whether a cell element has to be reset and painted on this draw (see the
     * `shouldPaintCell` setting).
     *
     * @type {Function}
     */
    shouldPaintCell: ShouldPaintCell;
    /**
     * Holds the name of the currently active overlay.
     *
     * @type {'inline_start'|'inline_end'|'top'|'top_inline_start_corner'|'top_inline_end_corner'|'bottom'|'bottom_inline_start_corner'|'bottom_inline_end_corner'|'master'}
     */
    activeOverlayName: string;
    /**
     * Styles handler instance.
     */
    stylesHandler: StylesHandler;
    /**
     * Creates a new TableRenderer instance.
     *
     * @param {HTMLTableElement} rootNode The HTML table element to use as the root node for rendering.
     * @param {object} options The configuration options.
     * @param {Function} [options.cellRenderer] The cell renderer function.
     * @param {Function} [options.shouldPaintCell] The per-cell paint gate.
     * @param {StylesHandler} [options.stylesHandler] The styles handler instance.
     */
    constructor(rootNode: HTMLTableElement, { cellRenderer, shouldPaintCell, stylesHandler }?: {
        cellRenderer?: Function;
        shouldPaintCell?: ShouldPaintCell;
        stylesHandler?: StylesHandler;
    });
    /**
     * Sets the overlay that is currently rendered. If `null` is provided, the master overlay is set.
     *
     * @param {'inline_start'|'inline_end'|'top'|'top_inline_start_corner'|'top_inline_end_corner'|'bottom'|'bottom_inline_start_corner'|'bottom_inline_end_corner'|'master'} overlayName The overlay name.
     */
    setActiveOverlayName(overlayName: string): void;
    /**
     * Set row and column util classes.
     *
     * @param {RowUtils} rowUtils RowUtils instance which provides useful methods related to row sizes.
     * @param {ColumnUtils} columnUtils ColumnUtils instance which provides useful methods related to row sizes.
     */
    setAxisUtils(rowUtils: RowUtils, columnUtils: ColumnUtils): void;
    /**
     * Sets viewport size of the table.
     *
     * @param {number} rowsCount An amount of rows to render.
     * @param {number} columnsCount An amount of columns to render.
     */
    setViewportSize(rowsCount: number, columnsCount: number): void;
    /**
     * Restricts the next `render()`'s cell and row-header repaint to the rows at and after
     * `fromVisibleRow`. The caller guarantees that every row before it holds the same source row, in
     * the same column band, as on the previous render: the TR nodes are reused in place, so a band
     * whose start row or column band moved re-identifies every element and must repaint everything.
     * The window applies to one render only; `render()` clears it.
     *
     * @param {number} fromVisibleRow The first visible row index to repaint; `0` repaints the whole band.
     * @returns {TableRenderer}
     */
    setPaintWindow(fromVisibleRow: number): this;
    /**
     * Marks this draw as one where the column-header (THEAD) pass may be skipped, provided the column
     * render window is unchanged since the last header render. The draw cycle sets this to `true` only
     * for a pure vertical scroll (nothing but the vertical scroll position changed), and to `false`
     * otherwise, so any data, settings, selection, or column-window change re-renders the headers.
     *
     * @param {boolean} skippable Whether the column-header pass may be skipped for this draw.
     */
    setColumnHeadersRenderSkippable(skippable: boolean): void;
    /**
     * Records whether this draw was entered as a scroll draw.
     *
     * @param {boolean} scrollDriven Whether the draw is scroll-driven.
     */
    setScrollDrivenDraw(scrollDriven: boolean): void;
    /**
     * Records whether the viewport allows row recycling on this draw.
     *
     * @param {boolean} allowed Whether row recycling is allowed.
     */
    setRowRecyclingAllowed(allowed: boolean): void;
    /**
     * The host's `renderEpoch` setting as this draw started (`DrawContext#renderEpochAtDrawStart`). The
     * rows renderer records it with the band it rendered: a renderable row index means the same row
     * only within one index-mapper state, so a rotation between two draws is sound only while the
     * epoch did not move in between.
     *
     * @type {number}
     */
    renderEpoch: number;
    /**
     * Records the host's render epoch this draw started from.
     *
     * @param {number} epoch The `renderEpoch` setting at draw start.
     */
    setRenderEpoch(epoch: number): void;
    /**
     * Whether the cells renderer may offer the host a stable paint identity for a cell: the overlay name
     * alone instead of the band's offsets and sizes (see `CellsRenderer#render`). `true` for every draw
     * of a table whose rows recycle, scroll-driven or not: the host compares a cell's stamp against the
     * one the previous draw wrote, so the identity has to be the same kind on consecutive draws, or a
     * full draw after a scroll draw would read every cell as changed. The rotation itself is what only
     * a scroll-driven draw performs (`isRowRecyclingAllowed()`). The host still decides per cell,
     * because it knows which cells paint something that depends on where the band starts or ends:
     * MergeCells clamps a merged block's span to the rendered band, and the block's cells keep the
     * full identity.
     *
     * @returns {boolean}
     */
    hasStableCellIdentity(): boolean;
    /**
     * Whether the rows renderer may rotate the TR elements on this draw, so a row that stays in the
     * band keeps its element. Only on a scroll-driven draw (any other draw keeps the band where it is
     * or rebuilds it) and only where the viewport allows it (element-scrolled on both axes).
     *
     * @returns {boolean}
     */
    isRowRecyclingAllowed(): boolean;
    /**
     * Sets row and column filter instances.
     *
     * @param {RowFilter} rowFilter Row filter instance which contains all necessary information about row index transformation.
     * @param {ColumnFilter} columnFilter Column filter instance which contains all necessary information about row
     * index transformation.
     */
    setFilters(rowFilter: RowFilter, columnFilter: ColumnFilter): void;
    /**
     * Sets row and column header functions.
     *
     * @param {Function[]} rowHeaders Row header functions. Factories for creating content for row headers.
     * @param {Function[]} columnHeaders Column header functions. Factories for creating content for column headers.
     */
    setHeaderContentRenderers(rowHeaders: Function[], columnHeaders: Function[]): void;
    /**
     * Sets table renderers.
     *
     * @param {renderers} renderers The renderer units.
     * @param {RowHeadersRenderer} renderers.rowHeaders Row headers renderer.
     * @param {ColumnHeaderRowsRenderer} renderers.columnHeaderRows Column header rows renderer.
     * @param {ColumnHeadersRenderer} renderers.columnHeaders Column headers renderer.
     * @param {ColGroupRenderer} renderers.colGroup Col group renderer.
     * @param {RowsRenderer} renderers.rows Rows renderer.
     * @param {CellsRenderer} renderers.cells Cells renderer.
     */
    setRenderers({ rowHeaders, columnHeaderRows, columnHeaders, colGroup, rows, cells }: {
        rowHeaders: RowHeadersRenderer;
        columnHeaderRows: ColumnHeaderRowsRenderer;
        columnHeaders: ColumnHeadersRenderer;
        colGroup: ColGroupRenderer;
        rows: RowsRenderer;
        cells: CellsRenderer;
    }): void;
    /**
     * Transforms visual/rendered row index to source index.
     *
     * @param {number} rowIndex Rendered index.
     * @returns {number}
     */
    renderedRowToSource(rowIndex: number): number;
    /**
     * Transforms visual/rendered column index to source index.
     *
     * @param {number} columnIndex Rendered index.
     * @returns {number}
     */
    renderedColumnToSource(columnIndex: number): number;
    /**
     * Returns `true` if the accessibility-related ARIA tags should be added to the table, `false` otherwise.
     *
     * @returns {boolean}
     */
    isAriaEnabled(): boolean;
    /**
     * Returns the instance-unique prefix a column-header id is built from (`${prefix}${columnIndex}`),
     * or an empty string when the host supplied no instance id. The column-header renderer stamps the id
     * on the owning overlay's header and the cells renderer points at it through `aria-describedby`, so
     * the header label is announced together with the cell. Keyed by the rendered column index (the
     * Walkontable column, which core has already collapsed from physical to renderable space), the
     * reference stays valid across horizontal scroll and pooled-node reuse; the instance id keeps it
     * unique when several grids share a page. Draw-constant, so both renderers resolve it once per draw
     * and append the column index per element instead of reading the setting on every one.
     *
     * @returns {string}
     */
    getAriaColumnHeaderIdPrefix(): string;
    /**
     * Returns the number of frozen start columns. Draw-constant; in core the setting is a function that
     * walks the index mapper, so the column-header renderer reads it once per draw and passes it to
     * `ownsAriaColumnHeaderId` rather than resolving it per header cell.
     *
     * @returns {number}
     */
    getFixedColumnsStart(): number;
    /**
     * Returns the renderable index of the first of the frozen end columns, or `Infinity` when none is
     * frozen. Draw-constant, for the same reason as {@link TableRenderer#getFixedColumnsStart}.
     *
     * @returns {number}
     */
    getFirstFixedEndColumn(): number;
    /**
     * Returns how many pixels the first column of this table reaches over the freeze line: the end band's
     * overlap (`getFreezeLineOverlap()` in `settings/fixedColumnsEnd.ts`) in the three end clones, `0` in every
     * other table. Draw-constant.
     *
     * @returns {number}
     */
    getFreezeLineOverlap(): number;
    /**
     * Returns the 1-based `aria-colindex` of a column header cell. A column header names its column by
     * its place in the grid (row headers counted in), exactly as the body cells of that column do, in
     * every table: counted from the table's own first rendered cell, the headers of a scrolled master or
     * top clone, or of an end clone, would all claim the first columns, and a screen reader would meet
     * two headers with different indexes for one column. A row header cell of the header row keeps the
     * position it has in the row.
     *
     * @param {number} visibleColumnIndex The cell's index in the rendered header row (row headers included).
     * @param {number} sourceColumnIndex The rendered (renderable) column index, or a negative number for
     *                                   a row header cell.
     * @returns {number}
     */
    getAriaColumnHeaderIndex(visibleColumnIndex: number, sourceColumnIndex: number): number;
    /**
     * Returns `true` when the currently rendered overlay is the single owner of the `aria-describedby`
     * id for the given column, so exactly one header in the whole grid carries it. A frozen
     * (inline-start) column is owned by the inline-start overlay, which always renders it, and a frozen
     * end column by the inline-end overlay; every other column is owned by the master. The master also
     * renders the frozen columns when the band reaches them, so it must decline them there to avoid a
     * duplicate id; the sticky clones (top, bottom, corners) never own an id - they are duplicate copies
     * of a header the master or an inline overlay already carries.
     *
     * @param {number} sourceColumnIndex The rendered (renderable) column index.
     * @param {number} fixedColumnsStart The number of frozen start columns, read once per draw by the
     *                                   caller - in core it is a function that walks the index mapper, so
     *                                   it must not be read per header cell.
     * @param {number} [firstFixedEndColumn=Infinity] The index of the first frozen end column, read once
     *                                   per draw by the caller (see {@link TableRenderer#getFirstFixedEndColumn}).
     * @returns {boolean}
     */
    ownsAriaColumnHeaderId(sourceColumnIndex: number, fixedColumnsStart: number, firstFixedEndColumn?: number): boolean;
    /**
     * Returns `true` when the grid has at least one column-header row. Read grid-wide from the settings
     * rather than from this table's own `columnHeadersCount`, because a clone that renders no header row
     * (the bottom overlays) reports `0` while the grid still has headers its cells should reference.
     *
     * @returns {boolean}
     */
    hasColumnHeaders(): boolean;
    /**
     * Renders the table.
     */
    render(): void;
}
