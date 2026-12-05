import { BasePlugin } from '../base';
import type { FreezeEdge } from './types';
export declare const PLUGIN_KEY = "freezeBar";
export declare const PLUGIN_PRIORITY = 380;
/**
 * @plugin FreezeBar
 * @class FreezeBar
 * @since 19.0.0
 *
 * @description
 * The plugin draws a bar on each edge of the frozen area. Drag the bar, or focus it and press the arrow keys, to
 * change the number of frozen rows or columns. The bar never reorders columns.
 *
 * The count is changed on the grid only. The plugin does not write it back to the settings you passed in, so an
 * application that keeps the counts in its own state copies them in the {@link Hooks#afterFreezeChange} hook.
 *
 * To configure this plugin see {@link Options#freezeBar}.
 *
 * @example
 * ```js
 * const hot = new Handsontable(document.getElementById('example'), {
 *   data: getData(),
 *   freezeBar: true,
 *   fixedColumnsStart: 1,
 * });
 * ```
 */
export declare class FreezeBar extends BasePlugin {
    #private;
    /**
     * The key of the plugin, which is also the name of its option.
     *
     * @returns {string}
     */
    static get PLUGIN_KEY(): string;
    /**
     * The enable order of the plugin. It enables after the plugins that hide or trim the tracks it measures.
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
     * Checks if the plugin is enabled in the settings.
     *
     * @returns {boolean}
     */
    isEnabled(): boolean;
    /**
     * Enables the plugin functionality for this Handsontable instance.
     */
    enablePlugin(): void;
    /**
     * Updates the plugin's state. This method is executed when {@link Core#updateSettings} is invoked.
     */
    updatePlugin(): void;
    /**
     * Disables the plugin functionality for this Handsontable instance.
     */
    disablePlugin(): void;
    /**
     * Gets the number of frozen rows or columns on the given edge, as configured. It is the count an app saves and the
     * count the hooks report. The start band has priority over the end band, so the end band is the part of it that
     * remains. With `limitFixedToViewport` the grid may draw fewer tracks than this: the bar and its ARIA value follow
     * the drawn count, and there is no public method that returns it.
     *
     * @param {string} edge The edge: `top`, `bottom`, `start` or `end`.
     * @returns {number}
     */
    getFreezeCount(edge: FreezeEdge): number;
    /**
     * Sets the number of frozen rows or columns on the given edge. A count that grows is cut down to what fits the
     * viewport; a count that stays or shrinks is taken as it is, even when more than that no longer fits.
     * The change can be canceled in the {@link Hooks#beforeFreezeChange} hook.
     *
     * @param {string} edge The edge: `top`, `bottom`, `start` or `end`.
     * @param {number} count The new count.
     * @returns {boolean} `true` when the count changed.
     */
    setFreezeCount(edge: FreezeEdge, count: number): boolean;
    /**
     * Destroys the plugin instance.
     */
    destroy(): void;
}
