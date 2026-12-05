/**
 * A single sheet held by the SheetsBar plugin.
 */
export interface Sheet {
    id: number;
    name: string;
    data: unknown[];
    settings?: Record<string, unknown>;
    viewState?: Record<string, unknown>;
}
/**
 * Columns a sheet starts with when no data is supplied — A through Z, the width a spreadsheet
 * hands you on a fresh sheet.
 *
 * @type {number}
 */
export declare const NEW_SHEET_COLUMN_COUNT = 26;
/**
 * Rows a sheet starts with when no data is supplied.
 *
 * @type {number}
 */
export declare const NEW_SHEET_ROW_COUNT = 1000;
/**
 * Rows a sheet starts with when no data is supplied and the sheet shows with NestedRows on. Each row is an
 * empty object (`createEmptyObjectRows()`), not an array: NestedRows takes an array of objects only, and on
 * an array of arrays it turns itself off for the rest of the session. A blank grid of 1000 object rows opens
 * from the add button within the time a plain blank sheet takes (measured in Chrome).
 *
 * @type {number}
 */
export declare const NEW_NESTED_SHEET_ROW_COUNT = 1000;
/**
 * The longest a sheet name may be, counted in characters rather than in UTF-16 units so an
 * emoji or an accented letter costs the same as a plain one.
 *
 * @type {number}
 */
export declare const MAX_SHEET_NAME_LENGTH = 50;
/**
 * Cuts a name to the length limit without trimming it, for a value still being typed.
 *
 * @param {string} name The name as typed.
 * @param {number} [limit] The longest the result may be.
 * @returns {string} The name, no longer than the limit.
 */
export declare function truncateSheetName(name: string, limit?: number): string;
/**
 * Trims a name and cuts it to the length limit. A run of line breaks or other control characters becomes
 * one space: the rename input is a single line and drops them, so a stored `A\nB` read back from the input
 * as `AB`, and confirming the rename unchanged renamed the sheet. A name with no visible character comes
 * back empty, the way a blank one does, so it cannot label a tab that looks blank.
 *
 * @param {string} name The requested name.
 * @param {number} [limit] The longest the result may be.
 * @returns {string} The name as it may be stored, or `''`.
 */
export declare function clampSheetName(name: string, limit?: number): string;
/**
 * Builds the blank grid a new sheet starts from. The cells hold `null` rather than `''`, so an
 * untouched cell reads as empty to validators and to the export plugins.
 *
 * @param {number} [rows] Row count.
 * @param {number} [columns] Column count.
 * @returns {Array[]} A fresh data array, safe for the caller to mutate.
 */
export declare function createEmptySheetData(rows?: number, columns?: number): unknown[][];
/**
 * Builds the blank rows a new sheet with NestedRows on starts from: top-level rows with no children, each its
 * own object, so an edit in one row never shows up in another. With a `template` row, each blank row has its
 * keys (see `blankRowLike()`): the grid reads the columns of object rows from the first row's keys when neither
 * `columns` nor `dataSchema` names them, so empty objects showed a sheet with no columns.
 *
 * @param {number} [rows] Row count.
 * @param {object} [template] The row whose keys each blank row gets.
 * @returns {object[]} A fresh data array, safe for the caller to mutate.
 */
export declare function createEmptyObjectRows(rows?: number, template?: Record<string, unknown>): Record<string, unknown>[];
/**
 * Read-only descriptor returned by the public listing API.
 */
export interface SheetDescriptor {
    id: number;
    name: string;
    isActive: boolean;
}
/**
 * Owns the sheet collection state and its mutations. Pure — no Handsontable access,
 * fully unit-testable in isolation.
 */
