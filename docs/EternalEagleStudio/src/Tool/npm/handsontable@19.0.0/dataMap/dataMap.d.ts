import type { HotInstance } from '../core/types';
import type { default as MetaManager } from './metaManager';
import type { DataAccessorFn } from './dataSource';
/**
 * Utility class that gets and saves data from/to the data source using mapping of columns numbers to object property names.
 *
 * @todo Refactor arguments of methods getRange, getText to be numbers (not objects).
 * @todo Remove priv, GridSettings from object constructor.
 *
 * @class DataMap
 * @private
 */
declare class DataMap {
    #private;
    /**
     * @type {number}
     */
    static get DESTINATION_RENDERER(): number;
    /**
     * @type {number}
     */
    static get DESTINATION_CLIPBOARD_GENERATOR(): number;
    /**
     * Instance of {@link Handsontable}.
     *
     * @private
     * @type {Handsontable}
     */
    hot: HotInstance | null;
    /**
     * Instance of {@link MetaManager}.
     *
     * @private
     * @type {MetaManager}
     */
    metaManager: MetaManager | null;
    /**
     * Instance of {@link TableMeta}.
     *
     * @private
     * @type {TableMeta}
     */
    tableMeta: Record<string, unknown> & {
        maxRows?: number;
        maxCols?: number;
        columns?: ((column: number) => Record<string, unknown> & {
            data?: string | number | DataAccessorFn;
        }) | (Record<string, unknown> & {
            data?: string | number | DataAccessorFn;
        })[];
        dataSchema?: unknown;
        startRows?: number;
        startCols?: number;
        colHeaders?: boolean;
        rowHeaders?: boolean;
        data?: unknown;
        dataDotNotation?: boolean;
    };
    /**
     * Reference to the original dataset.
     *
     * @type {*}
     */
    dataSource: (Record<string, unknown> | unknown[])[] | null;
    /**
     * Generated schema based on the first row from the source data.
     *
     * @type {object}
     */
    duckSchema: unknown;
    /**
     * Cached array of properties to columns.
     *
     * @type {Array}
     */
    colToPropCache: (string | number | DataAccessorFn)[];
    /**
     * Cached map of properties to columns.
     *
     * @type {Map}
     */
    propToColCache: Map<string | number | DataAccessorFn, number> | undefined;
    /**
     * @param {object} hotInstance Instance of Handsontable.
     * @param {Array} data Array of arrays or array of objects containing data.
     * @param {MetaManager} metaManager The meta manager instance.
     */
    constructor(hotInstance: HotInstance, data: (Record<string, unknown> | unknown[])[], metaManager: MetaManager);
    /**
     * Generates cache for property to and from column addressation.
     */
    createMap(): void;
    /**
     * Get the amount of physical columns in the first data row.
     *
     * @returns {number} Amount of physical columns in the first data row.
     */
    countFirstRowKeys(): number;
    /**
     * Generates columns' translation cache. A plain object is walked, and every primitive leaf
     * (`null`, `undefined`, a number, a string, a boolean) gets a column, whatever its default
     * value. An array, a function, any other object (a `Date`, a `Map`) and the `__children` key get
     * none. `deepObjectSize()` still counts an array, a function and such an object as a column, so
     * the count can exceed the number of properties registered here.
     *
     * @param {object} schema An object to generate schema from.
     * @param {number} lastCol The column index.
     * @param {number} parent The property cache for recursive calls.
     * @returns {number}
     */
    recursiveDuckColumns(schema: unknown, lastCol?: number, parent?: string): number;
    /**
     * Returns property name that corresponds with the given column index.
     *
     * A `columns[].data` accessor function is handed back as-is at runtime – code that has to handle
     * it reads the result through `unknown` and `isDataAccessorFn()`.
     *
     * @param {string|number} column Visual column index or another passed argument.
     * @returns {string|number|null} Column property, physical column index, `null` when the index
     *   names no column that exists and is visible, or the passed argument when it is not an integer.
     */
    colToProp(column: number): string | number | null;
    /**
     * Translates property into visual column index.
     *
     * @param {string|number|Function|null} prop Column property, a physical column index, a
     *   `columns[].data` accessor function, or `null`.
     * @returns {string|number|Function|null} Visual column index, `null` when the argument names no
     *   visible column, or the passed argument when it is a property this data set does not use.
     */
    propToCol(prop: string | number | DataAccessorFn | null): string | number | ((dataRow: unknown, value?: unknown) => unknown) | null;
    /**
     * Returns data's schema.
     *
     * @returns {object}
     */
    getSchema(): unknown[] | Record<string, unknown>;
    /**
     * Creates the duck schema based on the current dataset.
     *
     * @returns {Array|object}
     */
    createDuckSchema(): unknown;
    /**
     * Refresh the data schema.
     */
    refreshDuckSchema(): void;
    /**
     * Creates row at the bottom of the data array.
     *
     * @param {number} [index] Physical index of the row before which the new row will be inserted.
     * @param {number} [amount=1] An amount of rows to add.
     * @param {object} [options] Additional options for created rows.
     * @param {string} [options.source] Source of method call.
     * @param {'above'|'below'} [options.mode] Sets where the row is inserted: above or below the passed index.
     * @param {boolean} [options.fillsMinimumSize] Whether the rows are appended to satisfy `minRows`/`minSpareRows`.
     * Only such rows are given back when one of those options is lowered.
     * @fires Hooks#afterCreateRow
     * @returns {number} Returns number of created rows.
     */
    createRow(index: number | undefined, amount?: number, { source, mode, fillsMinimumSize }?: {
        source?: string;
        mode?: string;
        fillsMinimumSize?: boolean;
    }): {
        delta: number;
        startPhysicalIndex?: undefined;
    } | {
        delta: number;
        startPhysicalIndex: number;
    };
    /**
     * Creates column at the right of the data array.
     *
     * @param {number} [index] Visual index of the column before which the new column will be inserted.
     * @param {number} [amount=1] An amount of columns to add.
     * @param {object} [options] Additional options for created columns.
     * @param {string} [options.source] Source of method call.
     * @param {'start'|'end'} [options.mode] Sets where the column is inserted: at the start (left in [LTR](@/api/options.md#layoutdirection), right in [RTL](@/api/options.md#layoutdirection)) or at the end (right in LTR, left in LTR)
     * the passed index.
     * @param {boolean} [options.fillsMinimumSize] Whether the columns are appended to satisfy `minCols`/`minSpareCols`.
     * Only such columns are given back when one of those options is lowered.
     * @fires Hooks#afterCreateCol
     * @returns {number} Returns number of created columns.
     */
    createCol(index: number | undefined, amount?: number, { source, mode, fillsMinimumSize }?: {
        source?: string;
        mode?: 'start' | 'end';
        fillsMinimumSize?: boolean;
    }): {
        delta: number;
        startPhysicalIndex?: undefined;
    } | {
        delta: number;
        startPhysicalIndex: number;
    };
    /**
     * Removes row from the data array.
     *
     * @fires Hooks#beforeRemoveRow
     * @fires Hooks#afterRemoveRow
     * @param {number} [index] Visual index of the row to be removed. If not provided, the last row will be removed.
     * @param {number} [amount=1] Amount of the rows to be removed. If not provided, one row will be removed.
     * @param {string} [source] Source of method call.
     * @returns {boolean} Returns `false` when action was canceled, otherwise `true`.
     */
    removeRow(index: number, amount: number | undefined, source: string): boolean;
    /**
     * Removes column from the data array.
     *
     * @fires Hooks#beforeRemoveCol
     * @fires Hooks#afterRemoveCol
     * @param {number} [index] Visual index of the column to be removed. If not provided, the last column will be removed.
     * @param {number} [amount=1] Amount of the columns to be removed. If not provided, one column will be removed.
     * @param {string} [source] Source of method call.
     * @returns {boolean} Returns `false` when action was canceled, otherwise `true`.
     */
    removeCol(index: number, amount: number | undefined, source: string): boolean;
    /**
     * Checks whether a row is one of the filler rows at the end of the data set, that is, one `minRows` or
     * `minSpareRows` appended with no other row after it.
     *
     * @param {number|null} physicalRow The physical row index.
     * @returns {boolean}
     */
    isTrailingFillerRow(physicalRow: number | null): boolean;
    /**
     * Checks whether a column is one of the filler columns at the end of the data set, that is, one `minCols` or
     * `minSpareCols` appended with no other column after it.
     *
     * @param {number|null} physicalColumn The physical column index.
     * @returns {boolean}
     */
    isTrailingFillerColumn(physicalColumn: number | null): boolean;
    /**
     * Add/Removes data from the column.
     *
     * @param {number} col Physical index of column in which do you want to do splice.
     * @param {number} index Index at which to start changing the array. If negative, will begin that many elements from the end.
     * @param {number} amount An integer indicating the number of old array elements to remove. If amount is 0, no elements are removed.
     * @param {Array} [elements] The new columns to add.
     * @returns {Array} Returns removed portion of columns.
     */
    spliceCol(col: number, index: number, amount: number, ...elements: unknown[]): unknown[];
    /**
     * Add/Removes data from the row.
     *
     * @param {number} row Physical index of row in which do you want to do splice.
     * @param {number} index Index at which to start changing the array. If negative, will begin that many elements from the end.
     * @param {number} amount An integer indicating the number of old array elements to remove. If amount is 0, no elements are removed.
     * @param {Array} [elements] The new rows to add.
     * @returns {Array} Returns removed portion of rows.
     */
    spliceRow(row: number, index: number, amount: number, ...elements: unknown[]): unknown[];
    /**
     * Add/remove row(s) to/from the data source.
     *
     * @param {number} index Physical index of the element to add/remove.
     * @param {number} deleteCount Number of rows to remove.
     * @param {Array<object>} elements Row elements to be added.
     */
    spliceData(index: number, deleteCount: number, elements: unknown[]): void;
    /**
     * Filter unwanted data elements from the data source.
     *
     * @param {number} index Visual index of the element to remove.
     * @param {number} amount Number of rows to add/remove.
     * @param {number} physicalRows Physical row indexes.
     */
    filterData(index: number, amount: number, physicalRows: number[]): void;
    /**
     * Returns single value from the data array.
     *
     * @param {number} row Visual row index.
     * @param {number|string|Function|null} prop The column property, a `columns[].data` accessor
     *   function, or `null` when the caller's column index named no column (see `colToProp()`).
     * @param {object} [options] Read options.
     * @param {boolean} [options.skipValueGetter=false] When `true`, returns the stored value without the
     *   column's `valueGetter` (the `modifyRowData` and `modifyData` hooks still apply). Bulk validation
     *   reads cells this way, because an edit validates the stored value too.
     * @returns {*}
     */
    get(row: number, prop: string | number | DataAccessorFn | null, options?: {
        skipValueGetter?: boolean;
    }): unknown;
    /**
     * Reads one column's values for a list of physical rows, in any order, in a single pass.
     *
     * `get()` resolves the column property, the visual and physical column, the settings and the hook
     * answers once per cell, although every one of them is constant across the rows. This resolves
     * them once and then reads the source rows directly, which is what a full-column scan such as a
     * sort needs.
     *
     * The fast loop runs no user code, so it is entered only when nothing that can transform a value
     * is in play: no `columns[].data` accessor function, no `dataDotNotation` property path, no
     * listener on `modifyRowData`, `modifyData` or `modifySourceData`, and no `valueGetter` resolved
     * through the column meta layer (`autocomplete`, `dropdown` and `multiSelect` each ship one). Every
     * probe is re-read per call - a host app can register a listener or retype a column at any time,
     * so caching the answers across calls would read stale values.
     *
     * Stored cell meta is the one thing a column-layer probe cannot see: a `cells()` function and a
     * `cell: [{ row, col, type }]` entry both land a `valueGetter` on a single cell, and a rendered
     * grid stores meta for its viewport rows. Any row that carries stored meta therefore falls back to
     * `get()`, so what the caller receives is what `getDataAtCell()` returns today.
     *
     * `physicalRows` is the only row source both paths read. `get()` takes a visual row, so a fallback
     * translates the physical row back rather than assuming the block is a contiguous visual band -
     * the rows read are the rows asked for, whatever order they arrive in.
     *
     * A `null` entry reads as an empty cell on either path, exactly as `get()` resolves an unmapped
     * row. A physical row that exists but has no visual position - a trimmed one - is outside the
     * contract: the fast loop reads its source value while a fallback reads it as empty. The sort
     * gather loop cannot produce one, because every index it passes came out of `toPhysicalRow()`.
     *
     * @private
     * @param {number} column Visual column index.
     * @param {Array} physicalRows Physical row indexes to read, in the order the values are wanted.
     * @returns {Array} Column values in the same order as `physicalRows`.
     */
    getAtColumnForRows(column: number, physicalRows: (number | null)[]): unknown[];
    /**
     * Returns single value from the data array (intended for clipboard copy to an external application).
     *
     * The value is returned as it is stored, so it can be of any type. `Core#getCopyableData()`
     * converts it to a string; the clipboard and Autofill consume it raw.
     *
     * @param {number} row Visual row index.
     * @param {number|string|Function} prop The column property, or a `columns[].data` accessor function.
     * @returns {*}
     */
    getCopyable(row: number, prop: string | number | DataAccessorFn | null): unknown;
    /**
     * Saves single value to the data array.
     *
     * @param {number} row Visual row index.
     * @param {number|string|Function|null} prop The column property, a `columns[].data` accessor
     *   function, or `null` when the caller's column index named no column (see `colToProp()`).
     * @param {string} value The value to set.
     */
    set(row: number, prop: string | number | DataAccessorFn | null, value: unknown): void;
    /**
     * Saves single value to the data array, at a physical row. A change that waited for its validator is
     * written this way, to the record it was made on, which a trimming map may have taken out of the visual
     * space meanwhile.
     *
     * @param {number} physicalRow Physical row index.
     * @param {number|string|Function|null} prop The column property, a `columns[].data` accessor
     *   function, or `null` when the caller's column index named no column (see `colToProp()`).
     * @param {string} value The value to set.
     * @param {number|null} row The visual row index the `modifyData` hook receives (`null` for a row the visual
     *   space does not hold).
     */
    setAtPhysicalRow(physicalRow: number, prop: string | number | DataAccessorFn | null, value: unknown, row: number | null): void;
    /**
     * This ridiculous piece of code maps rows Id that are present in table data to those displayed for user.
     * The trick is, the physical row id (stored in settings.data) is not necessary the same
     * as the visual (displayed) row id (e.g. When sorting is applied).
     *
     * @param {number} index Visual row index.
     * @param {number} amount An amount of rows to translate.
     * @returns {number}
     */
    visualRowsToPhysical(index: number, amount: number): number[];
    /**
     *
     * @param {number} index Visual column index.
     * @param {number} amount An amount of rows to translate.
     * @returns {Array}
     */
    visualColumnsToPhysical(index: number, amount: number): number[];
    /**
     * Clears the data array.
     */
    clear(): void;
    /**
     * Get data length.
     *
     * @returns {number}
     */
    getLength(): number;
    /**
     * Returns the data array.
     *
     * @returns {Array}
     */
    getAll(): unknown[][];
    /**
     * Count the number of columns cached in the `colToProp` cache.
     *
     * @returns {number} Amount of cached columns.
     */
    countCachedColumns(): number;
    /**
     * Returns data range as array.
     *
     * @param {object} [start] Start selection position. Visual indexes.
     * @param {object} [end] End selection position. Visual indexes.
     * @param {number} destination Destination of datamap.get.
     * @returns {Array}
     */
    getRange(start: {
        row: number;
        col: number;
    }, end: {
        row: number;
        col: number;
    }, destination: number): unknown[][];
    /**
     * Return data as text (tab separated columns).
     *
     * @param {object} [start] Start selection position. Visual indexes.
     * @param {object} [end] End selection position. Visual indexes.
     * @returns {string}
     */
    getText(start: {
        row: number;
        col: number;
    }, end: {
        row: number;
        col: number;
    }): string;
    /**
     * Return data as copyable text (tab separated columns intended for clipboard copy to an external application).
     *
     * @param {object} [start] Start selection position. Visual indexes.
     * @param {object} [end] End selection position. Visual indexes.
     * @returns {string}
     */
    getCopyableText(start: {
        row: number;
        col: number;
    }, end: {
        row: number;
        col: number;
    }): string;
    /**
     * Destroy instance.
     */
    destroy(): void;
}
export default DataMap;
