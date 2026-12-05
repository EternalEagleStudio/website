/**
 * The settings of a sheet that decide where its cells sit in a formula engine's sheet.
 */
export interface SheetLayoutSettings {
    columns?: unknown;
    maxCols?: unknown;
    dataSchema?: unknown;
    nestedRows?: unknown;
}
/**
 * The key of a cell inside its row: an index for an array row, a property path for an object row
 * (`'address.city'`).
 */
export type CellKey = number | string;
/**
 * Where a sheet's cells sit in the engine's sheet. `rows`: engine column `j` is index `j` of an array row.
 * `keys`: engine column `j` reads `keys[j]` (`undefined` is a slot no data binds). A function reads its
 * cell through the accessor and is never written.
 */
export type EngineColumnLayout = {
    kind: 'rows';
} | {
    kind: 'keys';
    keys: Array<CellKey | Function | undefined>;
};
/**
 * A row of a sheet's data, with the indexes that lead to it from the data array through `__children`.
 */
export interface SheetRow {
    row: unknown;
    path: number[];
}
/**
 * One formula cell of a sheet's data that gets new text.
 */
export interface FormulaTextChange {
    path: number[];
    key: CellKey;
    text: string;
    keyParts?: CellKey[];
}
/**
 * Lists a sheet's rows in the order the grid holds them: the data array's rows, and with `nested` each
 * row's `__children` right after it, the way NestedRows lays out the tree.
 *
 * @param {Array} data The sheet's data.
 * @param {boolean} nested Whether the sheet is a NestedRows tree.
 * @returns {object[]}
 */
export declare function listSheetRows(data: unknown[], nested: boolean): SheetRow[];
/**
 * Tells where a sheet's cells sit in its engine sheet, the way the Formulas plugin feeds the sheet when it
 * is shown: array rows as they are, unless `columns` or `maxCols` leaves data columns out, when only the
 * columns that are shown are fed, in their order; object rows one column per `columns[].data` path, or per
 * leaf of the first row without `columns`. `null` when the settings leave it to code the bar cannot run
 * ahead of time: a `columns` function or a `dataSchema`.
 *
 * @param {Array} data The sheet's data.
 * @param {object} settings The settings the sheet is shown with.
 * @returns {object|null}
 */
export declare function getEngineColumnLayout(data: unknown[], settings: SheetLayoutSettings): EngineColumnLayout | null;
/**
 * Reads the value at `key` of a row, the way the grid reads a column's property: an own property named
 * exactly the key first, then the dotted path.
 *
 * @param {*} row The row.
 * @param {*} key The key, or an accessor function.
 * @returns {*}
 */
export declare function readCell(row: unknown, key: CellKey | Function | undefined): unknown;
/**
 * Lists the keys of a row's engine cells under a layout, in engine column order. An array row under a
 * projecting layout leaves out the columns it is too short for, as the Formulas plugin's feed does.
 *
 * @param {*} row The row.
 * @param {object} layout The sheet's layout.
 * @returns {Array}
 */
export declare function getEngineCellKeys(row: unknown, layout: EngineColumnLayout): Array<CellKey | Function | undefined>;
/**
 * Returns a sheet's data as the rows of cells a formula engine takes, laid out the way the Formulas
 * plugin feeds the sheet when it is shown (`getEngineColumnLayout()`), so a reference into a sheet that
 * was never shown reads the same cell as one into a sheet that was. A cell that holds an object or a
 * function gets `null`, as the engine accepts only plain values. HyperFormula refuses anything but an
 * array of arrays, so passing object rows threw at construction and from `addSheet()`.
 *
 * @param {Array} data The sheet's data.
 * @param {object} settings The settings the sheet is shown with.
 * @returns {Array[]}
 */
export declare function toEngineContent(data: unknown[], settings: SheetLayoutSettings): unknown[];
/**
 * Collects the formula cells of a sheet's data whose text a rewrite changes: every string that starts
 * with `=`, in array rows and in object rows at any depth, `__children` rows included. Nothing is written,
 * so a caller can apply every change at once, and only after it knows all of them.
 *
 * @param {Array} data The sheet's data.
 * @param {Function} rewrite Maps a formula's text to its new text, or to the same string.
 * @returns {object[]}
 */
export declare function collectFormulaTextChanges(data: unknown[], rewrite: (formula: string) => string): FormulaTextChange[];
/**
 * Tells whether writing a change in place would throw: its row, or an object on the way to its value, is
 * frozen.
 *
 * @param {Array} data The sheet's data.
 * @param {object} change The change.
 * @returns {boolean}
 */
export declare function isChangeTargetFrozen(data: unknown[], change: FormulaTextChange): boolean;
/**
 * Writes formula text changes into a sheet's data. A row, an object inside it, a `__children` array, or the
 * data array the host froze (an Immer store, `Object.freeze`) is replaced by a copy on the way, so no write
 * throws halfway through. Returns the array that holds the changes: the same one, or a copy.
 *
 * @param {Array} data The sheet's data.
 * @param {object[]} changes The changes.
 * @returns {Array}
 */
export declare function writeFormulaTextChanges(data: unknown[], changes: FormulaTextChange[]): unknown[];
