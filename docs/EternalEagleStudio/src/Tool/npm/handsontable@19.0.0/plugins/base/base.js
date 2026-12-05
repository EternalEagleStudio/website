"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
function _export(target, all) {
    for(var name in all)Object.defineProperty(target, name, {
        enumerable: true,
        get: Object.getOwnPropertyDescriptor(all, name).get
    });
}
_export(exports, {
    get BasePlugin () {
        return BasePlugin;
    },
    get PLUGIN_KEY () {
        return PLUGIN_KEY;
    },
    get defaultMainSettingSymbol () {
        return defaultMainSettingSymbol;
    },
    get initializePlugins () {
        return initializePlugins;
    }
});
const _object = require("../../helpers/object");
const _errors = require("../../helpers/errors");
const _array = require("../../helpers/array");
const _registry = require("../registry");
const _registry1 = require("../../cellTypes/registry");
const _registry2 = require("../../editors/registry");
const _registry3 = require("../../renderers/registry");
const _registry4 = require("../../validators/registry");
const _eventManager = /*#__PURE__*/ _interop_require_default(require("../../eventManager"));
const _console = require("../../helpers/console");
const _templateLiteralTag = require("../../helpers/templateLiteralTag");
const _conflictRegistry = require("./conflictRegistry");
const _licenseCapabilities = require("../../utils/licenseCapabilities");
function _check_private_redeclaration(obj, privateCollection) {
    if (privateCollection.has(obj)) {
        throw new TypeError("Cannot initialize the same private elements twice on an object");
    }
}
function _class_apply_descriptor_get(receiver, descriptor) {
    if (descriptor.get) {
        return descriptor.get.call(receiver);
    }
    return descriptor.value;
}
function _class_apply_descriptor_set(receiver, descriptor, value) {
    if (descriptor.set) {
        descriptor.set.call(receiver, value);
    } else {
        if (!descriptor.writable) {
            throw new TypeError("attempted to set read only private field");
        }
        descriptor.value = value;
    }
}
function _class_extract_field_descriptor(receiver, privateMap, action) {
    if (!privateMap.has(receiver)) {
        throw new TypeError("attempted to " + action + " private field on non-instance");
    }
    return privateMap.get(receiver);
}
function _class_private_field_get(receiver, privateMap) {
    var descriptor = _class_extract_field_descriptor(receiver, privateMap, "get");
    return _class_apply_descriptor_get(receiver, descriptor);
}
function _class_private_field_init(obj, privateMap, value) {
    _check_private_redeclaration(obj, privateMap);
    privateMap.set(obj, value);
}
function _class_private_field_set(receiver, privateMap, value) {
    var descriptor = _class_extract_field_descriptor(receiver, privateMap, "set");
    _class_apply_descriptor_set(receiver, descriptor, value);
    return value;
}
function _class_private_method_get(receiver, privateSet, fn) {
    if (!privateSet.has(receiver)) {
        throw new TypeError("attempted to get private field on non-instance");
    }
    return fn;
}
function _class_private_method_init(obj, privateSet) {
    _check_private_redeclaration(obj, privateSet);
    privateSet.add(obj);
}
function _interop_require_default(obj) {
    return obj && obj.__esModule ? obj : {
        default: obj
    };
}
// eslint-disable-next-line no-spaced-func, func-call-spacing
const DEPS_TYPE_CHECKERS = new Map([
    [
        'plugin',
        _registry.hasPlugin
    ],
    [
        'cell-type',
        _registry1.hasCellType
    ],
    [
        'editor',
        _registry2.hasEditor
    ],
    [
        'renderer',
        _registry3.hasRenderer
    ],
    [
        'validator',
        _registry4.hasValidator
    ]
]);
const defaultMainSettingSymbol = Symbol('mainSetting');
const PLUGIN_KEY = 'base';
/**
 * Returns the error message line for every module a plugin declares in `PLUGIN_DEPS` that is not registered.
 *
 * @param {BasePlugin} plugin The plugin to check.
 * @returns {string|null} The message, or `null` when every dependency is registered.
 */ function getMissingDependenciesMessage(plugin) {
    const pluginDeps = plugin.constructor.PLUGIN_DEPS;
    const deps = Array.isArray(pluginDeps) ? pluginDeps : [];
    const missingDependencies = [];
    deps.forEach((dependency)=>{
        const [type, moduleName] = dependency.split(':');
        if (!DEPS_TYPE_CHECKERS.has(type)) {
            (0, _errors.throwWithCause)(`Unknown plugin dependency type "${type}" was found.`);
        }
        if (!DEPS_TYPE_CHECKERS.get(type)(moduleName)) {
            missingDependencies.push(` - ${moduleName} (${type})`);
        }
    });
    if (missingDependencies.length === 0) {
        return null;
    }
    return [
        `The ${plugin.pluginName} plugin requires the following modules:\n`,
        `${missingDependencies.join('\n')}\n`
    ].join('');
}
function initializePlugins(hot, allPlugins) {
    // A plugin destroyed before `init()` (`getPlugin(name).destroy()`) has no `hot` left and takes no part.
    const plugins = allPlugins.filter((plugin)=>plugin.hot);
    const missingDepsMsgs = [];
    plugins.forEach((plugin)=>{
        plugin.init();
        const missingDepsMsg = getMissingDependenciesMessage(plugin);
        if (missingDepsMsg !== null) {
            missingDepsMsgs.push(missingDepsMsg);
        }
    });
    if (missingDepsMsgs.length > 0) {
        (0, _errors.throwWithCause)([
            `${missingDepsMsgs.join('\n')}\n`,
            'You have to import and register them manually.'
        ].join(''));
    }
    // A listener of the dispatch at the default order index, so a listener at a positive one sees the plugins enabled.
    hot.addHookOnce('afterPluginsInitialized', ()=>{
        plugins.forEach((plugin)=>plugin.onInitEnableTurn());
    });
    hot.runHooks('afterPluginsInitialized');
}
var /**
   * Plugin settings.
   *
   * @type {object|null}
   */ _pluginSettings = /*#__PURE__*/ new WeakMap(), /**
   * Collection of the reference to the plugins hooks.
   */ _hooks = /*#__PURE__*/ new WeakMap(), /**
   * Whether the plugin owes work to core's `onDataReady()` pass (see `deferDataWork()`).
   */ _deferredDataWork = /*#__PURE__*/ new WeakMap(), /**
   * Whether the plugin waits for its turn in the grid's init sequence (see `initializePlugins()`). Set by
   * `init()`, cleared by `onInitEnableTurn()`. While it is set, a settings pass started by an earlier
   * plugin does not enable the plugin, so every plugin enables once, in priority order.
   */ _awaitsInitEnableTurn = /*#__PURE__*/ new WeakMap(), /**
   * Whether a settings pass that carried the plugin's own option ran while the plugin waited for its
   * turn, so `onInitEnableTurn()` reads the plugin settings again before it enables the plugin.
   */ _settingsChangedBeforeInitEnable = /*#__PURE__*/ new WeakMap(), /**
   * Whether the plugin owes its ready step (`onGridReady()`). Set when an `enablePlugin()` or
   * `updatePlugin()` call returns with the plugin enabled, cleared by `disablePlugin()` and when the step
   * runs (see `runOwedReadyStep()`).
   */ _readyStepOwed = /*#__PURE__*/ new WeakMap(), /**
   * The lifecycle listeners the constructor registers directly on the Handsontable instance. They
   * bypass `addHook()`, so `clearHooks()` never removes them - `destroy()` does. The init sequence
   * itself is run by core (`initializePlugins()`), not by a listener of each plugin.
   */ _lifecycleHooks = /*#__PURE__*/ new WeakMap(), /**
   * Routes every call of the plugin's `enablePlugin()`, `updatePlugin()` and `disablePlugin()` through
   * core's lifecycle pass, so the ready step an enable or an update owes runs once the outermost call
   * returns, whoever made it. Each method is replaced on the instance by a wrapper that calls the method
   * the plugin's class resolves at that moment, so an override and a spy on a prototype still run.
   * The wrappers are not enumerable, so `destroy()`, which nulls the enumerable own properties, keeps
   * them, and a call on a destroyed plugin still reaches the method's own guard.
   */ _routeLifecycleCalls = /*#__PURE__*/ new WeakSet(), /**
   * Runs one lifecycle call of the plugin as a core lifecycle pass. An enable or an update that leaves
   * the plugin enabled makes it owe its ready step.
   *
   * @param {boolean} owesReadyStep Whether the call is an enable or an update.
   * @param {Function} call The lifecycle call.
   * @returns {*} What the call returns.
   */ _runLifecycleCall = /*#__PURE__*/ new WeakSet(), /**
   * Whether the license key of the grid keeps off the plugin that a top-level setting turns on.
   *
   * @param {string} settingKey The setting key, which is also the plugin key of a plugin's own option.
   * @returns {boolean}
   */ _isKeptOffByLicense = /*#__PURE__*/ new WeakSet(), /**
   * Wraps a setting function with its validator, returning a guarded wrapper that emits a warning
   * and returns undefined when the validator rejects the result.
   *
   * @param {Function} settingFn The setting function to wrap.
   * @param {Function} validator The validator function for the setting.
   * @param {string} settingName The name of the setting (used in the warning message).
   * @returns {Function} A wrapped function that validates the result before returning it.
   */ _wrapSettingWithValidator = /*#__PURE__*/ new WeakSet(), /**
   * Check if any of the keys defined in SETTING_KEYS configuration of the plugin is present in the provided
   * config object, or if the SETTING_KEYS configuration states that the plugin is relevant to the config object
   * regardless of its contents.
   *
   * @private
   * @param {Handsontable.DefaultSettings} settings The config object passed to updateSettings.
   * @returns {boolean}
   */ _isRelevantToSettings = /*#__PURE__*/ new WeakSet(), /**
   * Records that a settings pass made before the plugin's init enable turn carried the plugin's own option,
   * so the turn reads the settings again.
   *
   * @param {object} newSettings The config object passed to updateSettings.
   */ _recordSettingsChangeBeforeInitEnable = /*#__PURE__*/ new WeakSet(), /**
   * Returns the plugin setting an update applies to a plugin that stays enabled: the payload's `PLUGIN_KEY`
   * value when the payload carries the key (an explicit `undefined` included), otherwise the value declared
   * in the merged grid settings.
   *
   * @param {object} newSettings The config object passed to updateSettings.
   * @returns {*}
   */ _getUpdatedPluginSetting = /*#__PURE__*/ new WeakSet();
