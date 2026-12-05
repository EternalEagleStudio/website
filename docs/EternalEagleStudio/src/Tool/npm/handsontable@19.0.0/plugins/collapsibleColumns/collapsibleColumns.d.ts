import { BasePlugin } from '../base';
import type { NestedHeaders } from '../nestedHeaders/nestedHeaders';
import type StateManager from '../nestedHeaders/stateManager';
export declare const PLUGIN_KEY = "collapsibleColumns";
export declare const PLUGIN_PRIORITY = 290;
/**
 * The collapsed header groups of one dataset, as `CollapsibleColumns#_exportViewState()` returns them.
 * The columns they hide are not part of it: the import derives them from the groups.
 */
export interface CollapsedColumnsViewState {
    groups: Array<{
        headerLevel: number;
        authoredColumnIndex: number;
    }>;
}
/**
 * @plugin CollapsibleColumns
 * @class CollapsibleColumns
 *
 * @description
 * The _CollapsibleColumns_ plugin allows collapsing of columns, covered by a header with the `colspan` property defined.
 *
 * Clicking the "collapse/expand" button collapses (or expands) all "child" headers except the first one.
 *
 * Setting the {@link Options#collapsiblecolumns} property to `true` will display a "collapse/expand" button in every header
 * with a defined `colspan` property.
 *
 * To limit this functionality to a smaller group of headers, define the `collapsibleColumns` property as an array
 * of objects, as in the example below.
 *
 * Read more:
 * - [Guides: Column groups](@/guides/columns/column-groups/column-groups.md#collapsible-headers)
 * - [Setting options: `collapsibleColumns`](@/api/options.md#collapsiblecolumns)
 *
 * @example
 * ::: only-for javascript
 * ```js
 * const container = document.getElementById('example');
 * const hot = new Handsontable(container, {
 *   data: generateDataObj(),
 *   colHeaders: true,
 *   rowHeaders: true,
 *   nestedHeaders: true,
 *   // enable plugin
 *   collapsibleColumns: true,
 * });
 *
 * // or
 * const hot = new Handsontable(container, {
 *   data: generateDataObj(),
 *   colHeaders: true,
 *   rowHeaders: true,
 *   nestedHeaders: true,
 *   // enable and configure which columns can be collapsed
 *   collapsibleColumns: [
 *     {row: -4, col: 1, collapsible: true},
 *     {row: -3, col: 5, collapsible: true}
 *   ],
 * });
 * ```
 * :::
 *
 * ::: only-for react
 * ```jsx
 * <HotTable
 *   data={generateDataObj()}
 *   colHeaders={true}
 *   rowHeaders={true}
 *   nestedHeaders={true}
 *   // enable plugin
 *   collapsibleColumns={true}
 * />
 *
 * // or
 * <HotTable
 *   data={generateDataObj()}
 *   colHeaders={true}
 *   rowHeaders={true}
 *   nestedHeaders={true}
 *   // enable and configure which columns can be collapsed
 *   collapsibleColumns={[
 *     {row: -4, col: 1, collapsible: true},
 *     {row: -3, col: 5, collapsible: true}
 *   ]}
 * />
 * ```
 * :::
 *
 * ::: only-for angular
 * ```ts
 * // Enable the collapsibleColumns plugin
 * settings = {
 *   data: generateDataObj(),
 *   colHeaders: true,
 *   rowHeaders: true,
 *   nestedHeaders: true,
 *   // enable plugin
 *   collapsibleColumns: true,
 * };
 *
 * // Or enable and configure specific collapsible columns
 * settings = {
 *   data: generateDataObj(),
 *   colHeaders: true,
 *   rowHeaders: true,
 *   nestedHeaders: true,
 *   // enable and configure which columns can be collapsed
 *   collapsibleColumns: [
 *     { row: -4, col: 1, collapsible: true },
 *     { row: -3, col: 5, collapsible: true },
 *   ],
 * };
 * ```
 *
 * ```html
 * <hot-table [settings]="settings"></hot-table>
 * ```
 * :::
 */
