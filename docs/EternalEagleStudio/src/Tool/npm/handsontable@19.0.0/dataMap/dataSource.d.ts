import type { HotInstance } from '../core/types';
/**
 * A `columns[].data` accessor: called with the row object only to read, and with the row object
 * and a value to write.
 *
 * Declared through the bivariance hack so that the public `ColumnDataGetterSetterFunction`, whose
 * row parameter is narrower, stays assignable to it under `strictFunctionTypes`.
 */
export type DataAccessorFn = {
    bivarianceHack(dataRow: unknown, value?: unknown): unknown;
}['bivarianceHack'];
/**
 * Checks whether the passed value is a `columns[].data` accessor function.
 *
 * @param {*} value The value to test.
 * @returns {boolean} `true` when the value is an accessor function.
 */
export declare function isDataAccessorFn(value: unknown): value is DataAccessorFn;
/**
 * @class DataSource
 * @private
 */
declare class DataSource {
    #private;
    /**
     * Instance of Handsontable.
     *
     * @type {Handsontable}
     */
    hot: HotInstance | null;
    /**
     * Data source.
     *
     * @type {Array}
     */
    data: (Record<string, unknown> | unknown[])[] | null;
    /**
     * Type of data source.
     *
     * @type {string}
     * @default 'array'
     */
    dataType: string;
    /**
     * Translates a visual column index to the corresponding data property key. May be overridden by DataMap when object data is used.
     */
    colToProp: (column: unknown) => unknown;
    /**
     * Translates a data property key to the corresponding visual column index. May be overridden by DataMap when object data is used.
     */
    propToCol: (prop: unknown) => unknown;
    /**
     * Returns the number of columns derived from the data source cache; injected externally when object-based data is used.
     */
    countCachedColumns?: () => number;
    /**
     * Initializes the data source with a reference to the Handsontable instance and the raw data array.
     */
    constructor(hotInstance: HotInstance, dataSource?: unknown[][] | object[][]);
    /**
     * Run the `modifyRowData` hook and return either the modified or the source data for the provided row.
     *
     * @private
     * @param {number} rowIndex Row index.
     * @returns {Array|object} Source or modified row of data.
     */
    modifyRowData(rowIndex: number): {} | null;
    /**
     * Get all data.
     *
     * Each call returns a fresh shallow clone of the source data so consumers can
     * safely mutate the returned array without affecting subsequent calls or the
     * underlying data. The fast path skips the per-cell hook lookups in
     * `getByRange()` and is taken when no `modifySourceData` / `modifyRowData`
     * hooks are registered and the caller does not request array-of-arrays
     * coercion (which needs the `colToProp` mapping `getByRange()` supplies).
     *
     * @param {boolean} [toArray=false] If `true` return source data as an array of arrays even when source data was provided
     *                                  in another format.
     * @returns {Array}
     */
    getData(toArray?: boolean): unknown[] | null;
    /**
     * Set new data source.
     *
     * @param {Array} data The new data.
     */
    setData(data: unknown[]): void;
    /**
     * Returns array of column values from the data source. `column` is the index of the row in the data source.
     *
     * @param {number} column Visual column index.
     * @returns {Array}
     */
    getAtColumn(column: number): unknown[];
    /**
     * Returns a single row of the data or a subset of its columns. If a column range or `toArray` arguments are provided, it
     * operates only on the columns declared by the `columns` setting or the data schema.
     *
     * @param {number} row Physical row index.
     * @param {number} [startColumn] Starting index for the column range (optional).
     * @param {number} [endColumn] Ending index for the column range (optional).
     * @param {boolean} [toArray=false] `true` if the returned value should be forced to be presented as an array.
     * @returns {Array|object}
     */
    getAtRow(row: number, startColumn?: number, endColumn?: number, toArray?: boolean): Record<string | number, unknown> | null;
    /**
     * Set the provided value in the source data set at the provided coordinates.
     *
     * @param {number|string} row Physical row index.
     * @param {number|string|Function} column Property name / physical column index / a `columns[].data`
     *   accessor function (called as `column(dataRow, value)`).
     * @param {*} value The value to be set at the provided coordinates.
     * @param {boolean} [byProp=false] `true` to write a numeric `column` as the property it names even past
     *   the keys of the first row – the way `DataMap` wrote it and the undo journal recorded it.
     */
    setAtCell(row: number | string, column: string | number | DataAccessorFn, value: unknown, byProp?: boolean): void;
    /**
     * Get data from the source data set using the physical indexes.
     *
     * @private
     * @param {number} row Physical row index.
     * @param {string|number|Function} column Physical column index / property / function.
     * @param {Array|object} dataRow A representation of a data row.
     * @returns {*} Value at the provided coordinates.
     */
    getAtPhysicalCell(row: number, column: number | string | DataAccessorFn, dataRow: unknown): unknown;
    /**
     * Returns a single value from the data.
     *
     * @param {number} row Physical row index.
     * @param {number|string|Function} columnOrProp Visual column index, property, or a `columns[].data`
     *   accessor function.
     * @returns {*}
     */
    getAtCell(row: number, columnOrProp: number | string | DataAccessorFn): unknown;
    /**
     * Returns a single value addressed by its property, without translating it first.
     *
     * `getAtCell()` takes a *visual column index* and resolves it through `colToProp()`. A caller that
     * already holds a prop must not go through it – a numeric prop (an array-data source index, or a
     * `columns[].data` index) would be translated a second time and read a different column.
     *
     * @param {number} row Physical row index.
     * @param {number|string|Function} prop Property, physical column index, or a `columns[].data`
     *   accessor function.
     * @param {Array|object} [dataRow] A representation of the data row. Pass it to read several
     *   columns of one row without re-running the `modifyRowData` hook per column.
     * @returns {*}
     */
    getAtCellByProp(row: number, prop: number | string | DataAccessorFn, dataRow?: unknown): unknown;
    /**
     * Returns the value a cell stores, addressed by its property, without running the
     * `modifySourceData` hook. The hook may project another value onto a read – the Formulas plugin
     * reports the engine's formula there, and the engine already holds the NEW value while a change is
     * being applied – so a caller that must know what the source really held (the change journal)
     * reads through this method. The `modifyRowData` hook still runs: it decides which row object the
     * physical index names.
     *
     * A property name resolves the way `DataMap#get` resolves it, so the journal records the key the
     * grid wrote: a key the row owns is read as a literal key, even with a dot in its name.
     *
     * @param {number} row Physical row index.
     * @param {number|string|Function} prop Property, physical column index, or a `columns[].data`
     *   accessor function.
     * @returns {*}
     */
    getRawAtCellByProp(row: number, prop: number | string | DataAccessorFn): unknown;
    /**
     * Returns source data by passed range.
     *
     * @param {object} [start] Object with physical `row` and `col` keys (or visual column index, if data type is an array of objects).
     * @param {object} [end] Object with physical `row` and `col` keys (or visual column index, if data type is an array of objects).
     * @param {boolean} [toArray=false] If `true` return source data as an array of arrays even when source data was provided
     *                                  in another format.
     * @returns {Array}
     */
    getByRange(start?: {
        row?: number;
        col?: number;
    } | null, end?: {
        row?: number;
        col?: number;
    } | null, toArray?: boolean): unknown[];
    /**
     * Returns single value from the data array (intended for clipboard copy to an external application).
     *
     * The value is returned as it is stored, so it can be a nested object or an array.
     *
     * @param {number} row Visual row index.
     * @param {number|string|Function} prop The column property, or a `columns[].data` accessor function.
     * @since 16.1.0
     * @returns {*}
     */
    getCopyable(row: number, prop: string | number | DataAccessorFn | null): unknown;
    /**
     * Count number of rows.
     *
     * @returns {number}
     */
    countRows(): number;
    /**
     * Count number of columns.
     *
     * @returns {number}
     */
    countFirstRowKeys(): number;
    /**
     * Destroy instance.
     */
    destroy(): void;
}
export default DataSource;