class BasePlugin {
    /**
   * Returns the plugin key used to identify and look up this plugin in Handsontable settings and the plugin registry.
   */ static get PLUGIN_KEY() {
        return PLUGIN_KEY;
    }
    /**
   * The SETTING_KEYS getter defines the keys that, when present in the config object, trigger the plugin update
   * after the updateSettings calls.
   * - When it returns true, the plugin updates after all updateSettings calls, regardless of the contents of the
   * config object.
   * - When it returns false, the plugin never updates on updateSettings calls.
   *
   * @returns {string[] | boolean}
   */ static get SETTING_KEYS() {
        return [
            this.PLUGIN_KEY
        ];
    }
    /**
   * The DEFAULT_SETTINGS getter defines the plugin default settings.
   *
   * @returns {object}
   */ static get DEFAULT_SETTINGS() {
        return {};
    }
    /**
   * Validators for plugin settings.
   *
   * @type {Function|object|null}
   */ static get SETTINGS_VALIDATORS() {
        return null;
    }
    /**
   * Initializes the plugin by resolving its name and applying its settings. Core calls it once per grid,
   * from `initializePlugins()`, which also checks the plugin's `PLUGIN_DEPS`.
   */ init() {
        this.pluginName = this.hot.getPluginName(this);
        this.updatePluginSettings(this.hot.getSettings()[this.constructor.PLUGIN_KEY]);
        _class_private_field_set(this, _awaitsInitEnableTurn, true);
        this.initialized = true;
    }
    /**
   * Enables the plugin when its turn in the grid's init sequence comes (see `initializePlugins()`), if
   * its settings ask for it and no hard conflict blocks it. A plugin another plugin enabled directly
   * before its turn is not enabled again.
   *
   * @private
   */ onInitEnableTurn() {
        const awaitedTurn = _class_private_field_get(this, _awaitsInitEnableTurn);
        const settingsChanged = _class_private_field_get(this, _settingsChangedBeforeInitEnable);
        _class_private_field_set(this, _awaitsInitEnableTurn, false);
        _class_private_field_set(this, _settingsChangedBeforeInitEnable, false);
        if (!awaitedTurn || this.enabled || !this.isEnabled?.()) {
            return;
        }
        if (this.isHardConflictBlocked()) {
            this.hot.getSettings()[this.constructor.PLUGIN_KEY] = false;
            return;
        }
        // Unlike a hard conflict, the license gate leaves the setting as the user wrote it, so a later
        // `updateSettings()` with a key whose tiers include the plugin can still turn it on.
        if (this.isLicenseBlocked()) {
            return;
        }
        if (settingsChanged) {
            this.updatePluginSettings(this.hot.getSettings()[this.constructor.PLUGIN_KEY]);
        }
        this.enablePlugin();
    }
    /**
   * Whether this plugin is blocked by a registered hard conflict (another top-level setting is truthy; for example
   * nestedRows blocks pagination, or manualRowMove blocks dataProvider). Emits a console warning when blocked.
   *
   * @returns {boolean} true if the plugin must not enable.
   */ isHardConflictBlocked() {
        const pluginKey = this.constructor.PLUGIN_KEY;
        // A setting whose plugin the license key keeps off conflicts with nothing: that plugin does not run.
        const conflict = (0, _conflictRegistry.getHardConflict)(this.hot.getSettings(), pluginKey, (key)=>_class_private_method_get(this, _isKeptOffByLicense, isKeptOffByLicense).call(this, key));
        if (conflict) {
            const { incompatibleSettingKey } = conflict;
            (0, _console.warn)((0, _templateLiteralTag.toSingleLine)`The \`${pluginKey}\` plugin cannot be used with the \`${incompatibleSettingKey}\` option.\x20
        This combination is not supported. The plugin will remain disabled.`);
            return true;
        }
        return false;
    }
    /**
   * Whether the license key of the grid leaves this plugin out, so it must stay off. Only a plugin with
   * `gate: 'enable'` in its `LICENSE` is checked here, and only on the root grid; the plugin is reported
   * for the license message when it is blocked. The setting is never rewritten.
   *
   * @private
   * @returns {boolean} `true` if the plugin must not enable.
   */ isLicenseBlocked() {
        const license = this.constructor.LICENSE;
        if (!(0, _licenseCapabilities.isPluginLicense)(license) || license.gate !== 'enable' || (0, _licenseCapabilities.hasLicenseCapability)(this.hot, license.capability)) {
            return false;
        }
        // The feature leaves the list once the option no longer asks for the plugin (or the plugin is gone).
        (0, _licenseCapabilities.reportMissingCapability)(this.hot, license, ()=>Boolean(this.hot) && this.isEnabled?.() === true && !this.enabled);
        return true;
    }
    /**
   * Enable plugin for this Handsontable instance.
   */ enablePlugin() {
        this.enabled = true;
    }
    /**
   * Disable plugin for this Handsontable instance.
   */ disablePlugin() {
        _class_private_field_set(this, _deferredDataWork, false);
        _class_private_field_set(this, _readyStepOwed, false);
        this.eventManager?.clear();
        this.clearHooks();
        this.enabled = false;
    }
    /**
   * Gets the plugin settings. If there is no setting under the provided key, it returns the default setting
   * provided by the DEFAULT_SETTINGS static property of the class.
   *
   * @param {string} [settingName] The setting name. If the setting name is not provided, it returns
   * the whole plugin's settings object.
   * @returns {T}
   */ getSetting(settingName) {
        const defaultSettings = this.constructor.DEFAULT_SETTINGS;
        const settingsValidators = this.constructor.SETTINGS_VALIDATORS;
        if (settingName === undefined) {
            if ((0, _object.isPlainObject)(_class_private_field_get(this, _pluginSettings))) {
                return (0, _object.assignObjectDefaults)(_class_private_field_get(this, _pluginSettings), defaultSettings);
            }
            return _class_private_field_get(this, _pluginSettings);
        }
        let settingValue;
        if ((Array.isArray(_class_private_field_get(this, _pluginSettings)) || (0, _object.isPlainObject)(_class_private_field_get(this, _pluginSettings))) && defaultSettings[defaultMainSettingSymbol] === settingName) {
            if (Array.isArray(_class_private_field_get(this, _pluginSettings))) {
                settingValue = _class_private_field_get(this, _pluginSettings);
            } else {
                settingValue = _class_private_field_get(this, _pluginSettings)[settingName] ?? defaultSettings[settingName];
            }
        } else if (settingName.includes('.')) {
            const pluginValue = (0, _object.isPlainObject)(_class_private_field_get(this, _pluginSettings)) ? (0, _object.getProperty)(_class_private_field_get(this, _pluginSettings), settingName) : undefined;
            const defaultValue = (0, _object.getProperty)(defaultSettings, settingName);
            if ((0, _object.isPlainObject)(pluginValue)) {
                settingValue = (0, _object.assignObjectDefaults)(pluginValue, (0, _object.isPlainObject)(defaultValue) ? defaultValue : {});
            } else {
                settingValue = pluginValue !== undefined ? pluginValue : defaultValue;
            }
        } else if ((0, _object.isPlainObject)(_class_private_field_get(this, _pluginSettings))) {
            settingValue = (0, _object.assignObjectDefaults)(_class_private_field_get(this, _pluginSettings), defaultSettings)[settingName];
        } else {
            settingValue = defaultSettings[settingName];
        }
        if (typeof settingValue === 'function' && settingsValidators && typeof settingsValidators === 'object') {
            const validator = settingsValidators[settingName];
            if (validator && typeof validator === 'function') {
                const wrappedFn = settingValue;
                return _class_private_method_get(this, _wrapSettingWithValidator, wrapSettingWithValidator).call(this, wrappedFn, validator, settingName);
            }
        }
        return settingValue;
    }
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
   */ _getObjectSettingDefaults() {
        const settingsValidators = this.constructor.SETTINGS_VALIDATORS;
        if (!settingsValidators || typeof settingsValidators !== 'object') {
            return null;
        }
        const defaultSettings = this.constructor.DEFAULT_SETTINGS;
        const defaults = {};
        Object.keys(settingsValidators).forEach((key)=>{
            const validator = settingsValidators[key];
            if (key in defaultSettings && (!validator || validator(defaultSettings[key]) !== false)) {
                defaults[key] = defaultSettings[key];
            }
        });
        return defaults;
    }
    /**
   * Update plugin settings.
   *
   * @param {*} newSettings New settings.
   * @returns {object} Updated settings object.
   */ updatePluginSettings(newSettings) {
        const settingsValidators = this.constructor.SETTINGS_VALIDATORS;
        if (settingsValidators && typeof settingsValidators === 'function' && typeof newSettings !== 'object') {
            const isValid = settingsValidators(newSettings);
            if (isValid === false) {
                (0, _console.warn)(`${this.pluginName} Plugin: option is not valid and it will be ignored.`);
                return;
            }
            _class_private_field_set(this, _pluginSettings, newSettings);
            return _class_private_field_get(this, _pluginSettings);
        }
        if (settingsValidators && typeof settingsValidators === 'object' && (0, _object.isPlainObject)(newSettings)) {
            if (!(0, _object.isPlainObject)(_class_private_field_get(this, _pluginSettings))) {
                _class_private_field_set(this, _pluginSettings, {
                    ...this.constructor.DEFAULT_SETTINGS
                });
            }
            // isPlainObject confirms the type after the potential reset above
            const currentSettings = (0, _object.isPlainObject)(_class_private_field_get(this, _pluginSettings)) ? _class_private_field_get(this, _pluginSettings) : {};
            Object.keys(settingsValidators).forEach((key)=>{
                if (!(key in newSettings)) {
                    return;
                }
                const validator = settingsValidators[key];
                const isValid = validator ? validator(newSettings[key]) : true;
                if (isValid === false) {
                    (0, _console.warn)(`${this.pluginName} Plugin: "${key}" option is not valid and it will be ignored.`);
                    return;
                }
                currentSettings[key] = newSettings[key];
            });
            return _class_private_field_get(this, _pluginSettings);
        }
        _class_private_field_set(this, _pluginSettings, newSettings);
        return newSettings;
    }
    /**
   * Registers a hook listener and tracks it so it can be removed automatically when the plugin is disabled.
   */ addHook(name, callback, orderIndex) {
        _class_private_field_get(this, _hooks)[name] = _class_private_field_get(this, _hooks)[name] || [];
        const hooks = _class_private_field_get(this, _hooks)[name];
        this.hot.addHook(name, callback, orderIndex);
        hooks.push(callback);
        _class_private_field_get(this, _hooks)[name] = hooks;
    }
    /**
   * Remove all hooks listeners by hook name.
   *
   * @param {string} name The hook name.
   */ removeHooks(name) {
        (0, _array.arrayEach)(_class_private_field_get(this, _hooks)[name] || [], (callback)=>{
            this.hot.removeHook(name, callback);
        });
    }
    /**
   * Clear all hooks.
   */ clearHooks() {
        const hooks = _class_private_field_get(this, _hooks);
        (0, _object.objectEach)(hooks, (callbacks, name)=>this.removeHooks(name));
        Object.keys(hooks).forEach((key)=>delete hooks[key]);
    }
    /**
   * Register function which will be immediately called after all plugins initialized.
   *
   * @param {Function} callback The listener function to add.
   */ callOnPluginsReady(callback) {
        if (this.isPluginsReady) {
            callback();
        } else {
            this.pluginsInitializedCallbacks.push(callback);
        }
    }
    /**
   * Runs the plugin's ready step (`onGridReady()`) if the plugin owes one, and clears the debt. Only an
   * enabled plugin owes it: `disablePlugin()` clears it. Core calls it, in plugin priority order. The debt
   * is cleared before the call, so a step that throws is not run again: one that keeps failing would
   * otherwise throw on every later pass.
   *
   * @private
   * @returns {boolean} `true` if the plugin owed the step.
   */ runOwedReadyStep() {
        if (!_class_private_field_get(this, _readyStepOwed)) {
            return false;
        }
        _class_private_field_set(this, _readyStepOwed, false);
        this.onGridReady?.();
        return true;
    }
    /**
   * Whether the plugin owes its ready step (`onGridReady()`).
   *
   * @private
   * @returns {boolean}
   */ isReadyStepOwed() {
        return _class_private_field_get(this, _readyStepOwed);
    }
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
   */ isDataWorkDeferred() {
        return this.hot._isDataWorkDeferred();
    }
    /**
   * Whether the data the settings describe is still to be loaded: `true` only while core's
   * `_applySettingsAndData()` applies its settings, before its load. Work that needs that load itself (a
   * check of the incoming data, a sheet the load fills) waits for it while this is `true`, and does the work
   * at once when the settings arrive later in the call (an `afterLoadData` listener), because the load has
   * already run then.
   *
   * @private
   * @returns {boolean}
   */ isDataLoadPending() {
        return this.hot._isDataLoadPending();
    }
    /**
   * Whether the ready step (`onGridReady()`) runs in the grid's init pass: before the `init` hook and the first
   * render, with the renders it asks for held. A step that needs a drawn grid leaves that work to the first
   * render then. Ask this, not whether the view has drawn: a grid built hidden is never drawn, and a step run
   * by a later enable on it is not the init pass.
   *
   * @private
   * @returns {boolean}
   */ isInitReadyStep() {
        return this.hot._isRunningInitReadySteps();
    }
    /**
   * Records that the plugin owes work to core's `onDataReady()` pass, which runs once the data the settings
   * describe is loaded. Nothing is recorded while the grid has no view: core skips that pass on a grid still
   * being built, and the plugin's ready step (`onGridReady()`) does the work there. The record is dropped when
   * the plugin is disabled, and when the call fails before the pass, so it can never run against another
   * call's data.
   *
   * @private
   * @returns {boolean} `true` when the work was recorded.
   */ deferDataWork() {
        if (this.hot.view) {
            _class_private_field_set(this, _deferredDataWork, true);
        }
        return _class_private_field_get(this, _deferredDataWork);
    }
    /**
   * Answers whether the plugin owes work to `onDataReady()` (see `deferDataWork()`), and keeps the record.
   * A listener that runs during the call's load reads it to tell that `onDataReady()` will replace what
   * the load left, without taking the work away from it.
   *
   * @private
   * @returns {boolean}
   */ hasDeferredDataWork() {
        return _class_private_field_get(this, _deferredDataWork);
    }
    /**
   * Answers whether the plugin owes work to `onDataReady()` (see `deferDataWork()`), and clears the record.
   *
   * @private
   * @returns {boolean}
   */ takeDeferredDataWork() {
        const owed = _class_private_field_get(this, _deferredDataWork);
        _class_private_field_set(this, _deferredDataWork, false);
        return owed;
    }
    /**
   * Drops the work the plugin owes to `onDataReady()`. Core calls it when `_applySettingsAndData()` fails
   * before that pass.
   *
   * @private
   */ dropDeferredDataWork() {
        _class_private_field_set(this, _deferredDataWork, false);
    }
    /**
   * On after plugins initialized listener.
   *
   * @private
   */ onAfterPluginsInitialized() {
        (0, _array.arrayEach)(this.pluginsInitializedCallbacks, (callback)=>callback());
        this.pluginsInitializedCallbacks.length = 0;
        this.isPluginsReady = true;
    }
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
   */ onUpdateSettings(newSettings) {
        if (!this.hot || !this.isEnabled) {
            return;
        }
        // A settings pass that runs inside the grid's init sequence (SheetsBar builds its first sheet from
        // its `enablePlugin()`) must not enable a plugin that still waits for its turn: core enables it
        // there, once and in priority order, reading the settings again when this pass carried its option.
        // A plugin another plugin already enabled directly takes the pass as usual, so it can be disabled
        // or updated by it.
        if (_class_private_field_get(this, _awaitsInitEnableTurn) && !this.enabled) {
            _class_private_method_get(this, _recordSettingsChangeBeforeInitEnable, recordSettingsChangeBeforeInitEnable).call(this, newSettings);
            return;
        }
        const relevantToSettings = _class_private_method_get(this, _isRelevantToSettings, isRelevantToSettings).call(this, newSettings);
        if (this.enabled && !this.isEnabled()) {
            this.disablePlugin();
        }
        let settingsRefreshed = false;
        if (!this.enabled && this.isEnabled()) {
            if (this.isHardConflictBlocked() || this.isLicenseBlocked()) {
                return;
            }
            this.updatePluginSettings(this.hot.getSettings()[this.constructor.PLUGIN_KEY]);
            settingsRefreshed = true;
            this.enablePlugin();
        }
        // A key passed later whose tiers leave the plugin out turns it off, like a hard conflict that appears.
        if (this.enabled && this.isEnabled() && (this.isHardConflictBlocked() || this.isLicenseBlocked())) {
            this.disablePlugin();
            return;
        }
        if (this.enabled && this.isEnabled() && relevantToSettings) {
            if (!settingsRefreshed) {
                this.updatePluginSettings(_class_private_method_get(this, _getUpdatedPluginSetting, getUpdatedPluginSetting).call(this, newSettings));
            }
            this.updatePlugin(newSettings);
        }
    }
    /**
   * Updates the plugin to use the latest options you have specified.
   *
   * @private
   */ updatePlugin(newSettings) {
    // Intentionally empty
    }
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
   */ runOperation(name, callback, details, source) {
        const scope = this.hot._getOperationScope();
        return scope.run(name, source ?? `${this.pluginName}.${name}`, ()=>{
            if (details !== undefined) {
                scope.describe(details);
            }
            return callback();
        });
    }
    /**
   * Destroy plugin.
   */ destroy() {
        // A plugin destroyed on its own, ahead of the grid, must stop answering the grid's lifecycle
        // hooks: `onUpdateSettings()` reads `this.hot`, which is gone below, so the next
        // `updateSettings()` would throw (DEV-775). The grid destroys every plugin again on its own
        // `destroy()`, when `hot` is already gone and there is nothing left to remove.
        if (this.hot) {
            (0, _object.objectEach)(_class_private_field_get(this, _lifecycleHooks), (callback, name)=>{
                this.hot.removeHook(name, callback);
            });
        }
        _class_private_field_set(this, _pluginSettings, null);
        _class_private_field_set(this, _readyStepOwed, false);
        this.eventManager?.destroy();
        this.clearHooks();
        (0, _object.objectEach)(this, (_value, property)=>{
            if (property !== 'hot') {
                Reflect.set(this, property, null);
            }
        });
        delete this.t;
        // `hot` is non-writable (set via defineGetter with writable: false) so Reflect.set
        // silently fails for it. Delete the own property instead so that async guards like
        // `if (!this.hot)` return `undefined` (falsy) after the plugin is destroyed.
        Reflect.deleteProperty(this, 'hot');
    }
    /**
   * @param {object} hotInstance Handsontable instance.
   */ constructor(hotInstance){
        _class_private_method_init(this, _routeLifecycleCalls);
        _class_private_method_init(this, _runLifecycleCall);
        _class_private_method_init(this, _isKeptOffByLicense);
        _class_private_method_init(this, _wrapSettingWithValidator);
        _class_private_method_init(this, _isRelevantToSettings);
        _class_private_method_init(this, _recordSettingsChangeBeforeInitEnable);
        _class_private_method_init(this, _getUpdatedPluginSetting);
        _class_private_field_init(this, _pluginSettings, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _hooks, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _deferredDataWork, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _awaitsInitEnableTurn, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _settingsChangedBeforeInitEnable, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _readyStepOwed, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _lifecycleHooks, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _pluginSettings, null);
        /**
   * The instance of the EventManager class.
   *
   * @type {EventManager}
   */ this.eventManager = new _eventManager.default(this);
        /**
   * @type {string}
   */ this.pluginName = null;
        /**
   * @type {Function[]}
   */ this.pluginsInitializedCallbacks = [];
        /**
   * @type {boolean}
   */ this.isPluginsReady = false;
        /**
   * @type {boolean}
   */ this.enabled = false;
        /**
   * @type {boolean}
   */ this.initialized = false;
        _class_private_field_set(this, _hooks, {});
        _class_private_field_set(this, _deferredDataWork, false);
        _class_private_field_set(this, _awaitsInitEnableTurn, false);
        _class_private_field_set(this, _settingsChangedBeforeInitEnable, false);
        _class_private_field_set(this, _readyStepOwed, false);
        _class_private_field_set(this, _lifecycleHooks, {
            afterPluginsInitialized: ()=>this.onAfterPluginsInitialized(),
            afterUpdateSettings: (newSettings)=>this.onUpdateSettings(newSettings)
        });
        /**
     * Handsontable instance.
     *
     * @type {Core}
     */ (0, _object.defineGetter)(this, 'hot', hotInstance, {
            writable: false
        });
        (0, _object.objectEach)(_class_private_field_get(this, _lifecycleHooks), (callback, name)=>{
            this.hot.addHook(name, callback);
        });
        _class_private_method_get(this, _routeLifecycleCalls, routeLifecycleCalls).call(this);
    }
}
function routeLifecycleCalls() {
    // `this.constructor.prototype` is the most derived class's prototype, read on every call.
    (0, _object.defineGetter)(this, 'enablePlugin', ()=>_class_private_method_get(this, _runLifecycleCall, runLifecycleCall).call(this, true, ()=>{
            // A key that leaves the plugin out keeps it off, also when an app turns it on directly.
            if (this.hot && this.isLicenseBlocked()) {
                return undefined;
            }
            return this.constructor.prototype.enablePlugin.call(this);
        }), {
        enumerable: false
    });
    (0, _object.defineGetter)(this, 'updatePlugin', (...args)=>{
        return _class_private_method_get(this, _runLifecycleCall, runLifecycleCall).call(this, true, ()=>this.constructor.prototype.updatePlugin.apply(this, args));
    }, {
        enumerable: false
    });
    (0, _object.defineGetter)(this, 'disablePlugin', ()=>_class_private_method_get(this, _runLifecycleCall, runLifecycleCall).call(this, false, ()=>{
            return this.constructor.prototype.disablePlugin.call(this);
        }), {
        enumerable: false
    });
}
function runLifecycleCall(owesReadyStep, call) {
    // A destroyed plugin has no grid to run a pass on, and a host that is not a Handsontable instance
    // (a test double built around the plugin) runs no passes. The method then runs as it always did.
    if (!this.hot || typeof this.hot._runInPluginLifecyclePass !== 'function') {
        return call();
    }
    return this.hot._runInPluginLifecyclePass(()=>{
        const result = call();
        if (owesReadyStep && this.enabled) {
            _class_private_field_set(this, _readyStepOwed, true);
        }
        return result;
    });
}
function isKeptOffByLicense(settingKey) {
    const plugin = this.hot.getPlugin(settingKey);
    const license = plugin?.constructor.LICENSE;
    return (0, _licenseCapabilities.isPluginLicense)(license) && license.gate === 'enable' && !(0, _licenseCapabilities.hasLicenseCapability)(this.hot, license.capability);
}
function wrapSettingWithValidator(settingFn, validator, settingName) {
    return (...args)=>{
        const result = settingFn(...args);
        const isValid = validator(result);
        if (isValid === false) {
            const formattedArgs = args.map((arg)=>typeof arg === 'string' ? `"${arg}"` : '').join(', ');
            const source = args.length > 0 ? formattedArgs : '';
            (0, _console.warn)(`${this.pluginName} Plugin: "${settingName}" function (${source}) result \
               is not valid and will be ignored.`);
            return;
        }
        return result;
    };
}
function isRelevantToSettings(settings) {
    if (!settings) {
        return false;
    }
    const settingKeys = this.constructor.SETTING_KEYS;
    // If SETTING_KEYS is declared as `true` -> update the plugin regardless of the settings declared in
    // `updateSettings`.
    // If SETTING_KEYS is declared as `false` -> DON'T update the plugin regardless of the settings declared in
    // `updateSettings`.
    if (typeof settingKeys === 'boolean') {
        return settingKeys;
    }
    for(let i = 0; i < settingKeys.length; i++){
        if (settings[settingKeys[i]] !== undefined) {
            return true;
        }
    }
    return false;
}
function recordSettingsChangeBeforeInitEnable(newSettings) {
    if (newSettings[this.constructor.PLUGIN_KEY] !== undefined) {
        _class_private_field_set(this, _settingsChangedBeforeInitEnable, true);
    }
}
function getUpdatedPluginSetting(newSettings) {
    const pluginKey = this.constructor.PLUGIN_KEY;
    return (0, _object.hasOwnProperty)(newSettings, pluginKey) ? newSettings[pluginKey] : this.hot.getSettings()[pluginKey];
}
