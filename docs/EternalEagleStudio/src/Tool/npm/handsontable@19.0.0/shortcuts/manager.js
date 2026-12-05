"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "createShortcutManager", {
    enumerable: true,
    get: function() {
        return createShortcutManager;
    }
});
const _uniqueMap = require("../utils/dataStructures/uniqueMap");
const _errors = require("../helpers/errors");
const _event = require("../helpers/dom/event");
const _browser = require("../helpers/browser");
const _context = require("./context");
const _recorder = require("./recorder");
const _utils = require("./utils");
const _templateLiteralTag = require("../helpers/templateLiteralTag");
const createShortcutManager = ({ ownerWindow, handleEvent, beforeKeyDown, afterKeyDown })=>{
    /**
   * A unique map that stores keyboard shortcut contexts.
   *
   * @type {UniqueMap}
   */ const CONTEXTS = (0, _uniqueMap.createUniqueMap)({
        errorIdExists: (keys)=>`The "${keys}" context name is already registered.`
    });
    /**
   * The name of the active [`ShortcutContext`](@/api/shortcutContext.md).
   *
   * @type {string}
   */ let activeContextName = 'grid';
    /**
   * Create a new [`ShortcutContext`](@/api/shortcutContext.md) object.
   *
   * @memberof ShortcutManager#
   * @param {string} contextName The name of the new shortcut context
   * @param {string} [scope='table'] The scope of the shortcut: `'table'` or `'global'`
   * @returns {object}
   */ const addContext = (contextName, scope = 'table')=>{
        const context = (0, _context.createContext)(contextName, scope);
        CONTEXTS.addItem(contextName, context);
        return context;
    };
    /**
   * Get the ID of the active [`ShortcutContext`](@/api/shortcutContext.md).
   *
   * @memberof ShortcutManager#
   * @returns {string}
   */ const getActiveContextName = ()=>{
        return activeContextName;
    };
    /**
   * Get a keyboard shortcut context by its name.
   *
   * @memberof ShortcutManager#
   * @param {string} contextName The name of the shortcut context.
   * @returns {object|undefined} A [`ShortcutContext`](@/api/shortcutContext.md) object that stores registered shortcuts.
   */ const getContext = (contextName)=>{
        return CONTEXTS.getItem(contextName);
    };
    /**
   * Get a keyboard shortcut context by its name, or create it if it doesn't exist.
   *
   * @memberof ShortcutManager#
   * @param {string} contextName The name of the shortcut context
   * @param {string} [scope='table'] The scope of the shortcut: `'table'` or `'global'`
   * @returns {object} A [`ShortcutContext`](@/api/shortcutContext.md) object that stores registered shortcuts
   */ const getOrCreateContext = (contextName, scope = 'table')=>{
        return getContext(contextName) ?? addContext(contextName, scope);
    };
    /**
   * Start listening to keyboard shortcuts within a given [`ShortcutContext`](@/api/shortcutContext.md).
   *
   * @memberof ShortcutManager#
   * @param {string} contextName The name of the shortcut context
   */ const setActiveContextName = (contextName)=>{
        if (!CONTEXTS.hasItem(contextName)) {
            (0, _errors.throwWithCause)((0, _templateLiteralTag.toSingleLine)`You've tried to activate the "${contextName}" shortcut context\x20
        that does not exist. Before activation, register the context using the "addContext" method.`);
        }
        activeContextName = contextName;
    };
    /**
   * This variable relates to the `captureCtrl` shortcut option,
   * which allows for capturing the state of the Control/Meta modifier key.
   * Some of the default keyboard shortcuts related to cell selection need this feature for working properly.
   *
   * @type {boolean}
   */ let isCtrlKeySilenced = false;
    /**
   * Set by `destroy()`. A shortcut callback can destroy the grid (a listener of the save an editor
   * shortcut makes), and the shortcuts still queued for the same keydown belong to the destroyed grid.
   *
   * @type {boolean}
   */ let isManagerDestroyed = false;
    /**
   * Tells whether the context belongs to this manager, which has been destroyed. A shortcut can forward
   * its keys to a context of another manager (a submenu forwards Tab to the main menu after closing
   * itself, which destroys the submenu's grid and its manager), and that one still runs.
   *
   * @param {object} context The context to check.
   * @returns {boolean}
   */ const isContextOfDestroyedManager = (context)=>{
        return isManagerDestroyed && CONTEXTS.getItems().some(([, ownContext])=>ownContext === context);
    };
    /**
   * Runs every shortcut the given context registers for the pressed keys, without consulting its
   * fallback.
   *
   * @param {KeyboardEvent} event The keyboard event.
   * @param {string[]} keys Normalized pressed keys.
   * @param {object} context The context to run.
   * @returns {{ hasRunAnyShortcut: boolean, isExecutionCancelled: boolean }}
   */ const runContextShortcuts = (event, keys, context)=>{
        // Processing just actions being in stack at the moment of shortcut pressing (without respecting additions/removals performed dynamically).
        const shortcuts = context.getShortcuts(keys);
        let hasRunAnyShortcut = false;
        let isExecutionCancelled = false;
        // A shortcut callback can destroy the manager. The loop then stops, and so does every later run of
        // its contexts for the same keydown: a context a shortcut forwards to, and the recorder's virtual
        // "control/meta" pass.
        for(let index = 0; index < shortcuts.length && !isContextOfDestroyedManager(context); index++){
            const { callback, runOnlyIf, preventDefault, stopPropagation, captureCtrl, forwardToContext } = shortcuts[index];
            if (runOnlyIf?.(event) === true) {
                hasRunAnyShortcut = true;
                isCtrlKeySilenced = captureCtrl ?? false;
                isExecutionCancelled = callback(event, keys) === false;
                isCtrlKeySilenced = false;
                if (preventDefault) {
                    event.preventDefault();
                }
                if (stopPropagation) {
                    (0, _event.stopImmediatePropagation)(event);
                    event.stopPropagation();
                }
                if (isExecutionCancelled) {
                    break;
                }
                if (forwardToContext) {
                    recorderCallback(event, keys, forwardToContext);
                }
            }
        }
        return {
            hasRunAnyShortcut,
            isExecutionCancelled
        };
    };
    /**
   * A callback function for listening events from the recorder.
   *
   * A context may declare a fallback, so that the keys it does not answer keep working while it is
   * active - an overlay that covers the grid without replacing it, for example. The chain is walked
   * here rather than inside the context, which keeps `hasShortcut()` and `getShortcuts()` answering
   * for a single context, as their documentation promises and as `hasEventShortcut()` needs.
   *
   * **The walk moves on only when NOTHING in the current context ran.** A shortcut whose `runOnlyIf`
   * returned `true` stops it, whether or not its callback did anything - that is what lets a context
   * claim a key deliberately. A shortcut that is registered but declines (its `runOnlyIf` returned
   * `false`) does not shadow the fallback's answer for the same key, which is the whole point of
   * inheriting rather than listing keys by hand.
   *
   * @param {KeyboardEvent} event The keyboard event.
   * @param {string[]} keys Names of the shortcut's keys,
   * (coming from [`KeyboardEvent.key`](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/key/Key_Values)),
   * in lowercase or uppercase, unified across browsers.
   * @param {object | string} context The context object or name.
   * @returns {boolean}
   */ const recorderCallback = (event, keys, context = getActiveContextName())=>{
        let currentContext = ((0, _context.isContextObject)(context) ? context : getContext(context)) ?? null;
        // Allocated only once a fallback is actually walked - this runs on every keydown, and almost no
        // context declares one. Nothing stops an integration from forming a cycle.
        let visitedContexts = null;
        while(currentContext !== null){
            const { hasRunAnyShortcut, isExecutionCancelled } = runContextShortcuts(event, keys, currentContext);
            if (hasRunAnyShortcut) {
                return isExecutionCancelled;
            }
            const fallbackContext = currentContext.getFallbackContext();
            if (fallbackContext === null) {
                return false;
            }
            visitedContexts ??= new Set();
            visitedContexts.add(currentContext);
            if (visitedContexts.has(fallbackContext)) {
                return false;
            }
            currentContext = fallbackContext;
        }
        return false;
    };
    /**
   * Handle the event with the scope of the active context.
   *
   * @param {KeyboardEvent} event The keyboard event.
   * @returns {boolean}
   */ const handleEventWithScope = (event)=>{
        const contextName = getActiveContextName();
        const activeContext = getContext(contextName);
        return handleEvent(event, activeContext?.scope ?? 'table');
    };
    /**
   * Runs shortcuts registered on `scope: 'global'` contexts when the table shortcut pipeline is blocked.
   *
   * @param {KeyboardEvent} event The keyboard event.
   * @param {string[]} keys Normalized pressed keys.
   * @returns {boolean} Whether a shortcut canceled further handling.
   */ const runGlobalScopedShortcuts = (event, keys)=>{
        const items = CONTEXTS.getItems();
        for(let i = 0; i < items.length; i += 1){
            const [, context] = items[i];
            if (context.scope !== 'global') {
                continue;
            }
            // Deliberately not `recorderCallback()`: this path runs while the TABLE pipeline is blocked, so
            // walking a fallback could reach table-scoped shortcuts the block exists to stop.
            if (runContextShortcuts(event, keys, context).isExecutionCancelled) {
                return true;
            }
        }
        return false;
    };
    /**
   * Internal key recorder.
   *
   * @private
   */ const keyRecorder = (0, _recorder.useRecorder)(ownerWindow, handleEventWithScope, beforeKeyDown, afterKeyDown, recorderCallback, runGlobalScopedShortcuts);
    keyRecorder.mount();
    /**
   * Check if any shortcut in the given context matches the keyboard event.
   * Uses the same key normalization as the shortcut recorder, including
   * the unified `control/meta` form.
   *
   * @memberof ShortcutManager#
   * @param {string} contextName The name of the shortcut context to check against.
   * @param {KeyboardEvent} event The keyboard event to match.
   * @returns {boolean}
   */ const hasEventShortcut = (contextName, event)=>{
        const context = getContext(contextName);
        if (!context) {
            return false;
        }
        const combinations = (0, _utils.getEventKeyCombinations)(event, _browser.isMacOS);
        return combinations.some((keys)=>context.hasShortcut(keys));
    };
    return {
        addContext,
        getActiveContextName,
        getContext,
        getOrCreateContext,
        setActiveContextName,
        hasEventShortcut,
        /**
     * Returns whether `control` or `meta` keys are pressed.
     *
     * The state is re-read from the modifier flags of every keyboard event, so a synthetic
     * keyboard event dispatched without those flags reports the keys as released.
     *
     * @memberof ShortcutManager#
     * @type {Function}
     * @returns {boolean}
     */ isCtrlPressed: ()=>!isCtrlKeySilenced && (keyRecorder.isPressed('control') || keyRecorder.isPressed('meta')),
        /**
     * Release every previously pressed key.
     *
     * @type {Function}
     * @memberof ShortcutManager#
     */ releasePressedKeys: ()=>keyRecorder.releasePressedKeys(),
        /**
     * Destroy a context manager instance.
     *
     * @type {Function}
     * @memberof ShortcutManager#
     */ destroy: ()=>{
            // `unmount()` releases a listener count shared by every manager of the document, so it runs once.
            if (isManagerDestroyed) {
                return;
            }
            isManagerDestroyed = true;
            keyRecorder.unmount();
        }
    };
};
