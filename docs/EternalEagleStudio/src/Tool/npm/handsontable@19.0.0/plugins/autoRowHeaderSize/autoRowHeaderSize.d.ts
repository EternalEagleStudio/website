import { BasePlugin } from '../base';
export declare const PLUGIN_KEY = "autoRowHeaderSize";
export declare const PLUGIN_PRIORITY = 45;
/**
 * Settings accepted by the plugin.
 */
export interface AutoRowHeaderSizeSettings {
    /**
     * The number of samples of the same label length used in the measurement.
     */
    samplingRatio?: number;
    /**
     * Whether two rows carrying the same label are both measured.
     */
    allowSampleDuplicates?: boolean;
    /**
     * How many rows are read before the first paint. The rest are read in the browser's idle time.
     */
    syncLimit?: number | string;
}
/**
 * The plugin's settings with every default resolved.
 */
type AutoRowHeaderSizeDefaults = {
    samplingRatio: number | null;
    allowSampleDuplicates: boolean;
    syncLimit: number | string;
};
/**
 * @plugin AutoRowHeaderSize
 * @class AutoRowHeaderSize
 *
 * @description
 * The `AutoRowHeaderSize` plugin sizes the row header column to its widest label.
 *
 * It completes a set. {@link AutoColumnSize} sizes a data column to its widest cell, and
 * {@link AutoRowSize} sizes a row to its tallest cell *and* the column header to its tallest
 * label. The row header's width was the one dimension nothing measured - which is why a long
 * column header makes its column grow while a long row header is simply clipped.
 *
 * Turning the plugin on is the only thing you have to do. It takes over the row header's width, so
 * any [`rowHeaderWidth`](@/api/options.md#rowheaderwidth) already set is ignored while the plugin
 * is enabled - there is no second option to keep in step.
 *
 * A grid can render more than one row header, by pushing a renderer through the
 * {@link Hooks#afterGetRowHeaderRenderers} hook. Every one of them is measured on its own, so each
 * gets exactly the width its own labels need.
 *
 * Finding the longest label means reading every row header once, so on a large grid the work is
 * split the same way {@link AutoRowSize} splits its own: the first
 * [`syncLimit`](@/api/options.md#autorowheadersize) rows are read before the first paint, and the
 * rest are swept in the browser's idle time. A header can therefore widen a moment after the grid
 * appears. It only ever widens while the sweep runs, so the width never jumps back and forth.
 *
 * The plugin is off by default, because switching it on for everyone would change the width of
 * every grid that uses custom row labels.
 *
 * @example
 * ```js
 * const hot = new Handsontable(container, {
 *   data: getData(),
 *   rowHeaders: ['Revenue', 'Cost of goods sold', 'Gross profit'],
 *   // size the row header column to the longest label
 *   autoRowHeaderSize: true,
 * });
 * ```
 */
export declare class AutoRowHeaderSize extends BasePlugin {
    #private;
    /**
     * The plugin's setting key.
     *
     * @returns {string}
     */
    static get PLUGIN_KEY(): string;
    /**
     * The plugin's initialization priority.
     *
     * @returns {number}
     */
    static get PLUGIN_PRIORITY(): number;
    /**
     * Returns the license token of the plugin, its display name, where it is checked, and the tokens it
     * requires.
     */
    static get LICENSE(): import("../../utils/licenseCapabilities").PluginLicense;
    /**
     * Returns `true` so the plugin updates on every `updateSettings` call, regardless of config object contents.
     */
    static get SETTING_KEYS(): string[] | boolean;
    /**
     * Returns the number of rows read before the first paint, when `syncLimit` says nothing else.
     *
     * Every existing unit test runs on fewer rows than this, so they measure synchronously and never
     * have to drive the idle sweep.
     *
     * @returns {number}
     */
    static get SYNC_CALCULATION_LIMIT(): number;
    /**
     * Returns the number of rows read between two checks of the chunk's time budget.
     *
     * @returns {number}
     */
    static get CALCULATION_STEP(): number;
    /**
     * Returns how long one idle chunk may spend reading labels, in milliseconds.
     *
     * A row count alone would be either wasteful or unsafe: reading a label costs well under a
     * microsecond for the first header level and several times that for each level added through the
     * hook, so the same number of rows is a rounding error in one grid and a dropped frame in
     * another. Going by time keeps a chunk inside a frame either way, which matters because
     * `requestIdleCallback` is missing on some supported browsers - there the chunk runs in an
     * animation frame instead.
     *
     * @returns {number}
     */
    static get CALCULATION_BUDGET(): number;
    /**
     * Returns the breathing space added to every measured level, in pixels.
     *
     * The ghost table measures the cell exactly as it renders, which is a problem when a row header
     * renderer writes its text straight into the `th`: the grid's own renderer wraps the label in a
     * padded element, but a renderer pushed through the hook has no padding at all, so an exact
     * measurement leaves the longest label flush against the cell border. Rather than require every
     * renderer to style itself, the width carries a small allowance.
     *
     * @returns {number}
     */
    static get MEASUREMENT_PADDING(): number;
    /**
     * Returns the default settings applied when the plugin is enabled without explicit configuration.
     *
     * `null` means "leave it to the sampler", matching how the sibling auto-size plugins express the
     * same idea. Only settings this plugin actually reads are declared here.
     */
    static get DEFAULT_SETTINGS(): AutoRowHeaderSizeDefaults;
    /**
     * Checks if the plugin is enabled in the handsontable settings.
     *
     * @returns {boolean}
     */
    isEnabled(): boolean;
    /**
     * Enables the plugin functionality for this Handsontable instance.
     */
    enablePlugin(): void;
    /**
     * Updates the plugin's state.
     *
     * @param {object} [newSettings] The settings passed to `updateSettings`.
     */
    updatePlugin(newSettings?: Record<string, unknown>): void;
    /**
     * Disables the plugin functionality for this Handsontable instance.
     */
    disablePlugin(): void;
    /**
     * Returns how many rows are read before the first paint.
     *
     * A plain number is taken as it is, and a percent string is resolved against the row count, the
     * way {@link AutoColumnSize} resolves its own. Anything else keeps the default, so an object
     * config that only sets `samplingRatio` still gets a measured first paint.
     *
     * @returns {number}
     */
    getSyncCalculationLimit(): number;
    /**
     * Returns the width one row header level needs in order to show its longest label in full.
     *
     * On a grid larger than `syncLimit` this can still be growing - the rows past that limit are read
     * in the browser's idle time, so a level can report a wider figure a moment later.
     *
     * @param {number} [headerLevel=0] Which row header to report on, counting from the grid's edge:
     *                                 `0` is the first one. The negative column index a row header
     *                                 sits at is accepted too, so `-1` is that same first header and
     *                                 `-2` the one after it.
     * @returns {number} The measured width in pixels, or `0` when there is nothing to measure.
     */
    getRowHeaderWidth(headerLevel?: number): number;
    /**
     * Returns the width every row header level needs, in order, starting with the one at the grid's edge.
     *
     * @returns {number[]} The measured widths in pixels.
     */
    getRowHeaderWidths(): number[];
    /**
     * Throws the measured widths away, so the next read measures again.
     */
    clearCache(): void;
    /**
     * Destroys the plugin instance.
     */
    destroy(): void;
}
export {};
