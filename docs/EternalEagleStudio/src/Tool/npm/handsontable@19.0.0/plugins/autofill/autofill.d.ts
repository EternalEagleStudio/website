import type { default as CellRange } from '../../3rdparty/walkontable/src/cell/range';
import { BasePlugin } from '../base';
export declare const PLUGIN_KEY = "autofill";
export declare const PLUGIN_PRIORITY = 20;
/**
 * This plugin provides "drag-down" and "copy-down" functionalities, both operated using the small square in the right
 * bottom of the cell selection.
 *
 * "Drag-down" expands the value of the selected cells to the neighbouring cells when you drag the small
 * square in the corner.
 *
 * "Copy-down" copies the value of the selection into the empty cells below when you double-click the small square.
 * It fills down as long as the column next to the selection has values. It stops at the first gap in that column,
 * and above the first cell that already has a value, so it never overwrites data.
 *
 * @class Autofill
 * @plugin Autofill
 */
export declare class Autofill extends BasePlugin {
    #private;
    /**
     * The key the plugin is registered under: `'autofill'`. Pass it to
     * {@link Core#getPlugin} to get the plugin instance: `hot.getPlugin('autofill')`.
     *
     * The key is not the option name. To turn the plugin on and configure it, use the
     * [`fillHandle`](@/api/options.md#fillhandle) option.
     */
    static get PLUGIN_KEY(): string;
    /**
     * The plugin's priority: `20`. Plugins with a lower priority are enabled first.
     */
    static get PLUGIN_PRIORITY(): number;
    /**
     * Returns the license token of the plugin, its display name, where it is checked, and the tokens it
     * requires.
     */
    static get LICENSE(): import("../../utils/licenseCapabilities").PluginLicense;
    /**
     * The options that update the plugin when you pass them to {@link Core#updateSettings}:
     * `['fillHandle']`.
     */
    static get SETTING_KEYS(): string[];
    /**
     * The default values of the [`fillHandle`](@/api/options.md#fillhandle) object form:
     * `{ direction: undefined, autoInsertRow: true }`.
     *
     * They fill in each property the option value leaves out (`true`, `'vertical'`, `'horizontal'`, or an
     * object):
     * - `direction: undefined`: autofill works in both directions.
     * - `autoInsertRow: true`: dragging the fill handle below the last row adds new rows.
     *   `direction: 'horizontal'` turns it off.
     *
     * If you don't set `fillHandle` at all, the grid's default (`{ autoInsertRow: false }`) goes through
     * the same merge, so autofill still works in both directions, but no rows are added.
     *
     * @example
     * ```js
     * // vertical autofill only; `autoInsertRow` keeps its default, `true`
     * fillHandle: { direction: 'vertical' },
     * ```
     */
    static get DEFAULT_SETTINGS(): {
        direction: string | undefined;
        autoInsertRow: boolean;
    };
    /**
     * Returns validator functions for each plugin setting to verify their values are valid before applying them.
     */
    static get SETTINGS_VALIDATORS(): {
        direction: (value: unknown) => boolean;
        autoInsertRow: (value: unknown) => value is boolean;
    };
    /**
     * Specifies if adding new row started.
     *
     * @private
     * @type {boolean}
     */
    addingStarted: boolean;
    /**
     * Specifies if there was mouse down on the cell corner.
     *
     * @private
     * @type {boolean}
     */
    mouseDownOnCellCorner: boolean;
    /**
     * Specifies if mouse was dragged outside Handsontable.
     *
     * @private
     * @type {boolean}
     */
    mouseDragOutside: boolean;
    /**
     * Specifies how many cell levels were dragged using the handle.
     *
     * @private
     * @type {number}
     */
    handleDraggedCells: number;
    /**
     * Specifies allowed directions of drag (`'horizontal'` or '`vertical`').
     *
     * @private
     * @type {string[]}
     */
    directions: string[];
    /**
     * Specifies if can insert new rows if needed.
     *
     * @private
     * @type {boolean}
     */
    autoInsertRow: boolean;
    /**
     * Checks if the plugin is enabled in the Handsontable settings.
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
     *  - `autofill`
     *  - [`fillHandle`](@/api/options.md#fillhandle)
     */
    updatePlugin(): void;
    /**
     * Disables the plugin functionality for this Handsontable instance.
     */
    disablePlugin(): void;
    /**
     * Applies new settings, marking the call so the plugin toggles it causes leave the render to
     * `updateSettings()`.
     *
     * @param {object} newSettings New set of settings passed to the `updateSettings()` method.
     */
    onUpdateSettings(newSettings: Record<string, unknown>): void;
    /**
     * Gets selection data.
     *
     * @private
     * @param {boolean} [useSource=false] If `true`, returns copyable source data instead of copyable data.
     * @returns {object[]} Ranges Array of objects with properties `startRow`, `startCol`, `endRow` and `endCol`.
     */
    getSelectionData(useSource?: boolean): unknown[][];
    /**
     * Try to apply fill values to the area in fill border, omitting the selection border.
     *
     * @private
     * @returns {boolean} Reports if fill was applied.
     *
     * @fires Hooks#modifyAutofillRange
     * @fires Hooks#beforeAutofill
     * @fires Hooks#afterAutofill
     */
    fillIn(): boolean;
    /**
     * Add new row.
     *
     * @private
     */
    addRow(): void;
    /**
     * Add new rows if they are needed to continue auto-filling values.
     *
     * @private
     */
    addNewRowIfNeeded(): void;
    /**
     * Get index of last adjacent filled in row – the last row a double-click on the fill handle fills.
     * The walk itself is `getCopyDownEndRow()` in `utils.ts`: it follows one guide column (the left
     * neighbor, else the right one), stops above the first row that already holds a value in a selected
     * column, and at the first visible row where the guide column is empty.
     *
     * Cells are read one at a time, as stored values, so a formula counts as a value even when it
     * evaluates to an empty string. A guide cell covered by a merged area reads its area's value, and
     * the guide columns skip columns hidden with `HiddenColumns`, as the walk skips hidden rows.
     *
     * @private
     * @param {Array} cornersOfSelectedCells Indexes of selection corners.
     * @returns {number} Gives number greater than or equal to zero when selection adjacent can be applied.
     *                   Or -1 when selection adjacent can't be applied.
     */
    getIndexOfLastAdjacentFilledInRow(cornersOfSelectedCells: number[]): number;
    /**
     * Adds a selection from the start area to the specific row index.
     *
     * @private
     * @param {Array} selectStartArea Selection area from which we start to create more comprehensive selection.
     * @param {number} rowIndex The row index into the selection will be added.
     */
    addSelectionFromStartAreaToSpecificRowIndex(selectStartArea: number[], rowIndex: number): void;
    /**
     * Sets selection based on passed corners.
     *
     * When `sourceRange` is provided, the active cell (`from`) is anchored to the corner
     * of the merged selection that wasn't extended by the autofill drag. This keeps the
     * highlight at its pre-fill position instead of flipping to the top-start corner,
     * matching Google Sheets and Excel behavior.
     *
     * @private
     * @param {Array} cornersOfArea An array witch defines selection.
     * @param {CellRange} [sourceRange] Pre-fill selection range used to preserve the
     *                                  original `from` corner orientation.
     */
    setSelection(cornersOfArea: number[], sourceRange?: CellRange): void;
    /**
     * Try to select cells down to the last row in the left column and then returns if selection was applied.
     *
     * @private
     * @returns {boolean}
     */
    selectAdjacent(): boolean;
    /**
     * Resets selection of dragged area.
     *
     * @private
     */
    resetSelectionOfDraggedArea(): void;
    /**
     * Redraws borders.
     *
     * @private
     * @param {CellCoords} cellCoords `CellCoords` coord object.
     * @param {{rows: number, columns: number}} [cellsPastTable] How many cells the pointer reached past
     * the table's bottom and inline-end edges, counted on top of the cell under it.
     */
    redrawBorders(cellCoords: {
        row: number | null;
        col: number | null;
    }, cellsPastTable?: {
        rows: number;
        columns: number;
    }): void;
    /**
     * Get if mouse was dragged outside.
     *
     * @private
     * @param {MouseEvent} event `mousemove` event properties.
     * @returns {boolean}
     */
    getIfMouseWasDraggedOutside(event: Pick<MouseEvent, 'clientX' | 'clientY'>): boolean;
    /**
     * Bind the events used by the plugin.
     *
     * @private
     */
    registerEvents(): void;
    /**
     * Destroys the plugin instance.
     */
    destroy(): void;
}
