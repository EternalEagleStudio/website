import { BasePlugin } from '../base';
export declare const PLUGIN_KEY = "emptyDataState";
export declare const PLUGIN_PRIORITY = 370;
/**
 * @plugin EmptyDataState
 * @class EmptyDataState
 *
 * @description
 * The empty data state plugin provides an empty data state overlay system for Handsontable DataGrid.
 * It displays an empty data state overlay with customizable message.
 *
 * In order to enable the empty data state mechanism, {@link Options#emptyDataState} option must be set to `true`.
 *
 * When {@link Options#dataProvider} is enabled, the loading overlay is toggled from DataProvider fetch hooks
 * ({@link Hooks#beforeDataProviderFetch}, {@link Hooks#afterDataProviderFetch}, {@link Hooks#afterDataProviderFetchError}).
 *
 * The plugin provides several configuration options to customize the empty data state behavior and appearance:
 * - `message`: Message to display in the empty data state overlay.
 *   - `title`: Title to display in the empty data state overlay.
 *   - `description`: Description to display in the empty data state overlay.
 *   - `buttons`: Buttons to display in the empty data state overlay.
 *     - `text`: Text to display in the button.
 *     - `type`: Type of the button.
 *     - `callback`: Callback function to call when the button is clicked.
 *
 * @example
 * ::: only-for javascript
 * ```javascript
 * // Enable empty data state plugin with default messages
 * emptyDataState: true,
 *
 * // Enable empty data state plugin with custom message
 * emptyDataState: {
 *   message: 'No data available',
 * },
 *
 * // Enable empty data state plugin with custom message and buttons for any source
 * emptyDataState: {
 *   message: {
 *     title: 'No data available',
 *     description: 'There’s nothing to display yet.',
 *     buttons: [{ text: 'Reset filters', type: 'secondary', callback: () => {} }],
 *   },
 * },
 *
 * // Enable empty data state plugin with custom message and buttons for specific source
 * emptyDataState: {
 *   message: (source) => {
 *     switch (source) {
 *       case "filters":
 *         return {
 *           title: 'No data available',
 *           description: 'There’s nothing to display yet.',
 *           buttons: [{ text: 'Reset filters', type: 'secondary', callback: () => {} }],
 *         };
 *       case "loading":
 *         return {
 *           title: 'Loading data',
 *           description: 'Please wait.',
 *         };
 *       default:
 *         return {
 *           title: 'No data available',
 *           description: 'There’s nothing to display yet.',
 *         };
 *     }
 *   },
 * },
 * ```
 * :::
 *
 * ::: only-for react
 * ```jsx
 * // Enable empty data state plugin with default messages
 * <HotTable emptyDataState={true} />;
 *
 * // Enable empty data state plugin with custom message
 * <HotTable emptyDataState={{ message: 'No data available' }} />;
 *
 * // Enable empty data state plugin with custom message and buttons for any source
 * <HotTable emptyDataState={{
 *   message: {
 *     title: 'No data available',
 *     description: 'There’s nothing to display yet.',
 *     buttons: [{ text: 'Reset filters', type: 'secondary', callback: () => {} }],
 *   }
 * }} />;
 *
 * // Enable empty data state plugin with custom message and buttons for specific source
 * <HotTable emptyDataState={{
 *   message: (source) => {
 *     switch (source) {
 *       case "filters":
 *         return {
 *           title: 'No data available',
 *           description: 'There’s nothing to display yet.',
 *           buttons: [{ text: 'Reset filters', type: 'secondary', callback: () => {} }],
 *         };
 *       case "loading":
 *         return {
 *           title: 'Loading data',
 *           description: 'Please wait.',
 *         };
 *       default:
 *         return {
 *           title: 'No data available',
 *           description: 'There’s nothing to display yet.',
 *         };
 *     }
 *   }
 * }} />;
 * ```
 * :::
 *
 * ::: only-for angular
 * ```ts
 * // Enable empty data state plugin with default messages
 * hotSettings: Handsontable.GridSettings = {
 *   emptyDataState: true
 * }
 *
 * // Enable empty data state plugin with custom message
 * hotSettings: Handsontable.GridSettings = {
 *   emptyDataState: {
 *     message: 'No data available'
 *   }
 * }
 *
 * // Enable empty data state plugin with custom message and buttons for any source
 * hotSettings: Handsontable.GridSettings = {
 *   emptyDataState: {
 *     message: {
 *       title: 'No data available',
 *       description: 'There’s nothing to display yet.',
 *       buttons: [{ text: 'Reset filters', type: 'secondary', callback: () => {} }],
 *     },
 *   },
 * },
 *
 * // Enable empty data state plugin with custom message and buttons for specific source
 * hotSettings: Handsontable.GridSettings = {
 *   emptyDataState: {
 *     message: (source) => {
 *       switch (source) {
 *         case "filters":
 *           return {
 *             title: 'No data available for filters',
 *             description: 'There’s nothing to display yet.',
 *             buttons: [{ text: 'Reset filters', type: 'secondary', callback: () => {} }],
 *           };
 *         case "loading":
 *           return {
 *             title: 'Loading data',
 *             description: 'Please wait.',
 *           };
 *         default:
 *           return {
 *             title: 'No data available',
 *             description: 'There’s nothing to display yet.',
 *           };
 *       }
 *     }
 *   }
 * }
 * ```
 *
 * ```html
 * <hot-table [settings]="hotSettings"></hot-table>
 * ```
 * :::
 */
