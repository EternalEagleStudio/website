import type { HotInstance } from '../../core/types';
import type { SummaryEndpoint } from '../columnSummary/columnSummary';
interface MergeCellDescriptor {
    row: number;
    col: number;
    rowspan: number;
    colspan: number;
}
interface NestedHeaderTreeNodeData {
    columnIndex: number;
    origColspan: number;
    headerClassNames: string[];
    label: string;
}
interface NestedHeaderSettings {
    isRoot: boolean;
    colspan: number;
    headerClassNames: string[];
    label: string;
}
type NestedHeadersPluginWithState = {
    getStateManager(): {
        getHeaderTreeNodeData(layer: number, col: number): NestedHeaderTreeNodeData | null | undefined;
    };
};
type NestedHeadersPluginWithSettings = {
    getHeaderSettings(layer: number, col: number): NestedHeaderSettings | null | undefined;
};
/**
 * The size of the array a formula spills, in cells, as `ExportDataProvider#getEngineCellFacts()`
 * reports it.
 */
export interface ArrayFormulaSize {
    rows: number;
    cols: number;
    exported: boolean;
    /**
     * The size before the trailing empty rows and columns were trimmed off, present only when the
     * trim changed it. A CSE array keeps it: Excel never resizes a CSE ref, and the engine's empty
     * value also marks an empty cell the formula references.
     */
    untrimmed?: {
        rows: number;
        cols: number;
        exported: boolean;
    };
}
/**
 * What the Formulas plugin's engine holds for one cell, as `ExportDataProvider#getEngineCellFacts()`
 * reports it: the OOXML error code of its value (`null` when the value is not an error with one),
 * the finite number or boolean the engine computed for it (`null` for a value the user typed, a
 * computed text, or an error), and the size of the array it spills (`null` unless it is the master
 * of an array and the sizes were asked for).
 */
export interface EngineCellFacts {
    errorCode: string | null;
    computedValue: number | boolean | null;
    arraySize: ArrayFormulaSize | null;
}
/**
 * @private
 */
