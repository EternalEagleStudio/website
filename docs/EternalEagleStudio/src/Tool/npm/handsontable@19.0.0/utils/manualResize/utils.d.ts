/**
 * Calculate the scale ratio applied to the element in the horizontal/vertical axis.
 *
 * @param {HTMLElement} element The element to measure.
 * @param {'horizontal'|'vertical'} [axis='horizontal'] The axis to inspect.
 * @returns {number}
 */
export declare function getElementScaleFactor(element: HTMLElement, axis?: 'horizontal' | 'vertical'): number;
/**
 * Converts visual pointer delta into unscaled delta.
 *
 * @param {number} visualDelta Pointer delta in visual coordinates.
 * @param {number} scaleFactor Element scale factor.
 * @returns {number}
 */
export declare function normalizeVisualDelta(visualDelta: number, scaleFactor: number): number;
/**
 * Checks if the resize handle positioning should be skipped.
 *
 * @param {{ parentNode: ParentNode | null }} header The header element to position the handle against.
 * @param {number} resizeClickCount The resize handle click count.
 * @returns {boolean}
 */
export declare function shouldSkipResizeHandlePositioning(header: {
    parentNode: ParentNode | null;
}, resizeClickCount: number): boolean;
/**
 * Checks if resize handle position should be refreshed after auto-size.
 *
 * @param {{ parentNode: ParentNode | null } | null} header The header element.
 * @param {number} resizeClickCount The resize handle click count.
 * @returns {boolean}
 */
export declare function shouldRefreshHandleAfterAutoResize(header: {
    parentNode: ParentNode | null;
} | null, resizeClickCount: number): boolean;
/**
 * The size options the row resize plugin answers to. Both state the row heights, so passing either one
 * re-declares them. They differ at render time (`rowHeights` is exact, `minRowHeights` is a floor), which
 * does not matter here.
 */
export declare const ROW_SIZE_OPTIONS: string[];
/**
 * The size options the column resize plugin answers to. There is no `minColWidths` alias.
 */
export declare const COLUMN_SIZE_OPTIONS: string[];
/**
 * Checks whether a config object passed to `updateSettings()` re-declares the sizes that one of the
 * manual resize plugins keeps. Such a config discards the sizes the user set by dragging, so that
 * the size option takes effect again.
 *
 * `pluginSetting` is the plugin option read from the merged settings rather than from the config
 * object, so a grid configured with a non-empty array keeps the sizes the plugin replays on the
 * map's `init` hook - clearing them here would leave the stored sizes and the option disagreeing
 * until the next replay put them back. An empty array presets nothing, so it does not suppress the
 * clear.
 *
 * @param {object|undefined} newSettings The config object passed to `updateSettings()`.
 * @param {string[]} sizeOptionKeys The size option names, `ROW_SIZE_OPTIONS` or `COLUMN_SIZE_OPTIONS`.
 * @param {*} pluginSetting The plugin option, `manualRowResize` or `manualColumnResize`, read from
 *                          the merged settings.
 * @returns {boolean}
 */
export declare function redeclaresManualSizes(newSettings: Record<string, unknown> | undefined, sizeOptionKeys: string[], pluginSetting: unknown): boolean;
/**
 * Tells whether a size can be stored: a finite number. `NaN`, `Infinity` and a numeric string are refused,
 * because the size maps store what they are given and the renderer reads it back as a length.
 *
 * @param {*} size The width or height.
 * @returns {boolean}
 */
export declare function isStorableSize(size: unknown): size is number;
/**
 * Picks the `[physicalIndex, size]` pairs of a bulk write that can be stored: the index an integer from
 * `0` to `count - 1`, and the size a finite number (`isStorableSize()`). Anything else, including a value
 * that is not an array, is skipped.
 *
 * @param {*} sizes The pairs as the caller passed them.
 * @param {number} count The number of indexes on the axis.
 * @returns {Array<Array<number>>}
 */
export declare function pickStorableSizes(sizes: unknown, count: number): Array<[number, number]>;
