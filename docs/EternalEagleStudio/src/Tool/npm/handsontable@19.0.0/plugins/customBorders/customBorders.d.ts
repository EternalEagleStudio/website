import { BasePlugin } from '../base';
import type { BorderSettings, BorderObject, CustomBorderConfig } from './utils';
export declare const PLUGIN_KEY = "customBorders";
export declare const PLUGIN_PRIORITY = 335;
export type { BorderSettings, BorderObject };
/**
 * @plugin CustomBorders
 * @class CustomBorders
 *
 * @description
 * This plugin enables an option to apply custom borders through the context menu (configurable with context menu key
 * `borders`).
 *
 * To initialize Handsontable with predefined custom borders, provide cell coordinates and border styles in a form
 * of an array.
 *
 * When a border property is set to `true` or to an empty object `{}`, the default style is applied:
 * **1px solid black**. For a single cell, and in `setBorders()`, a falsy value (`false`, `''`) hides that side.
 * In a `range` configuration with a range-level `border` object, an empty side (`{}`, `''`, or `true`) takes that
 * border's style instead.
 *
 * The plugin also integrates with the {@link ContextMenu} plugin. Adding `'borders'` to the
 * [`contextMenu`](@/api/options.md#contextmenu) items enables users to apply or remove borders on selected cells
 * directly from the right-click menu. A border added from the menu is 1px wide and takes its color from the
 * `--ht-custom-borders-default-color` theme variable, so it stays visible in dark color schemes. Its stored
 * `color` is `'var(--ht-custom-borders-default-color, #000)'`, which falls back to black when no theme is loaded.
 *
 * See [`customBorders` configuration option](@/api/options.md#customBorders) or go to
 * [Custom cell borders demo](@/guides/cell-features/formatting-cells/formatting-cells.md#custom-cell-borders) for more examples.
 *
 * @example
 * ```js
 * // Enable custom borders with context menu integration.
 * // When a border property is an empty object, the default style (1px solid black) is applied.
 * new Handsontable(container, {
 *   customBorders: [
 *     {
 *       range: {
 *         from: { row: 1, col: 1 },
 *         to: { row: 3, col: 4 },
 *       },
 *       top: {},    // default: 1px solid black
 *       bottom: {}, // default: 1px solid black
 *       start: {},  // default: 1px solid black
 *       end: {},    // default: 1px solid black
 *     },
 *     {
 *       row: 2,
 *       col: 2,
 *       start: { width: 2, color: 'red', style: 'dotted' },
 *       end: { width: 1, color: 'green', style: 'dashed' },
 *       top: true,  // default: 1px solid black
 *       bottom: {}, // default: 1px solid black
 *     },
 *   ],
 *   // Enable the 'borders' item in the context menu so users can
 *   // apply or remove borders from the right-click menu.
 *   contextMenu: ['borders'],
 * });
 * ```
 */