export declare class SheetModel {
    #private;
    /**
     * Creates an empty model.
     *
     * @param {Function} [defaultName] Supplies the word generated sheet names start from.
     * @param {Function} [allocateId] Hands out the id of each new sheet. The plugin passes one that
     * outlives the model, so a rebuilt workbook never reuses an id a host may still hold. Omitted, the
     * ids count up from 1.
     */
    constructor(defaultName?: () => string, allocateId?: () => number);
    /**
     * Returns descriptors for all sheets in tab order.
     */
    getSheets(): SheetDescriptor[];
    /**
     * Returns the active sheet descriptor, or `null` when the model is empty.
     */
    getActiveSheet(): SheetDescriptor | null;
    /**
     * Returns the full internal sheet record by id, or `null`.
     */
    getSheetById(id: number): Sheet | null;
    /**
     * Resolves a sheet id from an id or a unique name. Returns `null` when not found, and for a value that
     * is neither a number nor a string. A name is read the way it is stored (`clampSheetName()`), so the name a
     * sheet was given finds it, line breaks and surrounding spaces included.
     */
    resolveId(idOrName: unknown): number | null;
    /**
     * Tells whether a sheet other than `exceptId` already uses a name.
     *
     * @param {string} name The name, as it would be stored.
     * @param {number} exceptId The sheet the name is meant for.
     * @returns {boolean}
     */
    isNameTaken(name: string, exceptId: number): boolean;
    /**
     * Marks a sheet as active. Returns `false` for unknown ids.
     */
    setActiveSheet(id: number): boolean;
    /**
     * Appends a sheet. A `null`/omitted, blank, or whitespace-only name gets the next unique
     * `Sheet{num}` default.
     */
    addSheet(name?: string | null, data?: unknown[], settings?: Record<string, unknown>): Sheet;
    /**
     * Renames a sheet. Returns `false` when the id is unknown or the name is taken.
     */
    renameSheet(id: number, name: string): boolean;
    /**
     * Removes a sheet. The last remaining sheet cannot be removed. When the active
     * sheet is removed, the nearest remaining neighbor becomes active.
     */
    removeSheet(id: number): boolean;
    /**
     * Moves a sheet to the given tab index. Returns `false` for unknown ids, and for an index that is
     * not an integer or is out of range.
     */
    moveSheet(id: number, index: number): boolean;
    /**
     * Duplicates a sheet with a deep-copied data array and a derived unique name.
     */
    duplicateSheet(id: number): Sheet | null;
    /**
     * Returns the name `duplicateSheet()` would give a copy of a sheet now, or `null` for an unknown id.
     *
     * @param {number} id The sheet to copy.
     * @returns {string|null}
     */
    getDuplicateName(id: number): string | null;
    /**
     * Returns the name a sheet added now without a name would get (`Sheet{n}`), without adding one.
     *
     * @returns {string}
     */
    peekDefaultName(): string;
}
/**
 * Tells whether a value is an object literal: an object whose prototype is `Object.prototype` or `null`.
 * `isPlainObject` also answers `true` for a class instance such as a HyperFormula engine.
 *
 * @param {*} value The value to check.
 * @returns {boolean}
 */
export declare function isObjectLiteral(value: unknown): boolean;
/**
 * Copies a sheet's data for a duplicate, so the copy's rows and cells can change without changing the
 * original's. Every row gets a copy of its own: an array row and an object literal row as `copyCellData()`
 * copies them, and a row that is an instance of a class as a new object with the same prototype, so an edit
 * in the copy never reaches the original's row. A hole in the data array or in a row stays a hole, so every
 * value keeps its column.
 *
 * @param {Array} data The sheet's data.
 * @returns {Array} The copy.
 */
export declare function copySheetData(data: unknown[]): unknown[];
/**
 * Copies a cell value for a duplicate: arrays and object literals level by level, and a `Date`, a
 * `RegExp`, a `Map` and a `Set` as a new value of the same kind, so the copy's cells can change without
 * changing the original's. A class instance in a cell is kept by reference, with its prototype, the way
 * `copySettingsValue()` keeps one. `deepClone()` walked every object as an object literal, so a `RegExp`,
 * a `Map` or a `Set` in a cell came out as `{}`, and a class instance lost its prototype. A hole in an
 * array stays a hole.
 *
 * Primitives return first and arrays are copied with an indexed loop, because a duplicate copies every
 * cell of the sheet. `copies` maps every array, object literal, `Map` and `Set` already copied to its copy,
 * so a value that refers to itself is copied with the same shape instead of recursing until the stack
 * overflows.
 *
 * @param {*} value The value to copy.
 * @param {WeakMap} [copies] The copies made so far in this call.
 * @returns {*} The copy, or `value` itself when it is kept by reference.
 */
export declare function copyCellData(value: unknown, copies?: WeakMap<object, unknown>): unknown;
/**
 * Copies a settings value for a snapshot: arrays and object literals are copied level by level, a date is
 * copied by its time value, and everything else is kept by reference. A class instance such as a
 * HyperFormula engine is not copied: its object graph has cycles, and copying it never ended. A kept
 * reference still compares equal to itself. A date is copied because the host can edit it in place
 * (`setFullYear()`) and send it again, and a kept reference would compare the edited date with itself.
 *
 * `copies` maps every array and object literal already copied to its copy, so a value that refers to itself
 * is copied with the same shape instead of recursing until the stack overflows, and a sub-object two keys
 * share is copied once. The keys `__proto__`, `constructor` and `prototype` are left out, as `deepClone()`
 * leaves them out: an own `__proto__` key (a literal parsed from JSON) would set the copy's prototype.
 *
 * @param {*} value The value to copy.
 * @param {WeakMap} [copies] The copies made so far in this call.
 * @returns {*} The copy, or `value` itself when it is kept by reference.
 */
export declare function copySettingsValue(value: unknown, copies?: WeakMap<object, unknown>): unknown;
