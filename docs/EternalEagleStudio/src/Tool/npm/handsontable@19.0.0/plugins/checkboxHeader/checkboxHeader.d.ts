import { BasePlugin } from '../base';
import { type HeaderCheckboxSummary, type SelectAllScope } from '../../utils/rowScope';
export declare const PLUGIN_KEY = "checkboxHeader";
export declare const PLUGIN_PRIORITY = 390;
/**
 * The `headerCheckbox` column option's object form.
 */
export interface HeaderCheckboxSettings {
    /**
     * The rows the "check all" checkbox writes to. Defaults to `'filtered'`.
     */
    scope?: SelectAllScope;
}
/**
 * @plugin CheckboxHeader
 * @class CheckboxHeader
 *
 * @description
 * The `CheckboxHeader` plugin adds a "check all" checkbox to the header of every
 * [checkbox](@/guides/cell-types/checkbox-cell-type/checkbox-cell-type.md) column that sets the
 * [`headerCheckbox`](@/api/options.md#headercheckbox) option. A click checks every checkbox in the
 * column, or unchecks them when all are checked, and writes the values into the data in one undo step.
 *
 * The plugin is always on: it does nothing for columns without the `headerCheckbox` option.
 *
 * The header checkbox describes the rows a click on it writes to. When only some of them are
 * checked, it shows the mixed state, and a click checks all of them. Read-only cells are skipped and
 * not counted.
 *
 * @example
 *
 * ::: only-for javascript
 * ```js
 * const hot = new Handsontable(container, {
 *   data: getData(),
 *   columns: [
 *     { data: 'name' },
 *     // a "check all" checkbox in the header of the `active` column
 *     { data: 'active', type: 'checkbox', headerCheckbox: true },
 *   ],
 * });
 * ```
 * :::
 *
 * ::: only-for react
 * ```jsx
 * <HotTable
 *   data={getData()}
 *   columns={[
 *     { data: 'name' },
 *     // a "check all" checkbox in the header of the `active` column
 *     { data: 'active', type: 'checkbox', headerCheckbox: true },
 *   ]}
 * />
 * ```
 * :::
 *
 * ::: only-for angular
 * ```ts
 * gridSettings = {
 *   columns: [
 *     { data: 'name' },
 *     { data: 'active', type: 'checkbox', headerCheckbox: true },
 *   ],
 * };
 * ```
 * :::
 */
export declare class CheckboxHeader extends BasePlugin {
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
     * The plugin reacts to the column-level `headerCheckbox` option, which no grid-level key carries,
     * so no settings update needs to reach `updatePlugin()`.
     */
    static get SETTING_KEYS(): boolean;
    /**
     * Returns the list of plugin dependencies required before this plugin can be initialized.
     */
    static get PLUGIN_DEPS(): string[];
    /**
     * Returns the license token of the plugin, its display name, where it is checked, and the tokens it
     * requires.
     */
    static get LICENSE(): import("../../utils/licenseCapabilities").PluginLicense;
    /**
     * Checks if the plugin is enabled. It always is: a column opts in through its own
     * `headerCheckbox` option.
     *
     * @returns {boolean}
     */
    isEnabled(): boolean;
    /**
     * Enables the plugin functionality for this Handsontable instance.
     */
    enablePlugin(): void;
    /**
     * Reports the header checkboxes the license key does not cover before the grid's first render, so the
     * license message the grid writes then names them.
     */
    onGridReady(): void;
    /**
     * Disables the plugin functionality for this Handsontable instance.
     */
    disablePlugin(): void;
    /**
     * Tells whether the column shows a "check all" checkbox: it is a checkbox column with the
     * `headerCheckbox` option, and the [`RowSelection`](@/api/rowSelection.md) plugin does not render
     * its checkboxes in it (its bound column, or the first column with `checkboxLocation: 'firstColumn'`;
     * then that plugin owns the header).
     *
     * @param {number} column Visual column index.
     * @returns {boolean}
     */
    hasHeaderCheckbox(column: number): boolean;
    /**
     * Returns the state of a column's "check all" checkbox: `'checked'`, `'unchecked'`, `'mixed'`, or
     * `'disabled'` (no editable checkbox in the scope), with the number of checked and editable cells.
     *
     * @param {number} column Visual column index.
     * @returns {{ state: string, selected: number, total: number }}
     */
    getHeaderCheckboxState(column: number): HeaderCheckboxSummary;
    /**
     * Checks every editable checkbox in the column's scope, or unchecks them when all are checked,
     * the way a click on the "check all" checkbox does. It is one undo step.
     *
     * @param {number} column Visual column index.
     * @returns {boolean} `true` if any value changed.
     */
    toggleColumn(column: number): boolean;
    /**
     * Checks or unchecks every editable checkbox in the column's scope. It is one undo step.
     *
     * @param {number} column Visual column index.
     * @param {boolean} checked `true` to check, `false` to uncheck.
     * @returns {boolean} `true` if any value changed.
     */
    setColumnChecked(column: number, checked: boolean): boolean;
    /**
     * Destroys the plugin instance.
     */
    destroy(): void;
}