export declare class CustomBorders extends BasePlugin {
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
     * Returns the settings keys that trigger the plugin update on `updateSettings()`. Beside the
     * plugin key itself this covers `customBordersProgressive`, which changes how the very same
     * configuration is applied - without it, switching only that option would stay inert until some
     * unrelated `customBorders` update happened to come along.
     */
    static get SETTING_KEYS(): string[] | boolean;
    /**
     * Saved borders. Reading them completes a model rebuild a trim or a filter deferred.
     *
     * @private
     * @type {Array}
     */
    get savedBorders(): BorderObject[];
    /**
     * Replaces the saved borders.
     *
     * @private
     */
    set savedBorders(borders: BorderObject[]);
    /**
     * Checks if the plugin is enabled in the handsontable settings. This method is executed in {@link Hooks#beforeInit}
     * hook and if it returns `true` then the {@link CustomBorders#enablePlugin} method is called.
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
     * Updates the plugin's state.
     *
     * This method is executed when [`updateSettings()`](@/api/core.md#updatesettings) is invoked with any of the following configuration options:
     *  - [`customBorders`](@/api/options.md#customborders)
     */
    updatePlugin(): void;
    /**
     * Applies the borders the settings declare once the data they describe is loaded. Core's
     * `_applySettingsAndData()` applies settings ahead of their data, and `updatePlugin()` holds the
     * pass back then: run against the rows the grid still held, it dropped every border outside them and
     * wrote the rest into cell meta the load then cleared.
     *
     * @private
     */
    onDataReady(): void;
    /**
     * Applies the borders the settings declare when no `updatePlugin()` or `onDataReady()` applied them: at
     * init, and after a direct `enablePlugin()` call. Core runs it once after each enable or update, when the
     * data is loaded and the view exists.
     *
     * At init it runs before the `init` hook and the first render, so it does not render: that render syncs
     * the master table's borders, and the overlay clones it builds get theirs from one more render, scheduled
     * for `afterInit`. On a grid already drawn, it renders once.
     *
     * @private
     */
    onGridReady(): void;
    /**
     * Set custom borders.
     *
     * @example
     * ```js
     * const customBordersPlugin = hot.getPlugin('customBorders');
     *
     * // Using an array of arrays (produced by `.getSelected()` method).
     * customBordersPlugin.setBorders([[1, 1, 2, 2], [6, 2, 0, 2]], {start: {width: 2, color: 'blue'}});
     *
     * // Using an array of CellRange objects (produced by `.getSelectedRange()` method).
     * //  Selecting a cell range.
     * hot.selectCell(0, 0, 2, 2);
     * // Returning selected cells' range with the getSelectedRange method.
     * customBordersPlugin.setBorders(hot.getSelectedRange(), {start: {hide: false, width: 2, color: 'blue'}});
     * ```
     *
     * @param {Array[]|CellRange[]} selectionRanges Array of selection ranges.
     * @param {object} borderObject Object with `top`, `bottom`, `start`, and `end` properties.
     * Each side object can include:
     * - `width` (`number`) Border width in pixels (default: `1`).
     * - `color` (`string`) CSS border color value (default: `'#000'`).
     * - `hide` (`boolean`) Hides a border side when set to `true`.
     * Legacy aliases `left` and `right` are also supported and are normalized to `start` and `end`.
     */
    setBorders(selectionRanges: unknown[], borderObject?: Record<string, unknown>): void;
    /**
     * Get custom borders.
     *
     * @example
     * ```js
     * const customBordersPlugin = hot.getPlugin('customBorders');
     *
     * // Using an array of arrays (produced by `.getSelected()` method).
     * customBordersPlugin.getBorders([[1, 1, 2, 2], [6, 2, 0, 2]]);
     * // Using an array of CellRange objects (produced by `.getSelectedRange()` method).
     * customBordersPlugin.getBorders(hot.getSelectedRange());
     * // Using without param - return all customBorders.
     * customBordersPlugin.getBorders();
     * ```
     *
     * @param {Array[]|CellRange[]} selectionRanges Array of selection ranges.
     * @returns {object[]} Returns array of border objects.
     */
    getBorders(selectionRanges?: unknown[]): Record<string, unknown>[];
    /**
     * Clear custom borders.
     *
     * @example
     * ```js
     * const customBordersPlugin = hot.getPlugin('customBorders');
     *
     * // Using an array of arrays (produced by `.getSelected()` method).
     * customBordersPlugin.clearBorders([[1, 1, 2, 2], [6, 2, 0, 2]]);
     * // Using an array of CellRange objects (produced by `.getSelectedRange()` method).
     * customBordersPlugin.clearBorders(hot.getSelectedRange());
     * // Using without param - clear all customBorders.
     * customBordersPlugin.clearBorders();
     * ```
     *
     * @param {Array[]|CellRange[]} selectionRanges Array of selection ranges.
     */
    clearBorders(selectionRanges?: unknown[]): void;
    /**
     * Returns the version of the border model, for UndoRedo. The borders themselves live in the
     * `borders` cell meta, which the undo journal restores; the model is rebuilt from it.
     *
     * @private
     * @param {*} previous The value the previous capture returned.
     * @returns {object}
     */
    captureState(previous: unknown): unknown;
    /**
     * Rebuilds the border model from the `borders` cell meta an undo or a redo restored, at the cells'
     * current visual coordinates – a restored row or column order moved them without any move hook.
     *
     * @private
     * @param {*} state The recorded state.
     */
    restoreState(state: unknown): void;
    /**
     * Marks the border model for a rebuild from the `borders` cell meta. The sheets bar calls it when a sheet
     * comes back: core writes the sheet's kept cell meta back with its rows, so the meta holds the sheet's
     * borders, a border on a row the filters hide included. The rebuild is deferred like the one a filter or
     * a trim asks for, and runs the first time anything reads the model (the next render at the latest). The
     * view-state restore runs with the index cache suspended, so a rebuild run from there translated each
     * physical index through the order from before the restored sort or move, and drew the border on
     * another record.
     *
     * @private
     */
    _rebuildFromCellMeta(): void;
    /**
     * The state is a version only. The borders live in the `borders` cell meta, and UndoRedo reads the
     * columns a step changed from its journal.
     *
     * @private
     * @returns {number[]}
     */
    getStateColumns(): readonly number[];
    /**
     * Insert WalkontableSelection instance into Walkontable settings.
     *
     * @private
     * @param {object} border Object with `row` and `col`, `start`, `end`, `top` and `bottom`, `id` and `border` ({Object} with `color`, `width` and `cornerVisible` property) properties.
     * @param {string} [place] Coordinate where add/remove border - `top`, `bottom`, `start`, `end`.
     */
    insertBorderIntoSettings(border: BorderObject, place: string | undefined): void;
    /**
     * Prepare borders from setting (single cell).
     *
     * @private
     * @param {number} row Visual row index.
     * @param {number} column Visual column index.
     * @param {object} borderDescriptor Object with `row` and `col`, `start`, `end`, `top` and `bottom` properties.
     * @param {string} [place] Coordinate where add/remove border - `top`, `bottom`, `start`, `end`.
     */
    prepareBorderFromCustomAdded(row: number, column: number, borderDescriptor: CustomBorderConfig | null, place: string | undefined): void;
    /**
     * Prepare borders from setting (object).
     *
     * @private
     * @param {object} range {CellRange} The CellRange object.
     * @param {object} customBorder Object with `start`, `end`, `top` and `bottom` properties.
     */
    prepareBorderFromCustomAddedRange(range: {
        from: {
            row: number;
            col: number;
        };
        to: {
            row: number;
            col: number;
        };
    }, customBorder: CustomBorderConfig): void;
    /**
     * Remove border (triggered from context menu).
     *
     * @private
     * @param {number} row Visual row index.
     * @param {number} column Visual column index.
     */
    removeAllBorders(row: number, column: number): void;
    /**
     * Set borders for each cell re. To border position.
     *
     * @private
     * @param {number} row Visual row index.
     * @param {number} column Visual column index.
     * @param {string} place Coordinate where add/remove border - `top`, `bottom`, `start`, `end` and `noBorders`.
     * @param {boolean} remove True when remove borders, and false when add borders.
     */
    setBorder(row: number, column: number, place: string, remove: boolean | undefined): void;
    /**
     * Prepare borders based on cell and border position.
     *
     * @private
     * @param {CellRange[]} selected An array of CellRange objects.
     * @param {string} place Coordinate where add/remove border - `top`, `bottom`, `left`, `right` and `noBorders`.
     * @param {boolean} remove True when remove borders, and false when add borders.
     */
    prepareBorder(selected: Record<string, unknown>[], place: string, remove: boolean | undefined): void;
    /**
     * Create borders from settings.
     *
     * @private
     * @param {Array} customBorders Object with `row` and `col`, `start`, `end`, `top` and `bottom` properties.
     */
    createCustomBorders(customBorders: CustomBorderConfig[]): void;
    /**
     * Count hide property in border object.
     *
     * @private
     * @param {object} border Object with `row` and `col`, `start`, `end`, `top` and `bottom`, `id` and
     *                        `border` ({Object} with `color`, `width` and `cornerVisible` property) properties.
     * @returns {number}
     */
    countHide(border: BorderObject): number;
    /**
     * Hide custom borders. Destroys the rendered working-set selections; the `savedBorders` model is
     * kept so the borders can be re-materialized if the plugin is re-enabled.
     *
     * @private
     */
    hideBorders(): void;
    /**
     * Splice border from savedBorders.
     *
     * @private
     * @param {string} borderId Border id name as string.
     */
    spliceBorder(borderId: string): void;
    /**
     * Check if an border already exists in the savedBorders array, and if true update border in savedBorders.
     *
     * @private
     * @param {object} border Object with `row` and `col`, `start`, `end`, `top` and `bottom`, `id` and
     *                        `border` ({Object} with `color`, `width` and `cornerVisible` property) properties.
     *
     * @returns {boolean}
     */
    checkSavedBorders(border: BorderObject): boolean;
    /**
     * Change borders from settings.
     *
     * @private
     * @param {boolean} [render=true] If `true`, a render is forced after the border model is rebuilt
     * so `#syncViewportSelections` materializes the visible selections. Pass `false` from the ready step
     * at init: the core's first render follows and performs the sync, and rendering here would paint the
     * grid before later-priority plugins (e.g. NestedHeaders) build their state, leaving corrupted header
     * DOM behind (#11031).
     */
    changeBorderSettings(render?: boolean): void;
    /**
     * Checks the settings cohesion. The properties such like "left"/"right" are supported only
     * in the LTR mode and the "left"/"right" options can not be used together with "start"/"end" properties.
     *
     * @private
     * @param {object[]} customBorders The user defined custom border objects array.
     */
    checkSettingsCohesion(customBorders: CustomBorderConfig[]): void;
    /**
     * Destroys the plugin instance.
     */
    destroy(): void;
}