export declare class EmptyDataState extends BasePlugin {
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
     * Returns the default settings applied when the plugin is enabled without explicit configuration.
     */
    static get DEFAULT_SETTINGS(): {
        message: string | Record<string, unknown> | undefined;
    };
    /**
     * Returns validator functions for each plugin setting to verify their values are valid before applying them.
     */
    static get SETTINGS_VALIDATORS(): {
        message: (value: unknown) => boolean;
    };
    /**
     * Check if the plugin is enabled in the handsontable settings.
     *
     * The empty data state renders into the root grid element and registers a focus scope, and both
     * belong to the main Handsontable instance. In a nested grid (the one the `handsontable`,
     * `autocomplete`, and `dropdown` cell types create) neither exists, so the plugin stays disabled
     * there.
     *
     * @returns {boolean}
     */
    isEnabled(): boolean;
    /**
     * Enable plugin for this Handsontable instance.
     */
    enablePlugin(): void;
    /**
     * Shows or hides the empty state once the data the settings describe is loaded. Core's
     * `_applySettingsAndData()` applies settings ahead of their data, and an enable leaves the toggle for
     * this step then: run against the rows the grid still held (or none, before the first load), it
     * showed the overlay and took the keyboard for a grid about to receive rows.
     *
     * @private
     */
    onDataReady(): void;
    /**
     * Shows or hides the empty state when the enable could not: it ran before the view existed, so its own
     * toggle did nothing. Core runs it once after each enable or update, when the view exists, before the next
     * render. At init that is where the overlay first appears. An enable or update with a view toggles itself,
     * or leaves it to `onDataReady()`, so the step does nothing after it.
     *
     * @private
     */
    onGridReady(): void;
    /**
     * Update plugin state after Handsontable settings update.
     */
    updatePlugin(): void;
    /**
     * Disable plugin for this Handsontable instance. The overlay goes away with the plugin's UI, so the
     * plugin stops reporting it as visible and forgets the selection it kept for the hide. A later enable
     * then starts from a hidden overlay, and a grid with rows fires no `afterEmptyDataStateHide` and gets
     * no selection it did not ask for. `updatePlugin()` keeps that state across its own disable and enable,
     * the loading flag included, so an update of the options made while a fetch runs keeps the loading
     * overlay up.
     */
    disablePlugin(): void;
    /**
     * Check if the plugin is currently visible.
     *
     * @returns {boolean}
     */
    isVisible(): boolean;
    /**
     * Shows or hides the loading overlay to match whether the DataProvider plugin is waiting for a `fetchRows`
     * response that shows loading. The DataProvider plugin calls it when the view the grid shows changes, because
     * no fetch hook fires then: a fetch left running for another view must not keep the overlay up, and a view
     * whose fetch is still running must show it again. After a view change, the selection the overlay restores when
     * it hides is the one the new view has, not the one the previous view had when the overlay appeared, and an
     * overlay hidden by the change restores no selection at all. Does nothing while this plugin is disabled.
     * Internal; not public API.
     *
     * @private
     * @param {boolean} isLoading Whether the grid waits for a fetch that shows loading.
     * @param {boolean} [isViewChange=false] Whether the view the grid shows has just changed.
     */
    _syncDataProviderLoading(isLoading: boolean, isViewChange?: boolean): void;
    /**
     * Runs a change of the view the grid shows, made by a caller that switches the grid between data sets. The
     * overlay that hides during it leaves the selection to the view (`#hide(false)`), as a view change through
     * {@link EmptyDataState#_syncDataProviderLoading} does: the selection kept when it appeared belongs to the view
     * that was left, and with none kept the hide selected the first cell of a view the user had not visited. When the
     * change ends with the overlay shown, it keeps the arriving view's selection for its own hide. Runs `run` as it is
     * while this plugin is disabled. Internal; not public API.
     *
     * @private
     * @param {Function} run The view change.
     */
    _runViewChange(run: () => void): void;
    /**
     * Destroy plugin instance.
     */
    destroy(): void;
}