export declare class CollapsibleColumns extends BasePlugin {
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
     * Returns the list of plugin dependencies required before this plugin can be initialized.
     */
    static get PLUGIN_DEPS(): string[];
    /**
     * Returns the license token of the plugin, its display name, where it is checked, and the tokens it
     * requires.
     */
    static get LICENSE(): import("../../utils/licenseCapabilities").PluginLicense;
    /**
     * Returns the setting keys that trigger a plugin update when changed via `updateSettings`.
     */
    static get SETTING_KEYS(): string[];
    /**
     * Cached reference to the NestedHeaders plugin.
     *
     * @private
     * @type {NestedHeaders}
     */
    nestedHeadersPlugin: NestedHeaders | null;
    /**
     * The NestedHeaders plugin StateManager instance.
     *
     * @private
     * @type {StateManager}
     */
    headerStateManager: StateManager | null;
    /**
     * Checks if the plugin is enabled in the handsontable settings. This method is executed in {@link Hooks#beforeInit}
     * hook and if it returns `true` then the {@link CollapsibleColumns#enablePlugin} method is called.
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
     *   - [`collapsibleColumns`](@/api/options.md#collapsiblecolumns)
     *   - [`nestedHeaders`](@/api/options.md#nestedheaders)
     *
     * The update runs in the plugin's ready step, once the call returns and the data is loaded.
     */
    updatePlugin(): void;
    /**
     * Marks the collapsible headers and hides the `visibleWhen` columns, against the header tree NestedHeaders
     * (priority 280) built in its own ready step just before this one. Core runs it once after each enable or
     * update, when the data is loaded. The step that follows an enable also warns when no `nestedHeaders`
     * setting is in force, which is read here rather than in `enablePlugin()` because a sheet's own setting
     * under SheetsBar is applied after the grid-level enable.
     *
     * @private
     */
    onGridReady(): void;
    /**
     * Disables the plugin functionality for this Handsontable instance.
     */
    disablePlugin(): void;
    /**
     * Register shortcuts responsible for toggling collapsible columns.
     *
     * @private
     */
    registerShortcuts(): void;
    /**
     * Unregister shortcuts responsible for toggling collapsible columns.
     *
     * @private
     */
    unregisterShortcuts(): void;
    /**
     * Clears the expand/collapse buttons. The buttons live in the header rows the table drew last, so
     * those rows are walked, not the levels the settings declare: an update that turns the plugin off
     * together with a deeper `nestedHeaders` disables it while the table still shows the previous levels.
     *
     * @private
     */
    clearButtons(): void;
    /**
     * Expands section at the provided coords. `coords.col` may be any column the group's header spans,
     * not only its first (anchor) column - it resolves to the owning collapsible group.
     *
     * @param {object} coords Contains coordinates information. (`coords.row`, `coords.col`).
     */
    expandSection(coords: {
        row: number;
        col: number;
    }): void;
    /**
     * Collapses section at the provided coords. `coords.col` may be any column the group's header spans,
     * not only its first (anchor) column - it resolves to the owning collapsible group.
     *
     * @param {object} coords Contains coordinates information. (`coords.row`, `coords.col`).
     */
    collapseSection(coords: {
        row: number;
        col: number;
    }): void;
    /**
     * Collapses or expand all collapsible sections, depending on the action parameter.
     *
     * @param {string} action 'collapse' or 'expand'.
     */
    toggleAllCollapsibleSections(action: 'collapse' | 'expand'): void;
    /**
     * Collapses all collapsible sections.
     */
    collapseAll(): void;
    /**
     * Expands all collapsible sections.
     */
    expandAll(): void;
    /**
     * Collapses/Expands a section.
     *
     * @param {Array} coords Array of coords - section coordinates.
     * @param {string} [action] Action definition ('collapse' or 'expand').
     * @fires Hooks#beforeColumnCollapse
     * @fires Hooks#beforeColumnExpand
     * @fires Hooks#afterColumnCollapse
     * @fires Hooks#afterColumnExpand
     */
    toggleCollapsibleSection(coords: {
        row: number;
        col: number;
    }[], action?: 'collapse' | 'expand'): void;
    /**
     * Returns the collapsed header groups, for UndoRedo. The columns they hide are restored with the
     * rest of the index maps. When the groups did not change since the previous capture, the previous
     * state itself is returned.
     *
     * @private
     * @param {*} previous The value the previous capture returned.
     * @returns {object|undefined}
     */
    captureState(previous: unknown): unknown;
    /**
     * A group is recorded by its header position, and the columns a collapse hides are in this plugin's
     * hiding maps, which the UndoRedo check of a `columns` settings update reads column by column. So the
     * groups themselves never make a step unsafe to undo.
     *
     * @private
     * @returns {number[]}
     */
    getStateColumns(): readonly number[];
    /**
     * Collapses exactly the header groups a `captureState()` call recorded, and makes this plugin's
     * hiding map hold the columns those collapses hide. Hook-silent: the collapse hooks fired when the
     * user acted. Groups recorded under another `nestedHeaders` configuration are not put back: they
     * would collapse whatever group of the new one sits at the same position.
     *
     * @private
     * @param {*} state The recorded state.
     */
    restoreState(state: unknown): void;
    /**
     * Returns the collapsed header groups, for the sheets bar to keep with a sheet the user leaves: a data
     * load rebuilds the header state with every group expanded. `null` while the plugin is off.
     *
     * @private
     * @returns {object|null}
     */
    _exportViewState(): CollapsedColumnsViewState | null;
    /**
     * Collapses exactly the groups {@link CollapsibleColumns#_exportViewState} returned, or expands every
     * group for `null`. Like {@link CollapsibleColumns#restoreState}, it writes this plugin's hiding map
     * too, with the columns those collapses hide in the column order and group membership the grid has now,
     * which can differ from the ones the groups were captured under. Unlike it, it does not check the
     * header config version. Hook-silent: the sheets bar calls it on a switch, and the user collapsed those
     * groups on that sheet before.
     *
     * @private
     * @param {object|null} state The collapsed groups.
     */
    _importViewState(state: CollapsedColumnsViewState | null): void;
    /**
     * Gets an array of physical indexes of collapsed columns.
     *
     * @private
     * @returns {number[]}
     */
    getCollapsedColumns(): number[];
    /**
     * Destroys the plugin instance.
     */
    destroy(): void;
}
