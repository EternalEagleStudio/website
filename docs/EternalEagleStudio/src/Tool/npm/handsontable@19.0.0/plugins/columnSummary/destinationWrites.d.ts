/**
 * A row of the data array: an array, or an object of an array of objects.
 */
export type DataRow = Record<string | number, unknown>;
/**
 * A `columns[].data` function: called with the row it reads, and with the row and a value it writes.
 */
export type DataAccessor = (row: DataRow, value?: unknown) => unknown;
/**
 * The property a cell is bound to: a key, a dot path, or a `columns[].data` function.
 */
export type CellProp = string | number | DataAccessor;
/**
 * Tells whether a value is a row of the data array (an array, or an object of an array of objects).
 *
 * @param {*} row The value.
 * @returns {boolean}
 */
export declare function isDataRow(row: unknown): row is DataRow;
/**
 * Reads a cell straight from its data row, the way `DataMap` reads it.
 *
 * @param {object} row The data row.
 * @param {string|number|Function} prop The cell's property.
 * @param {boolean} dataDotNotation The `dataDotNotation` setting.
 * @returns {*}
 */
export declare function readCell(row: DataRow, prop: CellProp, dataDotNotation: boolean): unknown;
/**
 * The summary results ColumnSummary wrote into the data array, per row object and cell property, with what
 * each destination cell held before the first one. The data array is the host's, so the array the grid
 * replaces gets those values back (`restore()`), and a copy of it can be put in the same state
 * (`restoreInCopy()`).
 */
export declare class DestinationWrites {
    #private;
    /**
     * Records what a destination cell holds right before the plugin writes into it, unless it was recorded
     * before: the first state is the one a restore puts back.
     *
     * @param {object} row The data row.
     * @param {string|number|Function} prop The cell's property.
     * @param {boolean} dataDotNotation The `dataDotNotation` setting.
     */
    recordBefore(row: DataRow, prop: CellProp, dataDotNotation: boolean): void;
    /**
     * Records the value a destination cell holds after the plugin wrote into it, read back from the cell, so
     * two results written into one cell in one batch leave the one that landed.
     *
     * @param {object} row The data row.
     * @param {string|number|Function} prop The cell's property.
     * @param {boolean} dataDotNotation The `dataDotNotation` setting.
     */
    recordAfter(row: DataRow, prop: CellProp, dataDotNotation: boolean): void;
    /**
     * Puts the recorded values back into the rows of `data` and forgets every record. A cell that no longer
     * holds the result the plugin wrote last (the user or the host replaced it), a row no longer in `data`,
     * and a cell that cannot be written without throwing (a frozen row) are left as they are.
     *
     * @param {Array} data The data array the grid is about to replace.
     * @param {boolean} dataDotNotation The `dataDotNotation` setting.
     */
    restore(data: unknown[], dataDotNotation: boolean): void;
    /**
     * Puts the recorded values into a copy of `source`, row for row, and keeps the records: `source` is
     * still the data the grid shows.
     *
     * @param {Array} source The data array the records describe.
     * @param {Array} copy A copy of it, with the same row order.
     * @param {boolean} dataDotNotation The `dataDotNotation` setting.
     */
    restoreInCopy(source: unknown[], copy: unknown[], dataDotNotation: boolean): void;
    /**
     * Forgets every record.
     */
    clear(): void;
}
