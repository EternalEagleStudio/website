import { BasePlugin } from '../base';
export declare const PLUGIN_KEY = "manualRowMove";
export declare const PLUGIN_PRIORITY = 140;
/**
 * @plugin ManualRowMove
 * @class ManualRowMove
 *
 * @description
 * This plugin allows to change rows order.
 *
 * API:
 * - `moveRow` - move single row to the new position.
 * - `moveRows` - move many rows (as an array of indexes) to the new position.
 * - `dragRow` - drag single row to the new position.
 * - `dragRows` - drag many rows (as an array of indexes) to the new position.
 *
 * [Documentation](@/guides/rows/row-moving/row-moving.md) explain differences between drag and move actions. Please keep in mind that if you want apply visual changes,
 * you have to call manually the `render` method on the instance of Handsontable.
 *
 * The plugin creates additional components to make moving possibly using user interface:
 * - backlight - highlight of selected rows.
 * - guideline - line which shows where rows has been moved.
 *
 * @class ManualRowMove
 * @plugin ManualRowMove
 */
export declare class ManualRowMove extends BasePlugin {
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
     * Returns the list of settings keys observed by the plugin for configuration changes.
     */
    static get SETTING_KEYS(): string[];
    /**
     * Checks if the plugin is enabled in the handsontable settings. This method is executed in {@link Hooks#beforeInit}
     * hook and if it returns `true` then the {@link ManualRowMove#enablePlugin} method is called.
     * When {@link Options#dataProvider} is a complete server-backed configuration, the DataProvider plugin blocks this plugin from enabling.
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
     *  - [`manualRowMove`](@/api/options.md#manualrowmove)
     */
    updatePlugin(): void;
    /**
     * Disables the plugin functionality for this Handsontable instance.
     */
    disablePlugin(): void;
    /**
     * Moves a single row.
     *
     * To see the outcome, rerender your grid by calling [`render()`](@/api/core.md#render).
     *
     * @param {number} row Visual row index to be moved.
     * @param {number} finalIndex Visual row index, being a start index for the moved rows. Points to where the elements will be placed after the moving action.
     * To check the visualization of the final index, please take a look at [documentation](@/guides/rows/row-moving/row-moving.md#drag-and-move-actions-of-manualrowmove-plugin).
     * @fires Hooks#beforeRowMove
     * @fires Hooks#afterRowMove
     * @returns {boolean}
     */
    moveRow(row: number, finalIndex: number): boolean;
    /**
     * Moves multiple rows.
     *
     * To see the outcome, rerender your grid by calling [`render()`](@/api/core.md#render).
     *
     * @param {Array} rows Array of visual row indexes to be moved.
     * @param {number} finalIndex Visual row index, being a start index for the moved rows. Points to where the elements will be placed after the moving action.
     * To check the visualization of the final index, please take a look at [documentation](@/guides/rows/row-moving/row-moving.md#drag-and-move-actions-of-manualrowmove-plugin).
     * @fires Hooks#beforeRowMove
     * @fires Hooks#afterRowMove
     * @returns {boolean}
     */
    moveRows(rows: number[], finalIndex: number): boolean;
    /**
     * Drag a single row to drop index position.
     *
     * @param {number} row Visual row index to be dragged.
     * @param {number} dropIndex Visual row index, being a drop index for the moved rows. Points to where we are going to drop the moved elements.
     * To check visualization of drop index please take a look at [documentation](@/guides/rows/row-moving/row-moving.md#drag-and-move-actions-of-manualrowmove-plugin).
     * @fires Hooks#beforeRowMove
     * @fires Hooks#afterRowMove
     * @returns {boolean}
     */
    dragRow(row: number, dropIndex: number): boolean;
    /**
     * Drag multiple rows to drop index position.
     *
     * @param {Array} rows Array of visual row indexes to be dragged.
     * @param {number} dropIndex Visual row index, being a drop index for the moved rows. Points to where we are going to drop the moved elements.
     * To check visualization of drop index please take a look at [documentation](@/guides/rows/row-moving/row-moving.md#drag-and-move-actions-of-manualrowmove-plugin).
     * @fires Hooks#beforeRowMove
     * @fires Hooks#afterRowMove
     * @returns {boolean}
     */
    dragRows(rows: number[], dropIndex: number): boolean;
    /**
     * Indicates if it's possible to move rows to the desired position. Some of the actions aren't possible, i.e. You can’t move more than one element to the last position.
     *
     * @param {Array} movedRows Array of visual row indexes to be moved.
     * @param {number} finalIndex Visual row index, being a start index for the moved rows. Points to where the elements will be placed after the moving action.
     * To check the visualization of the final index, please take a look at [documentation](@/guides/rows/row-moving/row-moving.md#drag-and-move-actions-of-manualrowmove-plugin).
     * @returns {boolean}
     */
    isMovePossible(movedRows: number[], finalIndex: number): boolean;
    /**
     * Indicates if order of rows was changed.
     *
     * @private
     * @param {Array} movedRows Array of visual row indexes to be moved.
     * @param {number} finalIndex Visual row index, being a start index for the moved rows. Points to where the elements will be placed after the moving action.
     * To check the visualization of the final index, please take a look at [documentation](@/guides/rows/row-moving/row-moving.md#drag-and-move-actions-of-manualrowmove-plugin).
     * @returns {boolean}
     */
    isRowOrderChanged(movedRows: number[], finalIndex: number): boolean;
    /**
     * Count the final row index from the drop index.
     *
     * @private
     * @param {Array} movedRows Array of visual row indexes to be moved.
     * @param {number} dropIndex Visual row index, being a drop index for the moved rows.
     * @returns {number} Visual row index, being a start index for the moved rows.
     */
    countFinalIndex(movedRows: number[], dropIndex: number): number;
    /**
     * Gets the drop index for a pointer in the lower half of a row.
     *
     * A gap between two visible rows has two drop indexes when hidden rows sit in it: the lower half of the row above
     * (it points at the first hidden row) and the upper half of the row below (it points at the visible row). The first
     * one would land the moved rows in front of the hidden block and the second one after it. Stepping over the hidden
     * rows gives both the same drop index.
     *
     * The index stays right after the hovered row, in front of the hidden rows, when there is no visible row to step
     * to (the hidden rows run to the end of the grid), and so the drop never leaves the place the guideline shows, in
     * three more cases. A step that would cross into or out of a fixed-rows band. The NestedRows plugin, which reads the
     * parent of the row at the drop index, so a step over hidden rows could make the moved row a child of a hidden row.
     * A step that would put the moved rows inside a merged cell: the visible row after the hidden ones is not the
     * first row of its merge, so the rows would land between the merged rows and split the merge.
     *
     * @private
     * @param {number} hoveredRow Visual row index of the row the pointer is on.
     * @returns {number} Visual row index of the first visible row after the hovered one, or `hoveredRow + 1` when the
     * step is skipped (hidden rows at the end of the grid, a fixed-band edge, NestedRows, or a merged cell).
     */
    getLowerHalfDropIndex(hoveredRow: number): number;
    /**
     * Checks if the provided row is a part of a merged cell, but not its first row.
     *
     * @private
     * @param {number} row Visual row index to check.
     * @returns {boolean}
     */
    isInsideMergedCell(row: number): boolean;
    /**
     * Gets the sum of the heights of rows in the provided range.
     *
     * @private
     * @param {number} fromRow Visual row index.
     * @param {number} toRow Visual row index.
     * @returns {number}
     */
    getRowsHeight(fromRow: number, toRow: number): number;
    /**
     * Moves rows when the plugin was initialized as an array of row positions.
     *
     * @private
     */
    moveBySettingsOrLoad(): void;
    /**
     * Checks if the provided row is in the fixedRowsTop section.
     *
     * @private
     * @param {number} row Visual row index to check.
     * @returns {boolean}
     */
    isFixedRowTop(row: number): boolean;
    /**
     * Checks if the provided row is in the fixedRowsBottom section.
     *
     * @private
     * @param {number} row Visual row index to check.
     * @returns {boolean}
     */
    isFixedRowBottom(row: number): boolean;
    /**
     * Prepares an array of indexes based on actual selection.
     *
     * @private
     * @returns {Array}
     */
    prepareRowsToMoving(): number[];
    /**
     * Update the UI visual position.
     *
     * @private
     */
    refreshPositions(): void;
    /**
     * Binds the events used by the plugin.
     *
     * @private
     */
    registerEvents(): void;
    /**
     * Unbinds the events used by the plugin.
     *
     * @private
     */
    unregisterEvents(): void;
    /**
     * Builds the plugin's UI.
     *
     * @private
     */
    buildPluginUI(): void;
    /**
     * Destroys the plugin instance.
     */
    destroy(): void;
}
