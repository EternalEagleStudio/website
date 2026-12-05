import type { HotInstance } from '../../core/types';
import { BasePlugin } from '../base';
import { CommandExecutor } from '../../utils/menu/commandExecutor';
import { ItemsFactory } from '../../utils/menu/itemsFactory';
import { Menu } from '../../utils/menu/menu';
import type { MenuAnchorRectProvider } from '../../utils/menu/menu';
export type { MenuAnchorRectProvider };
export declare const PLUGIN_KEY = "dropdownMenu";
export declare const PLUGIN_PRIORITY = 230;
/**
 * The keys the plugin reads from the `dropdownMenu` object. `settingsSchema` lists them as the only keys
 * `validateSettings()` accepts there, so a key the plugin starts to read belongs here.
 */
export interface DropdownMenuSettings {
    callback?: Function | null;
    uiContainer?: HTMLElement | null;
    items?: Array<string | Record<string, unknown>> | Record<string, unknown> | null;
}
/**
 * @plugin DropdownMenu
 * @class DropdownMenu
 *
 * @description
 * This plugin creates the Handsontable Dropdown Menu. It allows to create a new column at any place in the grid
 * among [other features](@/guides/accessories-and-menus/context-menu/context-menu.md#context-menu-with-specific-options).
 * Possible values:
 * * `true` (to enable default options),
 * * `false` (to disable completely).
 *
 * or array of any available strings:
 * * `["col_left", "col_right", "remove_col", "---------", "undo", "redo"]`.
 *
 * @example
 * ::: only-for javascript
 * ```js
 * const container = document.getElementById('example');
 * const hot = new Handsontable(container, {
 *   data: data,
 *   colHeaders: true,
 *   // enable dropdown menu
 *   dropdownMenu: true
 * });
 *
 * // or
 * const hot = new Handsontable(container, {
 *   data: data,
 *   colHeaders: true,
 *   // enable and configure dropdown menu
 *   dropdownMenu: ['remove_col', '---------', 'make_read_only', 'alignment']
 * });
 * ```
 * :::
 *
 * ::: only-for react
 * ```jsx
 * <HotTable
 *   data={data}
 *   comments={true}
 *   // enable and configure dropdown menu
 *   dropdownMenu={['remove_col', '---------', 'make_read_only', 'alignment']}
 * />
 * ```
 * :::
 *
 * ::: only-for angular
 * ```ts
 * settings = {
 *   data: data,
 *   comments: true,
 *   // enable and configure dropdown menu
 *   dropdownMenu: ["remove_col", "---------", "make_read_only", "alignment"],
 * };
 * ```
 *
 * ```html
 * <hot-table [settings]="settings"></hot-table>
 * ```
 * :::
 */
