import type { HotInstance } from '../../core/types';
import { BasePlugin } from '../base';
export declare const PLUGIN_KEY = "manualColumnResize";
export declare const PLUGIN_PRIORITY = 130;
/**
 * @plugin ManualColumnResize
 * @class ManualColumnResize
 *
 * @description
 * This plugin allows to change columns width.
 *
 * The plugin creates additional components to make resizing possibly using user interface:
 * - handle - the draggable element that sets the desired width of the column.
 * - guide - the helper guide that shows the desired width as a vertical guide.
 */
export declare class ManualColumnResize extends BasePlugin {
    #private;
    /**
     * Returns the plugin key used to identify this plugin in Handsontable settings.
     */
    static get PLUGIN_KEY(): string;
    /**
     * Returns the setting keys that trigger a plugin update after an `updateSettings()` call. The
     * `colWidths` option is listed alongside the plugin's own key, so that re-declaring the column
     * widths discards the widths kept from earlier manual resizing.
     *
     * @returns {string[]}
     */
    static get SETTING_KEYS(): string[];
    /**
     * Returns the priority order used to determine the order in which plugins are initialized.
     */
    static get PLUGIN_PRIORITY(): number;
    /**
     * Returns the license token of the plugin, its display name, where it is checked, and the tokens it
     * requires.
     */
    static get LICENSE(): import("../../utils/licenseCapabilities").PluginLicense;
    /**
     * Initializes the plugin and creates the resize gesture.
     */
    constructor(hotInstance: HotInstance);
    /**
     * Checks if the plugin is enabled in the handsontable settings. This method is executed in {@link Hooks#beforeInit}
     * hook and if it returns `true` then the {@link ManualColumnResize#enablePlugin} method is called.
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
     * This method is executed when [`updateSettings()`](@/api/core.md#updatesettings) is invoked with any of the following configuration options:
     *  - [`manualColumnResize`](@/api/options.md#manualcolumnresize)
     *  - [`colWidths`](@/api/options.md#colwidths)
     *
     * Passing `colWidths` re-declares the column widths, so the widths kept from earlier manual
     * resizing are discarded. A grid whose `manualColumnResize` option is an array keeps that array
     * instead, whether the array arrives in this call or was set when the grid was built.
     *
     * @param {object} [newSettings] The config object passed to `updateSettings()`.
     */
    updatePlugin(newSettings?: Record<string, unknown>): void;
    /**
     * Disables the plugin functionality for this Handsontable instance.
     */
    disablePlugin(): void;
    /**
     * Sets the new width for the specified visual column index.
     *
     * This method updates the plugin's internal width map. Call `render()` after `setManualSize()` to repaint the grid.
     * Values lower than the minimum column width are saved as that minimum. When the column headers render the
     * menu button ([`dropdownMenu`](@/api/options.md#dropdownmenu) is enabled), the minimum is the icon size plus
     * the cell's horizontal padding on both sides (`--ht-icon-size + 2 * --ht-cell-horizontal-padding`), so the
     * button always fits: `32px` in the Main theme, `40px` in Horizon, and `24px` in Classic. In any other grid, and
     * when the theme doesn't declare those tokens, the minimum is `20px`, which is also the lowest it can be.
     *
     * Nothing is stored while the plugin is disabled, for a column that does not exist, or for a width
     * that is not a finite number.
     *
     * @example
     * ```js
     * const resizePlugin = hot.getPlugin('manualColumnResize');
     *
     * resizePlugin.setManualSize(0, 120);
     * hot.render();
     * ```
     *
     * @param {number} column Visual column index.
     * @param {number} width Column width (no less than the minimum column width).
     * @returns {number} The width after the minimum is applied, also when nothing was stored.
     */
    setManualSize(column: number, width: number): number;
    /**
     * Returns the width set manually for the specified column, or `null` when the column was never
     * resized by hand and takes its width from elsewhere.
     *
     * @param {number} column Visual column index.
     * @returns {number|null}
     */
    getManualSize(column: number): number | null;
    /**
     * Returns every width set manually, as `[physicalColumn, width]` pairs. Physical indexes,
     * because the map stores them that way: a manually resized column that trimming has taken out
     * of the visual space still carries its width here, while `getManualSize` cannot reach it.
     *
     * @returns {Array<Array<number>>} The stored `[physicalColumn, width]` pairs.
     */
    getManualSizes(): Array<[number, number]>;
    /**
     * Writes a set of manual widths at once, addressed by physical column index — the
     * counterpart of {@link ManualColumnResize#getManualSizes}, so a stored set round-trips onto
     * the same records regardless of trimming or column order. Values lower than the minimum
     * column width (see {@link ManualColumnResize#setManualSize}) are saved as that minimum. A pair whose index
     * is not an integer within the current column count, or whose width is not a finite number, is skipped.
     * Unlike `setManualSize()`, a numeric string or `null` width is skipped, not converted.
     * Call `render()` afterwards to repaint the grid.
     *
     * @param {Array<Array<number>>} sizes The `[physicalColumn, width]` pairs to write.
     */
    setManualSizes(sizes: Array<[number, number]>): void;
    /**
     * Clears the width stored for the specified column, so the column falls back to the width coming
     * from the [`colWidths`](@/api/options.md#colwidths) option, or to the built-in default width.
     * Call `render()` afterwards to repaint the grid.
     *
     * @example
     * ```js
     * const resizePlugin = hot.getPlugin('manualColumnResize');
     *
     * resizePlugin.clearManualSize(0);
     * hot.render();
     * ```
     *
     * @param {number} column Visual column index.
     */
    clearManualSize(column: number): void;
    /**
     * Clears the widths stored for every column, so the columns fall back to the widths coming from
     * the [`colWidths`](@/api/options.md#colwidths) option, or to the built-in default width. Call
     * `render()` afterwards to repaint the grid.
     *
     * @example
     * ```js
     * const resizePlugin = hot.getPlugin('manualColumnResize');
     *
     * resizePlugin.clearManualSizes();
     * hot.render();
     * ```
     */
    clearManualSizes(): void;
    /**
     * Auto-size column after doubleclick - callback. Kept on the plugin because the frozen
     * `autoRowSize.spec.js` calls it directly to close a double-click window between simulated clicks.
     *
     * @private
     * @fires Hooks#beforeColumnResize
     * @fires Hooks#afterColumnResize
     */
    afterMouseDownTimeout(): void;
    /**
     * Destroys the plugin instance.
     */
    destroy(): void;
}
