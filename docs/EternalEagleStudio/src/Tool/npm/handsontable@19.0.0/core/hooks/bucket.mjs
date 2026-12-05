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
import { REGISTERED_HOOKS } from './constants.mjs';
/**
 * The key under which a function that only forwards to a hook callback names that callback. The Angular
 * wrapper's zone wrapper sets it, so the bucket treats the wrapper and the callback as one listener: a
 * callback the app registers twice, once through its settings and once through `addHook()`, still runs once,
 * and `removeHook()` with the callback removes the wrapper too. `Symbol.for()` keeps the key the same across
 * the separately bundled wrapper and core without an import.
 */ export const FORWARDED_HOOK_CALLBACK = Symbol.for('handsontable.forwardedHookCallback');
/**
 * Returns the callback a hook entry stands for: the callback a forwarding function names, or the function
 * itself.
 *
 * @param {Function} callback The registered function.
 * @returns {Function}
 */ function callbackIdentity(callback) {
    if (typeof callback !== 'function') {
        return callback;
    }
    const forwarded = callback[FORWARDED_HOOK_CALLBACK];
    return typeof forwarded === 'function' ? forwarded : callback;
}
var /**
   * A map that stores the per-hook linked lists.
   */ _hooks = /*#__PURE__*/ new WeakMap(), /**
   * Settles an `add()` that meets an entry standing for the same callback, in place of adding a second one.
   *
   * A forwarding function takes the entry's place when the entry holds the plain callback: the Angular
   * wrapper's zone wrapper must stay the function that runs, whichever of the two was registered first. An
   * `addHook()` registration claims the entry from the settings (see `HookEntry#fromSettings`). And a settings
   * function that meets an entry it does not own as the fixed one leaves no fixed entry of an earlier settings
   * function behind: the settings no longer name that function, so it stops running.
   *
   * @param {string} hookName The name of the hook.
   * @param {object} node The entry standing for the same callback.
   * @param {Function} callback The function being added.
   * @param {object} options The options of the `add()` call.
   */ _claimDuplicate = /*#__PURE__*/ new WeakSet(), /**
   * Removes the entries of a hook that a settings object registered, except the ones `keep` accepts, in one
   * pass (true delete). Each removed entry is pointed at the next entry that stays (or `null`), so a run
   * that is in progress and holds a removed entry moves on to the entries that stay and skips the other
   * removed ones: an array callback that sets its own hook to `null`, for example.
   *
   * @param {string} hookName The name of the hook.
   * @param {Function} keep The predicate a settings entry has to pass to stay.
   * @returns {number} How many entries were removed.
   */ _removeSettingsEntries = /*#__PURE__*/ new WeakSet(), /**
   * Removes the first entry of a hook that the predicate accepts (true delete).
   *
   * @param {string} hookName The name of the hook.
   * @param {Function} matches The predicate an entry has to pass.
   * @returns {boolean}
   */ _removeWhere = /*#__PURE__*/ new WeakSet(), /**
   * Inserts an entry keeping the list sorted by ascending `orderIndex`. Entries with an equal `orderIndex`
   * keep insertion order (stable). The common case (`orderIndex` 0, appended after equal entries) is an
   * O(1) tail append.
   *
   * @param {HookList} list The list to insert into.
   * @param {HookEntry} entry The entry to insert.
   */ _insertByOrder = /*#__PURE__*/ new WeakSet(), /**
   * Creates an initial (empty) collection for the provided hook name.
   *
   * @param {string} hookName The name of the hook.
   * @returns {HookList}
   */ _createHooksCollection = /*#__PURE__*/ new WeakSet();