export declare class DropdownMenu extends BasePlugin {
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
     * Default menu items order when `dropdownMenu` is enabled by setting the config item to `true`:
     * `'col_left'`, `'col_right'`, `'---------'`, `'remove_col'`, `'---------'`, `'clear_column'`,
     * `'---------'`, `'make_read_only'`, `'---------'`, `'alignment'`.
     *
     * @returns {string[]}
     */
    static get DEFAULT_ITEMS(): string[];
    /**
     * Instance of {@link CommandExecutor}.
     *
     * @private
     * @type {CommandExecutor}
     */
    commandExecutor: CommandExecutor;
    /**
     * Instance of {@link ItemsFactory}.
     *
     * @private
     * @type {ItemsFactory}
     */
    itemsFactory: ItemsFactory | null;
    /**
     * Instance of {@link Menu}.
     *
     * @private
     * @type {Menu}
     */
    menu: Menu | null;
    /**
     * Initializes the plugin and registers the column header hook needed to inject the dropdown button.
     */
    constructor(hotInstance: HotInstance);
    /**
     * Checks if the plugin is enabled in the handsontable settings. This method is executed in {@link Hooks#beforeInit}
     * hook and if it returns `true` then the {@link DropdownMenu#enablePlugin} method is called.
     *
     * @returns {boolean}
     */
    isEnabled(): boolean;
    /**
     * Enables the plugin functionality for this Handsontable instance.
     *
     * @fires Hooks#afterDropdownMenuDefaultOptions
     * @fires Hooks#beforeDropdownMenuSetItems
     */
    enablePlugin(): void;
    /**
     * Prepares available dropdown menu's items list and registers them in commandExecutor.
     *
     * Rebuilt on every open, matching {@link ContextMenu#prepareMenuItems}. Building it once, when
     * the plugin is enabled, left the list frozen at that moment: a plugin enabled later through
     * `updateSettings` never reached the menu, and one disabled later kept entries that still ran.
     *
     * @private
     * @param {boolean} [reportUnresolvedKeys=true] Whether a key that names no available item is reported.
     * @fires Hooks#afterDropdownMenuDefaultOptions
     * @fires Hooks#beforeDropdownMenuSetItems
     */
    prepareMenuItems(reportUnresolvedKeys?: boolean): void;
    /**
     * Updates the plugin's state.
     *
     * This method is executed when [`updateSettings()`](@/api/core.md#updatesettings) is invoked with any of the following configuration options:
     *  - [`dropdownMenu`](@/api/options.md#dropdownmenu)
     */
    updatePlugin(): void;
    /**
     * Disables the plugin functionality for this Handsontable instance.
     */
    disablePlugin(): void;
    /**
     * Register shortcuts responsible for toggling dropdown menu.
     *
     * @private
     */
    registerShortcuts(): void;
    /**
     * Unregister shortcuts responsible for toggling dropdown menu.
     *
     * @private
     */
    unregisterShortcuts(): void;
    /**
     * Registers the DOM listeners.
     *
     * @private
     */
    registerEvents(): void;
    /**
     * Opens the menu and positions it based on the passed coordinates.
     *
     * @param {{ top: number, left: number }|Event} position An object with `top` and `left` properties
     * (coordinates relative to the browser viewport, without scroll offsets), or a native browser
     * `Event` instance (e.g., a `MouseEvent`).
     * @param {{ above: number, below: number, left: number, right: number }} offset An object that applies
     * an offset to the menu position.
     * @param {Function} [anchorRectProvider] Returns the current anchor rectangle for
     * scroll-follow repositioning, or `null` when the anchor is no longer rendered.
     * @fires Hooks#beforeDropdownMenuShow
     * @fires Hooks#afterDropdownMenuShow
     * @fires Hooks#afterDropdownMenuDefaultOptions
     * @fires Hooks#beforeDropdownMenuSetItems
     * @example
     * ```js
     * const menu = hot.getPlugin('dropdownMenu');
     *
     * hot.selectCell(0, 0);
     * menu.open({ top: 50, left: 50 });
     * ```
     */
    open(position: Record<string, number> | Event, offset?: Record<string, number>, anchorRectProvider?: MenuAnchorRectProvider): void;
    /**
     * Closes dropdown menu.
     */
    close(): void;
    /**
     * Executes context menu command.
     *
     * The `executeCommand()` method works only for selected cells.
     *
     * When no cells are selected, `executeCommand()` doesn't do anything.
     *
     * You can execute the predefined commands that the default `dropdownMenu` items register:
     *  * `'col_left'` - Insert column left
     *  * `'col_right'` - Insert column right
     *  * `'clear_column'` - Clear selected column (works only for selected columns, for example after `selectColumns()`)
     *  * `'remove_col'` - Remove column
     *  * `'make_read_only'` - Make cell read only
     *  * `'alignment:left'` - Alignment to the left
     *  * `'alignment:top'` - Alignment to the top
     *  * `'alignment:right'` - Alignment to the right
     *  * `'alignment:bottom'` - Alignment to the bottom
     *  * `'alignment:middle'` - Alignment to the middle
     *  * `'alignment:center'` - Alignment to the center (justify).
     *
     * Any other predefined command, such as `'undo'` or `'redo'`, works only when you list it in
     * the [`dropdownMenu`](@/api/options.md#dropdownmenu) option. Running a command that the menu doesn't register
     * throws an error.
     *
     * Or you can execute command registered in settings where `key` is your command name.
     *
     * @param {string} commandName Command name to execute.
     * @param {*} params Additional parameters passed to the command executor.
     * @fires Hooks#afterDropdownMenuDefaultOptions
     * @fires Hooks#beforeDropdownMenuSetItems
     */
    executeCommand(commandName: string, ...params: unknown[]): void;
    /**
     * Turns on / off listening on dropdown menu.
     *
     * @private
     * @param {boolean} listen Turn on listening when value is set to true, otherwise turn it off.
     */
    setListening(listen?: boolean): void;
    /**
     * Destroys the plugin instance.
     */
    destroy(): void;
}
