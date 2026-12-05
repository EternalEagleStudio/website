import { BasePlugin } from '../base';
export interface UndoRedoAction {
    actionType: string;
    /**
     * The source of the outermost operation the step records. An action registered through `done()`
     * carries only what it declares itself.
     */
    source?: string;
    /**
     * The name of every operation the step ran, the outermost one first.
     */
    operations?: string[];
    /**
     * The source of every operation the step ran, in the order of `operations`.
     */
    sources?: Array<string | undefined>;
    [key: string]: unknown;
}
export interface UndoRedoActionResult {
    wasUndone?: boolean;
}
export declare const PLUGIN_KEY = "undoRedo";
export declare const PLUGIN_PRIORITY = 1000;
/**
 * The object form of the `undo` option.
 */
export interface UndoRedoSettings {
    /**
     * The largest number of steps the undo stack keeps: a whole number from `0` up, or `Infinity` (the
     * default). Past it, the oldest step is dropped; `0` keeps none. Any other value is ignored with a
     * warning, and the previous limit stays.
     */
    maxHistory?: number;
}
/**
 * @description
 * The UndoRedo plugin lets you undo and redo certain actions done in the table.
 *
 * The plugin is enabled by default. Each user action – an edit, a paste, a row removal, a sort, a
 * [`batch()`](@/api/core.md#batch) of calls – is recorded as one step. For the list of tracked actions and
 * the known limitations, see [Undo and redo](@/guides/accessories-and-menus/undo-redo/undo-redo.md).
 * @example
 * ```js
 * undo: true
 * ```
 * @class UndoRedo
 * @plugin UndoRedo
 */
export declare class UndoRedo extends BasePlugin {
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
     * Returns whether the plugin handles its own settings keys without a dedicated key list.
     */
    static get SETTING_KEYS(): true;
    /**
     * The list of registered action do undo.
     *
     * @private
     * @type {Array}
     */
    doneActions: unknown[];
    /**
     * The list of registered action do redo.
     *
     * @private
     * @type {Array}
     */
    undoneActions: unknown[];
    /**
     * The flag that determines if new actions should be ignored.
     *
     * @private
     * @type {boolean}
     */
    get ignoreNewActions(): boolean;
    /**
     * Sets the flag that determines if new actions should be ignored.
     *
     * @private
     */
    set ignoreNewActions(value: boolean);
    /**
     * Checks if the plugin is enabled in the handsontable settings. This method is executed in {@link Hooks#beforeInit}
     * hook and if it returns `true` then the {@link UndoRedo#enablePlugin} method is called.
     *
     * @returns {boolean}
     */
    isEnabled(): boolean;
    /**
     * Enables the plugin functionality for this Handsontable instance.
     */
    enablePlugin(): void;
    /**
     * Applies a settings update. Runs for every `updateSettings()` call (`SETTING_KEYS` is `true`), so it
     * must not disable and enable the plugin: `disablePlugin()` clears the history.
     *
     * @param {object} [newSettings] The settings passed to `updateSettings()`.
     */
    updatePlugin(newSettings?: Record<string, unknown>): void;
    /**
     * Disables the plugin functionality for this Handsontable instance.
     */
    disablePlugin(): void;
    /**
     * Registers shortcuts responsible for performing undo/redo.
     *
     * @private
     */
    registerShortcuts(): void;
    /**
     * Unregister shortcuts responsible for performing undo/redo.
     *
     * @private
     */
    unregisterShortcuts(): void;
    /**
     * Stash information about performed actions.
     *
     * Every change made through the grid's API is recorded automatically. Use this method for a change
     * the grid cannot see – for example, state your own code keeps outside the grid – by registering an
     * action that knows how to reverse and replay itself.
     *
     * @example
     * ```js
     * // Register a custom action for state kept outside the grid.
     * function setUnits(units) {
     *   const undoRedo = hot.getPlugin('undoRedo');
     *   const previousUnits = currentUnits;
     *
     *   undoRedo.done(() => ({
     *     actionType: 'units',
     *     undo(instance, callback) {
     *       currentUnits = previousUnits;
     *       instance.render();
     *       callback();
     *     },
     *     redo(instance, callback) {
     *       currentUnits = units;
     *       instance.render();
     *       callback();
     *     },
     *   }), 'units');
     *
     *   currentUnits = units;
     *   hot.render();
     * }
     * ```
     * @fires Hooks#beforeUndoStackChange
     * @fires Hooks#afterUndoStackChange
     * @fires Hooks#beforeRedoStackChange
     * @fires Hooks#afterRedoStackChange
     * @param {Function} wrappedAction The action descriptor wrapped in a closure.
     * @param {string} [source] Source of the action. It is defined just for more general actions (not related to plugins).
     */
    done(wrappedAction: Function, source?: string): void;
    /**
     * Undo the last action performed to the table.
     *
     * @fires Hooks#beforeUndoStackChange
     * @fires Hooks#afterUndoStackChange
     * @fires Hooks#beforeRedoStackChange
     * @fires Hooks#afterRedoStackChange
     * @fires Hooks#beforeUndo
     * @fires Hooks#afterUndo
     */
    undo(): void;
    /**
     * Redo the previous action performed to the table (used to reverse an undo).
     *
     * @fires Hooks#beforeUndoStackChange
     * @fires Hooks#afterUndoStackChange
     * @fires Hooks#beforeRedoStackChange
     * @fires Hooks#afterRedoStackChange
     * @fires Hooks#beforeRedo
     * @fires Hooks#afterRedo
     */
    redo(): void;
    /**
     * Checks if undo action is available. It is not while an action that already changed the grid
     * waits for an asynchronous validator: the grid then holds half of a step no recorded state
     * describes.
     *
     * @returns {boolean} Return `true` if undo can be performed, `false` otherwise.
     */
    isUndoAvailable(): boolean;
    /**
     * Checks if redo action is available. It is not while an action that already changed the grid
     * waits for an asynchronous validator: the grid then holds half of a step no recorded state
     * describes.
     *
     * @returns {boolean} Return `true` if redo can be performed, `false` otherwise.
     */
    isRedoAvailable(): boolean;
    /**
     * Clears undo and redo history.
     */
    clear(): void;
    /**
     * Destroys the plugin instance.
     */
    destroy(): void;
}
