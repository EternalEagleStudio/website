import { ColumnDataMap } from './columnDataMap';
/**
 * @private
 * @class DataFilter
 */
declare class DataFilter {
    /**
     * Reference to the instance of {ConditionCollection}.
     *
     * @type {ConditionCollection}
     */
    conditionCollection: {
        getFilteredColumns: () => unknown[];
        isMatch: (value: unknown, column: number) => boolean;
    };
    /**
     * Function which provide source data factory for specified column. The optional second
     * argument narrows the read to the given physical rows only.
     *
     * @type {Function}
     */
    columnDataFactory: (column: number, physicalRows?: number[]) => ColumnDataMap;
    /**
     * Initializes the data filter with a condition collection that provides filtering logic and a factory function that supplies column source data.
     */
    constructor(conditionCollection: {
        getFilteredColumns: () => unknown[];
        isMatch: (value: unknown, column: number) => boolean;
    }, columnDataFactory?: (column: number, physicalRows?: number[]) => ColumnDataMap);
    /**
     * Filter data based on the conditions collection.
     *
     * @returns {number[]} The physical row indexes that matched every filtered column, in read order.
     */
    filter(): number[];
    /**
     * Filter the rows of one column read, by physical column index.
     *
     * Each condition call gets its own `{ row, meta, value }` object, with the cell meta of that row
     * alone. A condition is user code that may keep either past its own call, so neither the object
     * nor its meta is ever shared between rows.
     *
     * @param {number} column The physical column index.
     * @param {ColumnDataMap} [dataSource] The column read to filter.
     * @returns {number[]} The physical row indexes that matched.
     */
    filterByColumn(column: number, dataSource?: ColumnDataMap): number[];
}
export default DataFilter;
