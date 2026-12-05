/**
 * The storage type for hook listeners. `(...args: never[]) => unknown` is the "top type" of
 * functions: every function is assignable to it (parameter contravariance -- `never` is assignable
 * to every type), yet it cannot be invoked without a deliberate cast. This lets the hooks system
 * accept any correctly-typed listener without resorting to `any`, while confining the unavoidable
 * dynamically-typed call to a single cast at the dispatch boundary (`fastCall`).
 */
export type HookCallback = (...args: never[]) => unknown;
/**
 * The key under which a function that only forwards to a hook callback names that callback. The Angular
 * wrapper's zone wrapper sets it, so the bucket treats the wrapper and the callback as one listener: a
 * callback the app registers twice, once through its settings and once through `addHook()`, still runs once,
 * and `removeHook()` with the callback removes the wrapper too. `Symbol.for()` keeps the key the same across
 * the separately bundled wrapper and core without an import.
 */
export declare const FORWARDED_HOOK_CALLBACK: unique symbol;
export interface HookEntry {
    callback: HookCallback;
    orderIndex: number;
    runOnce: boolean;
    initialHook: boolean;
    /**
     * Whether a settings object registered the entry (`updateSettings()` or the grid's initial settings).
     * Only such an entry can be removed by a hook set to `null` in the settings (`removeFromSettings()`).
     * An entry that `add()` met again from any other registration, `addHook()` included, loses the mark,
     * so the settings can never remove a listener that was added through the API. It also stops being the
     * fixed settings entry (`initialHook`), so the next function the settings pass is added beside it instead
     * of replacing it. A `runOnce` registration (`addHookOnce()`) is dropped as a duplicate and claims nothing.
     */
    fromSettings: boolean;
    /**
     * The callback the entry stands for (`callbackIdentity()`), kept in step with `callback`. Every identity
     * test of the bucket compares it, so a forwarding function and the callback it names are one listener.
     */
    identity: unknown;
    /**
     * Intrusive singly-linked-list pointer to the next entry. The entry IS the list node (no wrapper
     * object) so dispatch reads `entry.callback` with a single indirection. `null` marks the tail.
     */
    next: HookEntry | null;
}
/**
 * A per-hook singly-linked list. `head`/`tail` allow O(1) append; dispatch walks `head` → `next`.
 */
interface HookList {
    head: HookEntry | null;
    tail: HookEntry | null;
}
/**
 * The class represents a collection that allows to manage hooks (add, remove).
 *
 * Storage is a `Map<hookName, singly-linked list of entries>`. Removal is a true delete (relink) — there
 * is no soft-delete `skip` flag and no periodic compaction. An in-flight `run()` stays correct because it
 * reads `entry.next` fresh after each callback (a later entry removed mid-run is skipped) and never nulls a
 * removed node's `next` (a callback removing itself can still advance).
 *
 * @class HooksBucket
 */
export declare class HooksBucket {
    #private;
    /**
     * Initializes the bucket and pre-creates empty hook collections for all currently registered hook names.
     */
    constructor();
    /**
     * Gets the internal linked list for the provided hook name. Used by the dispatcher (`Hooks#runHandlers`)
     * to walk entries without materializing an array on the hot path.
     *
     * @param {string} hookName The name of the hook.
     * @returns {HookList|null}
     */
    getList(hookName: string): HookList | null;
    /**
     * Gets all live hooks for the provided hook name as an array, in execution order. The returned entries are
     * the live list nodes (not copies), so an in-place `addAsFixed` callback swap is reflected in a
     * previously returned array — relied on by the framework wrappers.
     *
     * @param {string} hookName The name of the hook.
     * @returns {HookEntry[]}
     */
    getHooks(hookName: string): HookEntry[];
    /**
     * Adds a new hook to the collection.
     *
     * @param {string} hookName The name of the hook.
     * @param {Function} callback The callback function to add.
     * @param {{ orderIndex?: number, runOnce?: boolean, initialHook?: boolean, fromSettings?: boolean }} options The
     * options object.
     */
    add(hookName: string, callback: HookCallback, options?: {
        orderIndex?: number;
        runOnce?: boolean;
        initialHook?: boolean;
        fromSettings?: boolean;
    }): void;
    /**
     * Checks if there are any live hooks for the provided hook name.
     *
     * @param {string} hookName The name of the hook.
     * @returns {boolean}
     */
    has(hookName: string): boolean;
    /**
     * Removes a hook from the collection (true delete). Returns `true` if the callback was found and removed,
     * `false` otherwise.
     *
     * @param {string} hookName The name of the hook.
     * @param {*} callback The callback function to remove.
     * @returns {boolean}
     */
    remove(hookName: string, callback: HookCallback): boolean;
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
     */
    removeFromSettings(hookName: string): number;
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
     */
    replaceFromSettings(hookName: string, callback: HookCallback | HookCallback[]): void;
    /**
     * Destroys the bucket.
     */
    destroy(): void;
}
export {};
