import type { HotInstance } from '../../core/types';
import type { HookCallback } from '../../core/hooks/bucket';
import type { Events } from '../../core/settings';
import type { PluginLicense } from '../../utils/licenseCapabilities/types';
import EventManager from '../../eventManager';
export declare const defaultMainSettingSymbol: unique symbol;
export declare const PLUGIN_KEY = "base";
/**
 * What UndoRedo tells a plugin's `restoreState()` about the step it restores.
 */
export interface PluginRestoreContext {
    /**
     * The plugin's state on the other side of the step: after it for an undo, before it for a redo.
     */
    other?: unknown;
    /**
     * `'undo'` or `'redo'`.
     */
    direction?: 'undo' | 'redo';
    /**
     * `true` when the restore replayed row or column insertions or removals first. The grid's live state
     * is then numbered like the restored side, not like `other`, so the two cannot be compared without
     * `toRestoredIndex`.
     */
    reordered?: boolean;
    /**
     * Given with `reordered`: maps a physical index `other` records to the grid the restore leaves behind,
     * through the rows and columns the step inserted or removed. Answers `null` for a row or column that
     * does not exist there.
     */
    toRestoredIndex?: (physicalIndex: number, axis: 'row' | 'column') => number | null;
}
/**
 * Runs the init sequence of one grid's plugins. Core calls it once, while `beforeInit` is dispatched,
 * with the plugins in `PLUGIN_PRIORITY` order: every plugin's `init()`, one error for all missing
 * dependencies, then one `afterPluginsInitialized`, during which each enabled plugin is enabled once, in
 * the same order. The state lives in this call, so grids built side by side cannot share it.
 *
 * @param {HotInstance} hot The Handsontable instance the plugins belong to.
 * @param {BasePlugin[]} allPlugins The grid's plugins, in priority order.
 */
export declare function initializePlugins(hot: HotInstance, allPlugins: BasePlugin[]): void;
/**
 * @util
 * @property {Core} hot Handsontable instance.
 */
