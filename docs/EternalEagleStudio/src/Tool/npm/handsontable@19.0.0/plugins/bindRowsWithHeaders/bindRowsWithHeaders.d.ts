import { BasePlugin } from '../base';
export declare const PLUGIN_KEY = "bindRowsWithHeaders";
export declare const PLUGIN_PRIORITY = 210;
/**
 * @plugin BindRowsWithHeaders
 * @class BindRowsWithHeaders
 *
 * @description
 * Plugin allows binding the table rows with their headers.
 *
 * If the plugin is enabled, the table row headers will "stick" to the rows, when they are hidden/moved. Basically, if
 * at the initialization row 0 has a header titled "A", it will have it no matter what you do with the table.
 *
 * @example
 * ::: only-for javascript
 * ```js
 * const container = document.getElementById('example');
 * const hot = new Handsontable(container, {
 *   data: getData(),
 *   // enable plugin
 *   bindRowsWithHeaders: true
 * });
 * ```
 * :::
 *
 * ::: only-for react
 * ```jsx
 * <HotTable
 *   data={getData()}
 *   // enable plugin
 *   bindRowsWithHeaders={true}
 * />
 * ```
 * :::
 *
 * ::: only-for angular
 * ```ts
 * settings = {
 *   data: getData(),
 *   bindRowsWithHeaders: true,
 * };
 * ```
 *
 * ```html
 * <hot-table [settings]="settings" />
 * ```
 * :::
 */
export declare class BindRowsWithHeaders extends BasePlugin {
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
     * Plugin indexes cache.
     *
     * @private
     * @type {null|IndexMap}
     */
    headerIndexes: Record<string, unknown> | null;
    /**
     * Checks if the plugin is enabled in the handsontable settings. This method is executed in {@link Hooks#beforeInit}
     * hook and if it returns `true` then the {@link BindRowsWithHeaders#enablePlugin} method is called.
     *
     * @returns {boolean}
     */
    isEnabled(): boolean;
    /**
     * Enables the plugin functionality for this Handsontable instance.
     */
    enablePlugin(): void;
    /**
     * Disables the plugin functionality for this Handsontable instance.
     */
    disablePlugin(): void;
    /**
     * Returns the header number of every physical row while the strict strategy keeps them, or `null`.
     * The loose strategy's numbers always equal the physical indexes, so there is nothing to keep. A data load
     * re-initializes the map to the identity order, so a caller that loads other data and comes back (a
     * SheetsBar switch) keeps them through {@link BindRowsWithHeaders#_exportStrictHeaders} and
     * {@link BindRowsWithHeaders#_importStrictHeaders}.
     *
     * @private
     * @returns {number[]|null}
     */
    _exportStrictHeaders(): number[] | null;
    /**
     * Puts back the header numbers {@link BindRowsWithHeaders#_exportStrictHeaders} returned, one per physical
     * row. Nothing is written while the strategy is not strict, or when the numbers do not cover every row the
     * map holds (the data gained or lost rows since they were exported). Returns whether they were written.
     *
     * @private
     * @param {number[]} headers The header number of every physical row.
     * @returns {boolean}
     */
    _importStrictHeaders(headers: number[]): boolean;
    /**
     * Destroys the plugin instance.
     */
    destroy(): void;
}
