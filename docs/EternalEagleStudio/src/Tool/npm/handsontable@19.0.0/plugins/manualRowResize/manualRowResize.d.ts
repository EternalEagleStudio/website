import type { HotInstance } from '../../core/types';
import { BasePlugin } from '../base';
export declare const PLUGIN_KEY = "manualRowResize";
export declare const PLUGIN_PRIORITY = 30;
/**
 * @plugin ManualRowResize
 * @class ManualRowResize
 *
 * @description
 * This plugin allows to change rows height.
 *
 * The plugin creates additional components to make resizing possibly using user interface:
 * - handle - the draggable element that sets the desired height of the row.
 * - guide - the helper guide that shows the desired height as a horizontal guide.
 */
export declare class ManualRowResize extends BasePlugin {
    #private;
    /**
     * Returns the plugin key used to identify this plugin in Handsontable settings.
     */
    static get PLUGIN_KEY(): string;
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
     * Returns the setting keys that trigger a plugin update after an `updateSettings()` call. The
     * `rowHeights` option is listed alongside the plugin's own key, so that re-declaring the row
     * heights discards the heights kept from earlier manual resizing.
     *
     * @returns {string[]}
     */
    static get SETTING_KEYS(): string[];
    /**
     * Initializes the plugin and creates the resize gesture.
     */
    constructor(hotInstance: HotInstance);
    /**
     * Checks if the plugin is enabled in the handsontable settings. This method is executed in {@link Hooks#beforeInit}
     * hook and if it returns `true` then the {@link ManualRowResize#enablePlugin} method is called.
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
     *  - [`manualRowResize`](@/api/options.md#manualrowresize)
     *  - [`rowHeights`](@/api/options.md#rowheights)
     *
     * Passing `rowHeights` re-declares the row heights, so the heights kept from earlier manual
     * resizing are discarded. A grid whose `manualRowResize` option is an array keeps that array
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
     * Sets the new height for the specified visual row index.
     *
     * This method updates the plugin's internal height map. Call `render()` after `setManualSize()` to repaint the grid.
     * Values lower than the theme's default row height are saved as the default row height.
     *
     * Nothing is stored while the plugin is disabled, for a row that does not exist, or for a height that
     * is not a finite number.
     *
     * @example
     * ```js
     * const resizePlugin = hot.getPlugin('manualRowResize');
     *
     * resizePlugin.setManualSize(0, 40);
     * hot.render();
     * ```
     *
     * @param {number} row Visual row index.
     * @param {number} height Row height (no less than the theme's default row height).
     * @returns {number} The height after the minimum is applied, also when nothing was stored.
     */
    setManualSize(row: number, height: number): number;
    /**
     * Returns the height set manually for the specified row, or `null` when the row was never
     * resized by hand and takes its height from elsewhere.
     *
     * @param {number} row Visual row index.
     * @returns {number|null}
     */
    getManualSize(row: number): number | null;
    /**
     * Returns every height set manually, as `[physicalRow, height]` pairs. Physical indexes,
     * because the map stores them that way: a manually resized row that trimming has taken out
     * of the visual space still carries its height here, while `getManualSize` cannot reach it.
     *
     * @returns {Array<Array<number>>} The stored `[physicalRow, height]` pairs.
     */
    getManualSizes(): Array<[number, number]>;
    /**
     * Writes a set of manual heights at once, addressed by physical row index — the counterpart
     * of {@link ManualRowResize#getManualSizes}, so a stored set round-trips onto the same
     * records regardless of trimming or row order. Values lower than the theme's default row
     * height are saved as that height. A pair whose index is not an integer within the current row
     * count, or whose height is not a finite number, is skipped. Unlike `setManualSize()`, a numeric
     * string or `null` height is skipped, not converted. Call `render()` afterwards to repaint the grid.
     *
     * @param {Array<Array<number>>} sizes The `[physicalRow, height]` pairs to write.
     */
    setManualSizes(sizes: Array<[number, number]>): void;
    /**
     * Clears the height stored for the specified row, so the row falls back to the height coming from
     * the [`rowHeights`](@/api/options.md#rowheights) option or from the theme. Call `render()`
     * afterwards to repaint the grid.
     *
     * @example
     * ```js
     * const resizePlugin = hot.getPlugin('manualRowResize');
     *
     * resizePlugin.clearManualSize(0);
     * hot.render();
     * ```
     *
     * @param {number} row Visual row index.
     */
    clearManualSize(row: number): void;
    /**
     * Clears the heights stored for every row, so the rows fall back to the heights coming from the
     * [`rowHeights`](@/api/options.md#rowheights) option or from the theme. Call `render()` afterwards
     * to repaint the grid.
     *
     * @example
     * ```js
     * const resizePlugin = hot.getPlugin('manualRowResize');
     *
     * resizePlugin.clearManualSizes();
     * hot.render();
     * ```
     */
    clearManualSizes(): void;
    /**
     * Returns the last desired row height set manually with the resize handle.
     *
     * @returns {number} The last desired row height.
     */
    getLastDesiredRowHeight(): number;
    /**
     * Auto-size row after doubleclick - callback. Kept on the plugin for parity with
     * `ManualColumnResize#afterMouseDownTimeout()`, which a frozen spec calls directly.
     *
     * @private
     * @fires Hooks#beforeRowResize
     * @fires Hooks#afterRowResize
     */
    afterMouseDownTimeout(): void;
    /**
     * Destroys the plugin instance.
     */
    destroy(): void;
}
