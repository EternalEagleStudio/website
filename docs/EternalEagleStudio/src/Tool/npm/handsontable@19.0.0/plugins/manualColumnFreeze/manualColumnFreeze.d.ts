import { BasePlugin } from '../base';
export declare const PLUGIN_KEY = "manualColumnFreeze";
export declare const PLUGIN_PRIORITY = 110;
/**
 * The object form of the {@link Options#manualColumnFreeze} option.
 */
export interface ManualColumnFreezeSettings {
    /**
     * When `true`, an unfrozen column goes back among the scrollable columns by its data source order: right
     * after the last scrollable column that comes before it in the data source. When `false` (default), it
     * stays right after the frozen columns.
     */
    restoreColumnPosition?: boolean;
}
/**
 * @plugin ManualColumnFreeze
 * @class ManualColumnFreeze
 *
 * @description
 * This plugin allows to manually "freeze" and "unfreeze" a column using an entry in the Context Menu,
 * an entry in the Dropdown Menu, or using API.
 * You can turn it on by setting a {@link Options#manualColumnFreeze} property to `true`.
 *
 * Freezing is positional, as with the {@link Options#fixedColumnsStart} option: the first `fixedColumnsStart`
 * columns are frozen, whichever columns they are. Moving a column in front of a frozen column freezes it, and
 * moving a frozen column out of the frozen area unfreezes it, while the number of frozen columns stays the same.
 *
 * @example
 * ```js
 * // Enables the plugin
 * manualColumnFreeze: true,
 *
 * // Enables the plugin, and moves an unfrozen column back by its data source order
 * manualColumnFreeze: {
 *   restoreColumnPosition: true,
 * },
 * ```
 */
export declare class ManualColumnFreeze extends BasePlugin {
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
     * Returns the default settings of the plugin, used when `manualColumnFreeze` is set to `true`.
     */
    static get DEFAULT_SETTINGS(): {
        restoreColumnPosition: boolean;
    };
    /**
     * Returns the validators of the object form of the plugin's settings.
     */
    static get SETTINGS_VALIDATORS(): {
        restoreColumnPosition: (value: unknown) => value is boolean;
    };
    /**
     * Checks if the plugin is enabled in the handsontable settings. This method is executed in {@link Hooks#beforeInit}
     * hook and if it returns `true` then the {@link ManualColumnFreeze#enablePlugin} method is called.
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
     *  - [`manualColumnFreeze`](@/api/options.md#manualcolumnfreeze)
     */
    updatePlugin(): void;
    /**
     * Freezes the specified column (adds it to fixed columns).
     *
     * `freezeColumn()` doesn't re-render the table,
     * so you need to call the `render()` method afterward.
     *
     * The method does nothing when the column is already frozen, when it belongs to the `fixedColumnsEnd` band, or,
     * with the `limitFixedToViewport` option on, when one more frozen column would not fit the grid. The
     * `afterColumnFreeze` hook then reports that the freeze was not performed.
     *
     * @param {number} column Visual column index.
     */
    freezeColumn(column: number): void;
    /**
     * Unfreezes the given column (removes it from fixed columns). The column is placed right after the frozen
     * columns, or, with the `restoreColumnPosition` setting, back among the scrollable columns in data order.
     *
     * The method does nothing when the column is not frozen, or when unfreezing it would hand a column to the
     * `fixedColumnsEnd` band. With the `limitFixedToViewport` option on, a column that the grid draws as scrolling
     * counts as not frozen, and the new count is the drawn count minus one. The `afterColumnUnfreeze` hook then
     * reports whether the unfreeze was performed.
     *
     * @param {number} column Visual column index.
     */
    unfreezeColumn(column: number): void;
}