declare class ExportDataProvider {
    #private;
    /**
     * Handsontable instance.
     *
     * @type {Core}
     */
    hot: HotInstance;
    /**
     * Format type class options.
     *
     * @type {object}
     */
    options: Record<string, unknown>;
    /**
     * Initializes the data provider with a reference to the Handsontable instance used to retrieve data for export.
     */
    constructor(hotInstance: HotInstance);
    /**
     * Set options for data provider.
     *
     * @param {object} options Object with specified options.
     */
    setOptions(options: Record<string, unknown>): void;
    /**
     * Builds a 2D array by calling `getCellValue(rowIndex, colIndex)` for every visible
     * cell in the export range, honouring hidden-row and hidden-column exclusions.
     *
     * @private
     * @param {Function} getCellValue Called for each visible cell; its return value is
     *   pushed into the row array.
     * @returns {Array[]}
     */
    _extractDataMatrix<T = any>(getCellValue: (row: number, col: number) => T): T[][];
    /**
     * Get table data based on provided settings to the class constructor.
     *
     * @returns {Array}
     */
    getData(): unknown[][];
    /**
     * Gets list of row headers.
     *
     * @returns {Array}
     */
    getRowHeaders(): Array<string | number | null>;
    /**
     * Gets list of columns headers.
     *
     * @returns {Array}
     */
    getColumnHeaders(): string[];
    /**
     * Gets the column header rows for a text format, top header layer first.
     *
     * With the NestedHeaders plugin enabled, every header layer becomes one row and a group label is
     * repeated once per column it spans, so the rows have the same column count as the data. Without
     * the plugin the single row is the bottom-most header list from {@link ExportDataProvider#getColumnHeaders}.
     *
     * Hidden-column and range handling follow {@link ExportDataProvider#getNestedColumnHeaders}: a group
     * shrinks to its exported columns, and a column whose group root lies before the range start gets
     * an empty label on that layer.
     *
     * @returns {string[][]} One row per header layer, or an empty array when `colHeaders` is off.
     */
    getColumnHeaderRows(): string[][];
    /**
     * Get data range object based on settings provided in the class constructor.
     *
     * @private
     * @returns {object} Returns object with keys `startRow`, `startCol`, `endRow` and `endCol`.
     */
    _getDataRange(): {
        startRow: number;
        startCol: number;
        endRow: number;
        endCol: number;
    };
    /**
     * Get raw source data (formulas) based on provided settings to the class constructor.
     *
     * Mirrors {@link ExportDataProvider#getData} but uses `getSourceDataAtCell` so that cells
     * containing HyperFormula formulas return the raw formula string (e.g. `'=SUM(A1:A3)'`)
     * rather than the calculated value.
     *
     * The matrix is walked by visual index, while `getSourceDataAtCell` takes a physical row (and a
     * visual column), so the row is translated first. Without it, a sorted, moved, trimmed or
     * filtered grid paired a cell with another record's formula.
     *
     * @returns {Array}
     */
    getSourceData(): unknown[][];
    /**
     * Gets the named expressions of the Formulas plugin's engine, each with its definition: the
     * formula text (`=Sheet1!$A$1:$A$3`), or, for a name defined with a constant, that constant
     * spelled as a formula literal (`5`, `"text"`, `TRUE()`). The definition is `null` when the
     * constant cannot be spelled. `scope` is `null` for a workbook-scoped name and the engine sheet
     * name for a name scoped to a sheet; the workbook names come first, in the engine's order, then
     * each sheet's names, in the engine's sheet order. Empty when the Formulas plugin is absent or
     * disabled.
     *
     * @returns {Array<{ name: string, formula: string|null, scope: string|null }>}
     */
    getNamedExpressions(): Array<{
        name: string;
        formula: string | null;
        scope: string | null;
    }>;
    /**
     * Gets the Formulas plugin's engine and the name of the engine sheet it binds this grid to, or
     * `null` when the plugin is absent or disabled. Grids of one export may share an engine; the
     * engine object tells them apart.
     *
     * @returns {{ engine: object, sheetName: string }|null}
     */
    getFormulasBinding(): {
        engine: object;
        sheetName: string;
    } | null;
    /**
     * Gets, for every cell of the export range, what the Formulas plugin's engine holds for it, in ONE
     * pass that reads each cell's type and value once: the OOXML error code of its value, the number
     * or boolean the engine computed for it, and, when `withArraySizes` is `true`, the size of the
     * array it spills. An entry is `null` when the engine holds nothing to report for the cell (an
     * empty cell, a typed text or number), when the engine has no row or column for it (the syncer
     * answers `-1`). Without the Formulas plugin, or with it disabled, the answer is `null` itself:
     * no matrix is built.
     *
     * The error code comes from the engine's own cell value, not from the displayed text, which
     * cannot tell the error `#N/A` from the text a formula such as `="#N/A"` answers, and which the
     * engine's language translates. It is read for every cell, a typed `#N/A` (`VALUE`) included:
     * the XLSX export writes a cell whose value is an error as that code, with and without
     * `exportFormulas`.
     *
     * The computed value is read for a formula cell, an array formula and the cells an array spills
     * (`ARRAY`), when the value is a finite number or a boolean. The XLSX export writes such a cell
     * with the engine's type, so a computed number in a text column is not written as text, which a
     * reader that takes cached values without recalculating would not count (`=SUM()` over a spill).
     *
     * The array size is read for a cell the engine types `ARRAYFORMULA` (a spilling function such as
     * `SEQUENCE`, or `ARRAYFORMULA(…)`). HyperFormula has no public API for the spill range. The size
     * is read from the engine's array mapping (`arrayMapping.getArrayByCorner()`), which holds the
     * room the engine reserved for every array. For `FILTER` that is the size of its input, padded with
     * the engine's empty value, so the trailing rows and columns holding only that value are trimmed
     * off (`readMappedArraySize()`); when that changes the size, the reserved one is kept as
     * `untrimmed`, which the XLSX export uses for a CSE array (`ARRAYFORMULA(…)`), whose ref Excel
     * never resizes. That mapping is `@internal` in HyperFormula and may change between
     * 3.x releases, so it is duck-typed and, when it is missing or answers an unexpected shape, the
     * size is estimated by walking right, then down, from the master over the cells the engine types
     * `ARRAY`, bounded by the sheet's dimensions. The walk is only an estimate: a spilled cell next to
     * the master can belong to another array (a `=SEQUENCE(3)` in B1 spills into B2, right of a master
     * in A2), so it can over-count, and the export refuses a ref that overlaps an earlier one
     * (`types/xlsx.ts`). `isCellPartOfArray()` cannot drive the walk: it is `true` for a neighboring
     * array's master too. `exported` tells whether every spilled row and column lands in the exported
     * matrix right after the master, so the spill keeps its shape in the file. It is `false` when the
     * spill crosses a trimmed row, a hidden row or column the export leaves out, or the `range` edge.
     *
     * @param {boolean} withArraySizes Whether to read the array sizes (`exportFormulas`).
     * @returns {Array[]|null}
     */
    getEngineCellFacts(withArraySizes: boolean): (EngineCellFacts | null)[][] | null;
    /**
     * Returns the rows the exported data matrix leaves out, as the row indexes the formulas'
     * references use, so the formula normalizer can shift every reference below them up.
     *
     * With the Formulas plugin on, a reference names an engine row, and the engine keeps every row,
     * in the grid's order, trimmed and filtered-out ones included. The set then holds the engine
     * index of every row with no visual index (trimmed or filtered out, which the syncer answers with
     * `-1`), plus the hidden rows when `exportHiddenRows` is `false`, plus, when `withOutsideRange` is
     * `true`, every row outside the `range` option (the defined names are moved by it; cell formulas
     * are not). Without the plugin, a formula is the text the user typed, so only the hidden rows are
     * left out, by physical index.
     *
     * @param {boolean} [withOutsideRange=false] Whether to add the engine rows outside `range`.
     * @returns {Set<number>}
     */
    getExcludedHiddenRows(withOutsideRange?: boolean): Set<number>;
    /**
     * Returns the columns the exported data matrix leaves out, as the column indexes the formulas'
     * references use, so the formula normalizer can shift every reference right of them left.
     *
     * With the Formulas plugin on, a reference names an engine column, and the engine's column order
     * follows the visual one (a moved column moves in the engine too). The set then holds the engine
     * index of every column with no visual index, plus the hidden columns when `exportHiddenColumns`
     * is `false`, plus, when `withOutsideRange` is `true`, every column outside the `range` option.
     * Without the plugin, only the hidden columns are left out, by physical index.
     *
     * @param {boolean} [withOutsideRange=false] Whether to add the engine columns outside `range`.
     * @returns {Set<number>}
     */
    getExcludedHiddenColumns(withOutsideRange?: boolean): Set<number>;
    /**
     * Returns the 0-based data-array row indices for rows that are hidden in
     * Handsontable and are included in the exported data matrix.
     *
     * Only returns a non-empty array when `exportHiddenRows` is `'hide'`.
     * When `true`, all rows are visible in Excel. When `false`, hidden rows
     * are omitted entirely and there is nothing to mark as hidden.
     *
     * @returns {number[]}
     */
    getHiddenRowDataIndices(): number[];
    /**
     * Returns the 0-based data-array column indices for columns that are hidden in
     * Handsontable and are included in the exported data matrix.
     *
     * Only returns a non-empty array when `exportHiddenColumns` is `'hide'`.
     * When `true`, all columns are visible in Excel. When `false`, hidden columns
     * are omitted entirely and there is nothing to mark as hidden.
     *
     * @returns {number[]}
     */
    getHiddenColumnDataIndices(): number[];
    /**
     * Gets the function argument separator used by the HyperFormula engine, if active.
     *
     * Returns `','` when the Formulas plugin is absent or disabled, since that is the
     * separator OOXML (Excel) always expects.
     *
     * @returns {string}
     */
    getFormulasSeparator(): string;
    /**
     * Gets the decimal separator of the HyperFormula engine's number literals, if active.
     *
     * Returns `'.'` when the Formulas plugin is absent or disabled, since that is the
     * separator OOXML (Excel) always expects.
     *
     * @returns {string}
     */
    getFormulasDecimalSeparator(): string;
    /**
     * Gets cell meta for all cells in the export range.
     *
     * Returns a 2D array of cell meta objects with the same structure as {@link ExportDataProvider#getData}.
     * Each entry corresponds to the cell at the same position in the data array.
     *
     * @returns {Array}
     */
    getCellsMeta(): Record<string, unknown>[][];
    /**
     * Gets rendered DOM elements for all cells in the export range.
     *
     * Returns a 2D array of `HTMLElement | null` values with the same structure as
     * {@link ExportDataProvider#getCellsMeta}. An entry is `null` when the cell is outside
     * the rendered viewport (virtualised grid).
     *
     * @returns {Array}
     */
    getCellElements(): (HTMLTableCellElement | null)[][];
    /**
     * Gets the merged cells configuration filtered to the current export range.
     *
     * Returned coordinates are 0-based data-array indices (matching the same coordinate
     * space as {@link ExportDataProvider#getData}). Hidden rows/columns excluded from the export
     * are accounted for: the row/col offsets are compressed and the rowspan/colspan values
     * are reduced to cover only the exported cells within the merge span.
     *
     * Merges whose top-left cell is excluded, or that collapse to a single cell after
     * exclusion, are omitted from the result.
     *
     * @returns {Array}
     */
    getMergeCells(): MergeCellDescriptor[];
    /**
     * Gets widths (in pixels) for all visible columns in the export range.
     *
     * Returns values in the same column order as {@link ExportDataProvider#getData}.
     *
     * @returns {Array}
     */
    getColumnsWidths(): number[];
    /**
     * Gets heights (in pixels) for all visible rows in the export range.
     *
     * Returns values in the same row order as {@link ExportDataProvider#getData}.
     *
     * @returns {Array}
     */
    getRowsHeights(): number[];
    /**
     * Gets the number of exported rows that sit in the frozen band (`fixedRowsTop` setting).
     *
     * Counts only the rows among the first `fixedRowsTop` visual rows that the export writes:
     * rows outside the `range` option are skipped, and so are hidden rows when
     * `exportHiddenRows` is `false`. This keeps the sheet's frozen pane on the same rows
     * that are frozen on screen.
     *
     * @returns {number}
     */
    getFrozenRows(): number;
    /**
     * Gets the number of exported columns that sit in the frozen band (`fixedColumnsStart` setting).
     *
     * Counts only the columns among the first `fixedColumnsStart` visual columns that the export
     * writes: columns outside the `range` option are skipped, and so are hidden columns when
     * `exportHiddenColumns` is `false`. This keeps the sheet's frozen pane on the same columns
     * that are frozen on screen.
     *
     * @returns {number}
     */
    getFrozenColumns(): number;
    /**
     * Gets nested column header data from the NestedHeaders plugin for the current export range.
     *
     * Returns `null` when the NestedHeaders plugin is not enabled. Otherwise returns an array
     * of layers, where each layer is an array of `{ label, colspan, className }` objects
     * representing the visible column headers in that layer. Hidden columns (when
     * `exportHiddenColumns` is `false`) are excluded and their colspan contribution is removed
     * from spanning headers.
     *
     * @returns {Array[]|null}
     */
    getNestedColumnHeaders(): {
        label: string;
        colspan: number;
        className: string;
    }[][] | null;
    /**
     * Gets the label of the nested header whose span starts at the given column, as the grid displays it.
     *
     * The label is read through `getColHeader()`, so the `modifyColumnHeaderValue` hook applies to it the
     * same way it applies to the rendered header and to the flat header row. Call it for the root column of
     * a span only: for a column inside a span, `getColHeader()` resolves the covering header and returns
     * its label again.
     *
     * @param {number} col The visual index of the column the header span starts at.
     * @param {number} layer The header layer index, `0` for the top layer.
     * @returns {string}
     */
    _getNestedHeaderLabel(col: number, layer: number): string;
    /**
     * Appends a nested header entry for a single column when hidden columns are included in the export.
     *
     * @param {object} nestedHeadersPlugin The NestedHeaders plugin instance.
     * @param {number} layer The header layer index.
     * @param {number} col The current column index.
     * @param {number} endCol The last column index of the export range.
     * @param {Array} layerHeaders The array to push the header entry into.
     * @returns {number} The next column index to process.
     */
    _appendNestedHeaderWithHidden(nestedHeadersPlugin: NestedHeadersPluginWithState, layer: number, col: number, endCol: number, layerHeaders: Array<{
        label: string;
        colspan: number;
        className: string;
    }>): number;
    /**
     * Appends a nested header entry for a single column when hidden columns are excluded from the export.
     *
     * @param {object} nestedHeadersPlugin The NestedHeaders plugin instance.
     * @param {number} layer The header layer index.
     * @param {number} col The current column index.
     * @param {number} endCol The last column index of the export range.
     * @param {Array} layerHeaders The array to push the header entry into.
     * @returns {number} The next column index to process.
     */
    _appendNestedHeaderWithoutHidden(nestedHeadersPlugin: NestedHeadersPluginWithSettings & NestedHeadersPluginWithState, layer: number, col: number, endCol: number, layerHeaders: Array<{
        label: string;
        colspan: number;
        className: string;
    }>): number;
    /**
     * Gets `headerClassName` values for all visible column headers in the export range.
     *
     * Returns values in the same column order as {@link ExportDataProvider#getColumnHeaders}.
     * An empty string is returned for columns that have no `headerClassName` configured.
     *
     * @returns {string[]}
     */
    getColumnHeadersClassNames(): string[];
    /**
     * Gets the layout direction the Handsontable instance renders in. `isRtl()` resolves
     * `layoutDirection: 'inherit'` against the page, so a grid on a right-to-left page exports a
     * right-to-left sheet, and the import compares against the same answer.
     *
     * @returns {'ltr'|'rtl'}
     */
    getLayoutDirection(): "rtl" | "ltr";
    /**
     * Gets column summary endpoint descriptors from the ColumnSummary plugin, translated
     * into the coordinate space of the exported data array.
     *
     * Returns an empty array when the plugin is absent or disabled.
     * Each descriptor contains:
     *
     * - `destRow` / `destCol` — 0-based indices into `getData()` identifying the destination cell.
     * - `type` — lowercase summary type (`'sum'`, `'min'`, `'max'`, `'count'`, `'average'`, `'custom'`).
     * - `sourceCol` — 0-based data-array column index of the source column.
     * - `sourceRanges` — array of `[startDataRow, endDataRow]` pairs (inclusive, 0-based) covering
     *   the source rows after hidden-row exclusion and range clamping.
     *
     * @returns {Array}
     */
    getColumnSummaries(): object[];
    /**
     * Translates a single ColumnSummary endpoint into an export-coordinate summary descriptor.
     *
     * Converts physical row/column indices to 0-based data-array positions, builds the
     * compacted source-range array (merging consecutive indices), and excludes all
     * destination rows supplied in `allDestRows` to prevent circular Excel formula chains.
     *
     * Returns `null` when the endpoint falls outside the export range or produces no
     * valid source rows after filtering.
     *
     * An endpoint with `includeSummaryResults` counts the results of other summaries, which the source
     * ranges leave out, so no formula over those ranges gives its result. Its descriptor carries
     * `includesSummaryResults`, and the destination is written as its value.
     *
     * @private
     * @param {object} endpoint ColumnSummary endpoint object from `getAllEndpoints()`.
     * @param {number} startRow First visual row of the export range.
     * @param {number} endRow Last visual row of the export range.
     * @param {number} startCol First visual column of the export range.
     * @param {number} endCol Last visual column of the export range.
     * @param {Set<number>} allDestRows Data-array row indices of all summary destinations.
     * @returns {object|null}
     */
    _transformEndpointToSummary(endpoint: SummaryEndpoint, startRow: number, endRow: number, startCol: number, endCol: number, allDestRows: Set<number>): {
        destRow: number;
        destCol: number;
        type: string;
        sourceCol: number;
        sourceRanges: [number, number][];
        includesSummaryResults: boolean;
    } | null;
    /**
     * Counts the number of indices in `[start, end)` for which `isIncluded` returns `true`.
     *
     * Used by {@link ExportDataProvider#_physicalRowToDataIndex} and
     * {@link ExportDataProvider#_physicalColToDataIndex} to compute the 0-based data-array
     * position of a visual index by counting the visible indices that precede it.
     *
     * @private
     * @param {number} end Exclusive upper bound (the target visual index).
     * @param {number} start Inclusive lower bound of the export range.
     * @param {Function} isIncluded Returns `true` for indices that appear in the exported data.
     * @returns {number}
     */
    _countVisibleBefore(end: number, start: number, isIncluded: (i: number) => boolean): number;
    /**
     * Converts a physical row index to a 0-based index into the exported data array.
     *
     * Returns `null` if the row is outside the export range, is hidden and hidden rows
     * are not being exported, or has no visual equivalent.
     *
     * @private
     * @param {number} physRow Physical row index.
     * @param {number} startRow First visual row of the export range.
     * @param {number} endRow Last visual row of the export range.
     * @returns {number|null}
     */
    _physicalRowToDataIndex(physRow: number, startRow: number, endRow: number): number | null;
    /**
     * Converts a physical column index to a 0-based index into the exported data array.
     *
     * Returns `null` if the column is outside the export range, is hidden and hidden
     * columns are not being exported, or has no visual equivalent.
     *
     * @private
     * @param {number} physCol Physical column index.
     * @param {number} startCol First visual column of the export range.
     * @param {number} endCol Last visual column of the export range.
     * @returns {number|null}
     */
    _physicalColToDataIndex(physCol: number, startCol: number, endCol: number): number | null;
    /**
     * Returns the natural (pre-hiding) width in pixels for a hidden column.
     *
     * `getColWidth()` returns 0 for hidden columns because the HiddenColumns plugin
     * overrides the `modifyColWidth` hook. This method reads the configured width
     * from the cell meta or the `colWidths` setting, bypassing that hook.
     *
     * @private
     * @param {number} colIndex Visual column index.
     * @returns {number}
     */
    _getNaturalColWidth(colIndex: number): number;
    /**
     * Returns the natural (pre-hiding) height in pixels for a hidden row.
     *
     * `getRowHeight()` returns 0 for hidden rows because the HiddenRows plugin
     * overrides the `modifyRowHeight` hook. This method reads the configured height
     * from the settings (`rowHeights` and `minRowHeights`), bypassing that hook.
     *
     * @private
     * @param {number} rowIndex Visual row index.
     * @returns {number}
     */
    _getNaturalRowHeight(rowIndex: number): number;
    /**
     * Check if row at specified row index is hidden.
     *
     * @private
     * @param {number} row Row index.
     * @returns {boolean}
     */
    _isHiddenRow(row: number): boolean;
    /**
     * Check if column at specified column index is hidden.
     *
     * @private
     * @param {number} column Visual column index.
     * @returns {boolean}
     */
    _isHiddenColumn(column: number): boolean;
}
export default ExportDataProvider;