/**
 * The class represents a collection that allows to manage hooks (add, remove).
 *
 * Storage is a `Map<hookName, singly-linked list of entries>`. Removal is a true delete (relink) — there
 * is no soft-delete `skip` flag and no periodic compaction. An in-flight `run()` stays correct because it
 * reads `entry.next` fresh after each callback (a later entry removed mid-run is skipped) and never nulls a
 * removed node's `next` (a callback removing itself can still advance).
 *
 * @class HooksBucket
 */ export class HooksBucket {
    /**
   * Gets the internal linked list for the provided hook name. Used by the dispatcher (`Hooks#runHandlers`)
   * to walk entries without materializing an array on the hot path.
   *
   * @param {string} hookName The name of the hook.
   * @returns {HookList|null}
   */ getList(hookName) {
        return _class_private_field_get(this, _hooks).get(hookName) ?? null;
    }
    /**
   * Gets all live hooks for the provided hook name as an array, in execution order. The returned entries are
   * the live list nodes (not copies), so an in-place `addAsFixed` callback swap is reflected in a
   * previously returned array — relied on by the framework wrappers.
   *
   * @param {string} hookName The name of the hook.
   * @returns {HookEntry[]}
   */ getHooks(hookName) {
        const list = _class_private_field_get(this, _hooks).get(hookName);
        const result = [];
        if (list) {
            let node = list.head;
            while(node){
                result.push(node);
                node = node.next;
            }
        }
        return result;
    }
    /**
   * Adds a new hook to the collection.
   *
   * @param {string} hookName The name of the hook.
   * @param {Function} callback The callback function to add.
   * @param {{ orderIndex?: number, runOnce?: boolean, initialHook?: boolean, fromSettings?: boolean }} options The
   * options object.
   */ add(hookName, callback, options = {}) {
        let list = _class_private_field_get(this, _hooks).get(hookName);
        if (!list) {
            list = _class_private_method_get(this, _createHooksCollection, createHooksCollection).call(this, hookName);
            REGISTERED_HOOKS.push(hookName);
        }
        // Adding the same callback twice is silently ignored. With true-delete a match is always a live entry.
        const fromSettings = !!options.fromSettings;
        const identity = callbackIdentity(callback);
        for(let node = list.head; node !== null; node = node.next){
            if (node.identity === identity) {
                _class_private_method_get(this, _claimDuplicate, claimDuplicate).call(this, hookName, node, callback, options);
                return;
            }
        }
        const orderIndex = Number.isInteger(options.orderIndex) ? options.orderIndex ?? 0 : 0;
        const runOnce = !!options.runOnce;
        const initialHook = !!options.initialHook;
        if (initialHook) {
            // Replace the callback of the existing initial hook IN PLACE — keeps the entry object and its
            // position, so an array previously returned by getHooks() reflects the swap (wrapper contract).
            for(let node = list.head; node !== null; node = node.next){
                if (node.initialHook) {
                    node.callback = callback;
                    node.identity = identity;
                    node.fromSettings = fromSettings;
                    return;
                }
            }
        }
        _class_private_method_get(this, _insertByOrder, insertByOrder).call(this, list, {
            callback,
            orderIndex,
            runOnce,
            initialHook,
            fromSettings,
            identity,
            next: null
        });
    }
    /**
   * Checks if there are any live hooks for the provided hook name.
   *
   * @param {string} hookName The name of the hook.
   * @returns {boolean}
   */ has(hookName) {
        const list = _class_private_field_get(this, _hooks).get(hookName);
        return !!list && list.head !== null;
    }
    /**
   * Removes a hook from the collection (true delete). Returns `true` if the callback was found and removed,
   * `false` otherwise.
   *
   * @param {string} hookName The name of the hook.
   * @param {*} callback The callback function to remove.
   * @returns {boolean}
   */ remove(hookName, callback) {
        const identity = callbackIdentity(callback);
        return _class_private_method_get(this, _removeWhere, removeWhere).call(this, hookName, (node)=>node.identity === identity);
    }
    /**
   * Removes every entry of a hook that a settings object registered (true delete): the callback the latest
   * settings passed and the callbacks of every array earlier settings passed beside it. An entry an
   * `addHook()` call registered, or claimed by registering the same callback again, stays. Returns how many
   * entries were removed.
   *
   * The entries go in one pass (`#removeSettingsEntries`), so a run that is in progress skips them.
   *
   * @param {string} hookName The name of the hook.
   * @returns {number}
   */ removeFromSettings(hookName) {
        return _class_private_method_get(this, _removeSettingsEntries, removeSettingsEntries).call(this, hookName, ()=>false);
    }
    /**
   * Makes the entries a settings object registered for a hook exactly `callback`, keeping each entry that
   * stays where it is. A function goes into the fixed settings entry (`initialHook`) in place, so it keeps
   * its position among the `addHook()` listeners, and every other settings entry is removed. For an array,
   * the settings entries whose callback the array names stay, the others are removed, and the callbacks
   * missing from the list are added at the end. An entry an `addHook()` call registered is never touched:
   * when it holds the function the settings pass, it keeps that function and no settings entry is added.
   *
   * Core's own settings path cannot do this: a function there replaces only the fixed entry and an array is
   * added beside the earlier callbacks. The sheets bar needs it to replace one sheet's hooks with the
   * next sheet's.
   *
   * @param {string} hookName The name of the hook.
   * @param {Function|Function[]} callback The callback, or the callbacks, the settings now pass.
   */ replaceFromSettings(hookName, callback) {
        if (Array.isArray(callback)) {
            const wanted = new Set(callback.map((item)=>callbackIdentity(item)));
            _class_private_method_get(this, _removeSettingsEntries, removeSettingsEntries).call(this, hookName, (node)=>wanted.has(node.identity));
            callback.forEach((item)=>this.add(hookName, item, {
                    fromSettings: true
                }));
            return;
        }
        let fixed = null;
        _class_private_method_get(this, _removeSettingsEntries, removeSettingsEntries).call(this, hookName, (node)=>{
            if (fixed === null && node.initialHook) {
                fixed = node;
                return true;
            }
            return false;
        });
        const keptFixed = fixed;
        const claimed = this.getHooks(hookName).some((node)=>node !== keptFixed && node.identity === callbackIdentity(callback));
        if (keptFixed && !claimed) {
            keptFixed.callback = callback;
            keptFixed.identity = callbackIdentity(callback);
            return;
        }
        if (keptFixed) {
            _class_private_method_get(this, _removeSettingsEntries, removeSettingsEntries).call(this, hookName, (node)=>node !== keptFixed);
        }
        this.add(hookName, callback, {
            initialHook: true,
            fromSettings: true
        });
    }
    /**
   * Destroys the bucket.
   */ destroy() {
        _class_private_field_get(this, _hooks).clear();
    }
    /**
   * Initializes the bucket and pre-creates empty hook collections for all currently registered hook names.
   */ constructor(){
        _class_private_method_init(this, _claimDuplicate);
        _class_private_method_init(this, _removeSettingsEntries);
        _class_private_method_init(this, _removeWhere);
        _class_private_method_init(this, _insertByOrder);
        _class_private_method_init(this, _createHooksCollection);
        _class_private_field_init(this, _hooks, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _hooks, new Map());
        REGISTERED_HOOKS.forEach((hookName)=>_class_private_method_get(this, _createHooksCollection, createHooksCollection).call(this, hookName));
    }
}
function claimDuplicate(hookName, node, callback, options) {
    if (callback !== node.callback && callback !== node.identity) {
        node.callback = callback;
    }
    const replacesFixedEntry = !!options.initialHook && !!options.fromSettings && !node.initialHook;
    if (node.runOnce && !options.runOnce) {
        node.runOnce = false;
        node.fromSettings = !!options.fromSettings;
        node.initialHook = !!options.initialHook;
    }
    if (!options.fromSettings && !options.runOnce) {
        node.fromSettings = false;
        node.initialHook = false;
        return;
    }
    if (replacesFixedEntry) {
        _class_private_method_get(this, _removeSettingsEntries, removeSettingsEntries).call(this, hookName, (other)=>other === node || !other.initialHook);
    }
}
function removeSettingsEntries(hookName, keep) {
    const list = _class_private_field_get(this, _hooks).get(hookName);
    if (!list) {
        return 0;
    }
    const pending = [];
    let removed = 0;
    let survivor = null;
    let node = list.head;
    list.head = null;
    while(node !== null){
        const next = node.next;
        if (node.fromSettings && !keep(node)) {
            pending.push(node);
            removed += 1;
        } else {
            if (survivor) {
                survivor.next = node;
            } else {
                list.head = node;
            }
            for(let i = 0; i < pending.length; i += 1){
                pending[i].next = node;
            }
            pending.length = 0;
            survivor = node;
        }
        node = next;
    }
    for(let i = 0; i < pending.length; i += 1){
        pending[i].next = null;
    }
    if (survivor) {
        survivor.next = null;
    }
    list.tail = survivor;
    return removed;
}
function removeWhere(hookName, matches) {
    const list = _class_private_field_get(this, _hooks).get(hookName);
    if (!list) {
        return false;
    }
    let prev = null;
    let node = list.head;
    while(node !== null){
        if (matches(node)) {
            if (prev) {
                prev.next = node.next;
            } else {
                list.head = node.next;
            }
            if (node === list.tail) {
                list.tail = prev;
            }
            // Intentionally do NOT null `node.next`: an in-flight run() may hold this node and needs to advance.
            return true;
        }
        prev = node;
        node = node.next;
    }
    return false;
}
function insertByOrder(list, entry) {
    if (list.head === null) {
        list.head = entry;
        list.tail = entry;
        return;
    }
    if (entry.orderIndex >= list.tail.orderIndex) {
        list.tail.next = entry;
        list.tail = entry;
        return;
    }
    let prev = null;
    let node = list.head;
    while(node !== null && node.orderIndex <= entry.orderIndex){
        prev = node;
        node = node.next;
    }
    if (prev === null) {
        entry.next = list.head;
        list.head = entry;
    } else {
        entry.next = node;
        prev.next = entry;
    }
}
function createHooksCollection(hookName) {
    const list = {
        head: null,
        tail: null
    };
    _class_private_field_get(this, _hooks).set(hookName, list);
    return list;
}