export declare class BasePlugin {
    #private;
    /**
     * Reference to the Handsontable instance this plugin belongs to.
     */
    hot: HotInstance;
    /**
     * Translation helper object provided by the i18n system, if available.
     */
    t?: Record<string, Function>;
    /**
     * Reference to the plugin's own class constructor, used for static property access at runtime.
     */
    ['constructor']: typeof BasePlugin;
    /**
     * Returns `true` if the plugin should be active based on current Handsontable settings. Defined by each subclass.
     */
    isEnabled?(): boolean;
    /**
     * Returns the plugin key used to identify and look up this plugin in Handsontable settings and the plugin registry.
     */
    static get PLUGIN_KEY(): string;
    /**
     * The SETTING_KEYS getter defines the keys that, when present in the config object, trigger the plugin update
     * after the updateSettings calls.
     * - When it returns true, the plugin updates after all updateSettings calls, regardless of the contents of the
     * config object.
     * - When it returns false, the plugin never updates on updateSettings calls.
     *
     * @returns {string[] | boolean}
     */
    static get SETTING_KEYS(): string[] | boolean;
    /**
     * The DEFAULT_SETTINGS getter defines the plugin default settings.
     *
     * @returns {object}
     */
    static get DEFAULT_SETTINGS(): Record<string | symbol, unknown>;
    /**
     * Validators for plugin settings.
     *
     * @type {Function|object|null}
     */
    static get SETTINGS_VALIDATORS(): ((value: unknown) => boolean) | Record<string, (value: unknown) => boolean> | null;
    /**
     * Optional list of plugin dependencies in the format 'type:ModuleName'.
     *
     * @type {string[] | undefined}
     */
    static PLUGIN_DEPS?: string[];
    /**
     * The license token of the plugin, generated from its `feature.json`. Only a plugin a license key can name
     * has one; a plugin without it is never checked against the key.
     *
     * @type {PluginLicense | undefined}
     */
    static LICENSE?: PluginLicense;
    /**
     * The instance of the EventManager class.
     *
     * @type {EventManager}
     */
    eventManager: EventManager;
    /**
     * @type {string}
     */
    pluginName: string | null;
    /**
     * @type {Function[]}
     */
    pluginsInitializedCallbacks: (() => void)[];
    /**
     * @type {boolean}
     */
    isPluginsReady: boolean;
    /**
     * @type {boolean}
     */
    enabled: boolean;
    /**
     * @type {boolean}
     */
    initialized: boolean;
    /**
     * @param {object} hotInstance Handsontable instance.
     */
    constructor(hotInstance: HotInstance);
    /**
     * Initializes the plugin by resolving its name and applying its settings. Core calls it once per grid,
     * from `initializePlugins()`, which also checks the plugin's `PLUGIN_DEPS`.
     */
    init(): void;
    /**
     * Enables the plugin when its turn in the grid's init sequence comes (see `initializePlugins()`), if
     * its settings ask for it and no hard conflict blocks it. A plugin another plugin enabled directly
     * before its turn is not enabled again.
     *
     * @private
     */
    onInitEnableTurn(): void;
    /**
     * Whether this plugin is blocked by a registered hard conflict (another top-level setting is truthy; for example
     * nestedRows blocks pagination, or manualRowMove blocks dataProvider). Emits a console warning when blocked.
     *
     * @returns {boolean} true if the plugin must not enable.
     */
    isHardConflictBlocked(): boolean;
    /**
     * Whether the license key of the grid leaves this plugin out, so it must stay off. Only a plugin with
     * `gate: 'enable'` in its `LICENSE` is checked here, and only on the root grid; the plugin is reported
     * for the license message when it is blocked. The setting is never rewritten.
     *
     * @private
     * @returns {boolean} `true` if the plugin must not enable.
     */
    isLicenseBlocked(): boolean;
    /**
     * Enable plugin for this Handsontable instance.
     */
    enablePlugin(): void;
    /**
     * Disable plugin for this Handsontable instance.
     */
    disablePlugin(): void;
    /**
     * Gets the plugin settings. If there is no setting under the provided key, it returns the default setting
     * provided by the DEFAULT_SETTINGS static property of the class.
     *
     * @param {string} [settingName] The setting name. If the setting name is not provided, it returns
     * the whole plugin's settings object.
     * @returns {T}
     */
    getSetting<T = unknown>(settingName?: string): T;
    /**
     * Returns the value every key of the plugin's object setting takes when an object leaves it out, or `null`
     * when the plugin does not merge an object setting into the previous one. An object sent through
     * `updateSettings()` sets the keys it names and keeps the others, so a caller that switches the grid between
     * data sets sends each set's object over these values: a key that object leaves out then takes the default,
     * not the value an earlier object set. The default here covers a plugin with an object of `SETTINGS_VALIDATORS`: each validated key with a
     * `DEFAULT_SETTINGS` value its validator accepts. A plugin that merges its object in its own way overrides it.
     * Internal; not public API.
     *
     * @private
     * @returns {object|null}
     */
    _getObjectSettingDefaults(): Record<string, unknown> | null;
    /**
     * Update plugin settings.
     *
     * @param {*} newSettings New settings.
     * @returns {object} Updated settings object.
     */
    updatePluginSettings(newSettings: unknown): unknown;
    /**
     * Add listener to plugin hooks system.
     *
     * @param {string} name The hook name.
     * @param {Function} callback The listener function to add.
     * @param {number} [orderIndex] Order index of the callback.
     *                              If > 0, the callback will be added after the others, for example, with an index of 1, the callback will be added before the ones with an index of 2, 3, etc., but after the ones with an index of 0 and lower.
     *                              If < 0, the callback will be added before the others, for example, with an index of -1, the callback will be added after the ones with an index of -2, -3, etc., but before the ones with an index of 0 and higher.
     *                              If 0 or no order index is provided, the callback will be added between the "negative" and "positive" indexes.
     */
    addHook<K extends keyof Events>(name: K, callback: Events[K], orderIndex?: number): void;
    /**
     * Registers a hook listener under a known hook name, accepting any explicitly-annotated callback
     * (see the overload-ladder description on `HotInstance` in `core/types.ts`).
     */
    addHook<K extends keyof Events>(name: K, callback: HookCallback, orderIndex?: number): void;
    /**
     * Registers a hook listener under a dynamically-named hook.
     */
    addHook(name: string, callback: HookCallback, orderIndex?: number): void;
    /**
     * Remove all hooks listeners by hook name.
     *
     * @param {string} name The hook name.
     */
    removeHooks(name: string): void;
    /**
     * Clear all hooks.
     */
    clearHooks(): void;
    /**
     * Register function which will be immediately called after all plugins initialized.
     *
     * @param {Function} callback The listener function to add.
     */
    callOnPluginsReady(callback: () => void): void;
    /**
     * Optional step core's `_applySettingsAndData()` calls once the data the settings describe is loaded,
     * for every enabled plugin that defines it, in plugin priority order (see `isDataWorkDeferred()`).
     *
     * @private
     */
    onDataReady?(): void;
    /**
     * Optional ready step: the part of enabling or updating the plugin that reads the loaded rows, the
     * view (`hot.view`), the DOM or the editor manager. Core calls it once after every `enablePlugin()` or
     * `updatePlugin()` call that leaves the plugin enabled, as soon as all of these exist, and before the
     * next render: at init after the view is built (before the `init` hook), at the end of
     * `updateSettings()`, `loadData()`, `updateData()` or `alter()` when a hook of theirs made the call, and
     * once a direct call returns. Calls nested in one pass get one step, in
     * plugin priority order, after every plugin of the pass is enabled. `enablePlugin()` and
     * `updatePlugin()` then only configure the plugin (hooks, index maps, settings, own state), so none of
     * them needs to check whether `hot.view` exists. Nothing the step does is journaled by UndoRedo.
     *
     * @private
     */
    onGridReady?(): void;
    /**
     * Runs the plugin's ready step (`onGridReady()`) if the plugin owes one, and clears the debt. Only an
     * enabled plugin owes it: `disablePlugin()` clears it. Core calls it, in plugin priority order. The debt
     * is cleared before the call, so a step that throws is not run again: one that keeps failing would
     * otherwise throw on every later pass.
     *
     * @private
     * @returns {boolean} `true` if the plugin owed the step.
     */
    runOwedReadyStep(): boolean;
    /**
     * Whether the plugin owes its ready step (`onGridReady()`).
     *
     * @private
     * @returns {boolean}
     */
    isReadyStepOwed(): boolean;
    /**
     * Whether the settings this plugin is applying describe data the grid has not loaded yet. Core's
     * `_applySettingsAndData()` applies settings first and loads their data after, the order the grid's
     * own initialization uses, and answers `true` from its settings pass through the load and the
     * held-back meta phase (`afterCellMetaReset` included), dropping only before the `onDataReady()`
     * pass. A plugin whose `enablePlugin()` or `updatePlugin()` reads or writes the loaded rows skips that
     * work while this is `true`, records it with `deferDataWork()` and does it in `onDataReady()` when
     * `takeDeferredDataWork()` answers `true`. Core calls `onDataReady()` once the data is loaded, in plugin
     * priority order, for every enabled plugin that has one. Work that needs the load itself, rather than
     * the loaded rows, waits only while `isDataLoadPending()` answers `true`.
     *
     * @private
     * @returns {boolean}
     */
    isDataWorkDeferred(): boolean;
    /**
     * Whether the data the settings describe is still to be loaded: `true` only while core's
     * `_applySettingsAndData()` applies its settings, before its load. Work that needs that load itself (a
     * check of the incoming data, a sheet the load fills) waits for it while this is `true`, and does the work
     * at once when the settings arrive later in the call (an `afterLoadData` listener), because the load has
     * already run then.
     *
     * @private
     * @returns {boolean}
     */
    isDataLoadPending(): boolean;
    /**
     * Whether the ready step (`onGridReady()`) runs in the grid's init pass: before the `init` hook and the first
     * render, with the renders it asks for held. A step that needs a drawn grid leaves that work to the first
     * render then. Ask this, not whether the view has drawn: a grid built hidden is never drawn, and a step run
     * by a later enable on it is not the init pass.
     *
     * @private
     * @returns {boolean}
     */
    isInitReadyStep(): boolean;
    /**
     * Records that the plugin owes work to core's `onDataReady()` pass, which runs once the data the settings
     * describe is loaded. Nothing is recorded while the grid has no view: core skips that pass on a grid still
     * being built, and the plugin's ready step (`onGridReady()`) does the work there. The record is dropped when
     * the plugin is disabled, and when the call fails before the pass, so it can never run against another
     * call's data.
     *
     * @private
     * @returns {boolean} `true` when the work was recorded.
     */
    deferDataWork(): boolean;
    /**
     * Answers whether the plugin owes work to `onDataReady()` (see `deferDataWork()`), and keeps the record.
     * A listener that runs during the call's load reads it to tell that `onDataReady()` will replace what
     * the load left, without taking the work away from it.
     *
     * @private
     * @returns {boolean}
     */
    hasDeferredDataWork(): boolean;
    /**
     * Answers whether the plugin owes work to `onDataReady()` (see `deferDataWork()`), and clears the record.
     *
     * @private
     * @returns {boolean}
     */
    takeDeferredDataWork(): boolean;
    /**
     * Drops the work the plugin owes to `onDataReady()`. Core calls it when `_applySettingsAndData()` fails
     * before that pass.
     *
     * @private
     */
    dropDeferredDataWork(): void;
    /**
     * On after plugins initialized listener.
     *
     * @private
     */
    onAfterPluginsInitialized(): void;
    /**
     * On update settings listener. Re-applies hard conflict rules when settings change so a plugin that is already
     * enabled disables if a conflicting top-level setting becomes truthy, even when this plugin's SETTING_KEYS do not
     * overlap the updateSettings payload.
     *
     * A call that turns the plugin on refreshes the plugin settings from the merged grid settings before
     * `enablePlugin()`, which reads them, and does not refresh them again before `updatePlugin()`: a second
     * refresh logged every validation warning twice.
     *
     * A call that keeps the plugin on refreshes the plugin settings from the payload's `PLUGIN_KEY` value, an explicit
     * `undefined` included. When the payload does not carry that key (a plugin with `SETTING_KEYS: true`, or one
     * listing foreign keys), the refresh reads the merged grid settings instead, so the stored setting is reset to
     * the value declared for the grid, not kept as the plugin holds it now. Two consequences follow for such a
     * plugin: a setting it changed at runtime through `updatePluginSettings()` is replaced by the declared value on
     * every update that reaches it, and an invalid declared value logs its `SETTINGS_VALIDATORS` warning again on
     * each of those updates.
     *
     * @private
     * @param {object} newSettings New set of settings passed to the updateSettings method.
     */
    onUpdateSettings(newSettings: Record<string, unknown>): void;
    /**
     * Updates the plugin to use the latest options you have specified.
     *
     * @private
     */
    updatePlugin(newSettings?: Record<string, unknown>): void;
    /**
     * Runs one of the plugin's mutations as an operation, so everything it changes is recorded as a
     * single user action (one undo step). Nested inside another operation, it joins it.
     *
     * @private
     * @param {string} name The operation name. It becomes the undo step's `actionType` when the
     * operation is the outermost one.
     * @param {Function} callback The mutation.
     * @param {object} [details] Public details of the action, handed to the undo hooks as fields of the undo step.
     * @param {string} [source] The operation source. Defaults to `<PluginName>.<name>`.
     * @returns {*} The value the callback returns.
     */
    runOperation<T>(name: string, callback: () => T, details?: Record<string, unknown>, source?: string): T;
    /**
     * Returns the part of the plugin's state that lives outside its index maps and must be put back
     * when an action is undone or redone (the index maps are captured by UndoRedo itself). A plugin
     * without such state does not implement the method.
     *
     * The capture runs after every user action, so it must be cheap when nothing changed: return
     * `previous` itself – the value this method returned last time – when the state did not change
     * since then. Snapshots are shared between undo steps and must never be mutated afterwards.
     *
     * @private
     * @param {*} previous The value the previous capture returned, or `undefined`.
     * @returns {*} The captured state.
     */
    captureState?(previous: unknown): unknown;
    /**
     * Puts back a state returned by `captureState()`. It runs while UndoRedo restores a snapshot, with
     * rendering and index recalculation suspended and after the index maps were restored, so the
     * visual index space already is the restored one. It must not fire the hooks the original action
     * fired: `afterUndo`/`afterRedo` tell listeners about the restore.
     *
     * `context` names the step being restored: the plugin's state on its other side and the direction.
     * It lets a plugin apply only what the step changed, so a change made outside any step since
     * survives. It is absent when the restore puts back a state no step changed.
     *
     * @private
     * @param {*} state The state to restore.
     * @param {object} [context] The step being restored.
     */
    restoreState?(state: unknown, context?: PluginRestoreContext): void;
    /**
     * Returns the physical columns a step addresses through this plugin's state: the columns whose
     * state differs between `state` and `other`, the plugin's states on the two sides of the step.
     * UndoRedo asks when a `columns` settings update changes which field a column shows, and keeps
     * the step only when none of these columns changed. Return `null`, or leave the method out, when
     * the state cannot be read per column – the step is then dropped.
     *
     * @private
     * @param {*} state The state on one side of the step.
     * @param {*} other The state on the other side.
     * @returns {number[]|null}
     */
    getStateColumns?(state: unknown, other: unknown): readonly number[] | null;
    /**
     * Returns the shape of the source data, for a plugin that reshapes the source array itself (the
     * NestedRows plugin moves rows inside its tree). UndoRedo then restores the source shape from this
     * snapshot instead of replaying the recorded row insertions and removals. Same copy-on-change
     * contract as `captureState()`.
     *
     * @private
     * @param {*} previous The value the previous capture returned, or `undefined`.
     * @returns {*} The captured source shape.
     */
    captureSourceStructure?(previous: unknown): unknown;
    /**
     * Puts back a source shape returned by `captureSourceStructure()`. Runs first in a restore, before
     * any recorded data change is replayed.
     *
     * @private
     * @param {*} state The source shape to restore.
     */
    restoreSourceStructure?(state: unknown): void;
    /**
     * Destroy plugin.
     */
    destroy(): void;
}
