/**
 * Picks the rows pinned by `fixedRowsTop` and `fixedRowsBottom` out of a row order.
 *
 * The order it reads must be the rows the grid actually SHOWS, in visual order - the two overlays
 * freeze the first and last visible rows, so a row another plugin trimmed away is not pinned even
 * though it still sits at the head of the raw index sequence. Physical indexes come back, because
 * everything the Filters plugin trims and reads is addressed physically.
 *
 * Both counts are trusted as already clamped to non-negative integers; the caller owns that.
 */
export declare function getPinnedPhysicalRows(visibleRows: number[], fixedRowsTop: number, fixedRowsBottom: number): Set<number>;
/**
 * Warn that a per-column `filters` object holds settings the plugin ignores there.
 *
 * At column level, `false` turns the filter UI off, and an object is read for `availableConditions`
 * only. The other sub-options are resolved once, for the whole grid, so they are silently dropped
 * from `columns` – and a user who found the per-column settings is likely to try them there too.
 */
export declare function warnAboutPerColumnFilterSettings(scope: object, pluginKey: string): void;
/**
 * Warn that a per-column `availableConditions` value is not valid, so the column uses the
 * grid-level value instead.
 */
export declare function warnAboutInvalidColumnAvailableConditions(scope: object, pluginKey: string): void;
/**
 * Warn that an `availableConditions` allow-list names a condition the column's list does not offer,
 * so the condition is left out of the list.
 */
export declare function warnAboutUnavailableCondition(scope: object, conditionName: string, columnType: string, listType: string): void;
/**
 * Warn that an `availableConditions` setting names a condition that no data type offers.
 */
export declare function warnAboutUnknownCondition(scope: object, conditionName: string): void;
/**
 * Warn that an `availableConditions` per-type map has a key that no condition list exists for.
 */
export declare function warnAboutUnknownConditionsDataType(scope: object, dataType: string, dataTypes: string[]): void;
/**
 * Comparison function for sorting purposes.
 *
 * @param {*} a The first value to compare.
 * @param {*} b The second value to compare.
 * @returns {number} Returns number from -1 to 1.
 */
export declare function sortComparison(a: unknown, b: unknown): number;
/**
 * Convert raw value into visual value.
 *
 * @param {*} value The value to convert.
 * @param {string} defaultEmptyValue Default value for empty cells.
 * @returns {*}
 */
export declare function toVisualValue(value: unknown, defaultEmptyValue: string): unknown;
/**
 * Whether a Filter-by-value list item is the empty-cell bucket.
 *
 * After `unifyColumnValues`, blanks are always `''` (`null`/`undefined` already
 * collapsed by `toEmptyString`). `toVisualValue` then swaps that `''` for the
 * translated `(Blank cells)` label before `modifyFiltersMultiSelectValue` runs.
 * Password hashing and date/time formatters must not run on that label.
 *
 * @param {*} value The list item's source `value` (not `visualValue`).
 * @returns {boolean}
 */
export declare function isBlankFilterListValue(value: unknown): value is '';
/**
 * Create an array assertion to compare if an element exists in that array (in a more efficient way than .indexOf).
 *
 * @param {Array} initialData Values to compare.
 * @returns {Function}
 */
export declare function createArrayAssertion(initialData: unknown[]): (value: unknown) => boolean;
export declare function toEmptyString(value: null | undefined): '';
export declare function toEmptyString<T>(value: T): T;
/**
 * Unify column values (remove duplicated values and sort them).
 *
 * @param {Array} values An array of values.
 * @param {Function} [comparator] Optional sort comparator. When omitted, numbers sort numerically
 *   and all other values sort lexicographically.
 * @returns {Array}
 */
export declare function unifyColumnValues(values: unknown[], comparator?: (a: unknown, b: unknown) => number): unknown[];
/**
 * Intersect 'base' values with 'selected' values and return an array of object.
 *
 * @param {Array} base An array of base values.
 * @param {Array} selected An array of selected values.
 * @param {string} defaultEmptyValue Default value for empty cells.
 * @param {Function} [callback] A callback function which is invoked for every item in an array.
 * @returns {Array}
 */
export declare function intersectValues(base: unknown[], selected: unknown[], defaultEmptyValue: string, callback?: Function): Record<string, unknown>[];
