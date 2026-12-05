import type { HookCallback } from '../../core/hooks/bucket';
import type { HotInstance } from '../../core/types';
export type MenuName = 'contextMenu' | 'dropdownMenu';
export interface MenuEntriesPlacement {
    /**
     * Whether the entries join the menu's default item list, the one shown when the menu option is
     * `true`. With `false`, an entry reaches the menu only when the menu option lists its key, in the
     * array form or the object form, and nothing is added otherwise. Defaults to `true`.
     */
    inDefaults?: boolean;
    /**
     * Order index of the hook callback that adds the entries. See `BasePlugin#addHook`.
     */
    orderIndex?: number;
}
export type MenuEntriesTargets = Partial<Record<MenuName, MenuEntriesPlacement>>;
interface HookOwner {
    hot: HotInstance;
    addHook(name: string, callback: HookCallback, orderIndex?: number): void;
}
/**
 * Registers a plugin's menu entries in the context menu, the dropdown menu, or both, from one
 * definition. Each targeted menu calls `createEntries` on every build of its items, so `createEntries`
 * must return new objects on every call. Entries that join the default list are preceded by a
 * separator. An empty list adds nothing, the separator included.
 *
 * Call it from `enablePlugin()`. The hooks go through the plugin's `addHook()`, so disabling the
 * plugin removes the entries from both menus.
 *
 * @param {BasePlugin} plugin The plugin that owns the entries.
 * @param {Function} createEntries Returns new menu entries, each with its `key`.
 * @param {object} targets The menus to add the entries to, keyed by menu name, each with its placement.
 */
export declare function registerMenuEntries(plugin: HookOwner, createEntries: () => Array<{
    key: string;
}>, targets: MenuEntriesTargets): void;
export {};
