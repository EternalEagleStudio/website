/**
 * The error thrown when one settings object names both `fixedColumnsLeft` and `fixedColumnsStart`.
 */
export declare const FIXED_COLUMNS_TOGETHER_ERROR: string;
/**
 * The error thrown when an RTL grid gets `fixedColumnsLeft`.
 */
export declare const FIXED_COLUMNS_LEFT_RTL_ERROR: string;
/**
 * Returns the settings with the legacy `fixedColumnsLeft` written as `fixedColumnsStart`, so the rest of
 * the settings flow sees one name. A settings object without `fixedColumnsLeft` is returned as is;
 * otherwise a copy is returned and the caller's object is left unchanged. The two names in one settings
 * object throw, and so does `fixedColumnsLeft` on an RTL grid. Two calls that each use one of the names do
 * not throw: the later value wins, as it does for any other option.
 *
 * @param {object} settings A settings object.
 * @param {boolean} isRtl `true` when the grid is laid out right to left.
 * @returns {object} The settings with `fixedColumnsStart` only.
 */
export declare function normalizeFixedColumnsAlias<T extends object>(settings: T, isRtl: boolean): T;
/**
 * Returns a copy of the settings with `fixedColumnsLeft` written as `fixedColumnsStart`, without the checks
 * of {@link normalizeFixedColumnsAlias}. A `fixedColumnsStart` the object already holds wins. Settings
 * without `fixedColumnsLeft` are returned as is.
 *
 * @param {object} settings A settings object.
 * @returns {object} The settings with `fixedColumnsStart` only.
 */
export declare function renameFixedColumnsLeft<T extends object>(settings: T): T;
/**
 * Returns the settings an `afterUpdateSettings` listener receives: the payload core applied, with
 * `fixedColumnsStart` named `fixedColumnsLeft` again when the caller passed the legacy name. Core applies the
 * normalized payload, while a listener reads the keys the caller wrote. A payload the caller did not pass
 * `fixedColumnsLeft` in is returned as is.
 *
 * @param {object} applied The settings core applied.
 * @param {object} passed The settings the caller passed.
 * @returns {object}
 */
export declare function withCallerFixedColumnsName<T extends object>(applied: T, passed: object): T;
