import type { HotInstance } from '../../../core/types';
import type { SheetDescriptor } from '../sheetModel';
/**
 * Callbacks the per-tab menu drives on the plugin.
 */
export interface TabMenuActions {
    remove: (id: number) => void;
    duplicate: (id: number) => void;
    rename: (id: number) => void;
    moveRight: (id: number) => void;
    moveLeft: (id: number) => void;
}
/**
 * Everything the per-tab menu needs to know about the tab it was opened from.
 */
export interface TabMenuOptions {
    sheetId: number;
    sheetName: string;
    selectFirstItem: boolean;
    /**
     * The element the menu hangs from, when that is not the control it was opened from. A sheet
     * tab is the control — it takes the focus and carries the popup semantics — while the menu
     * itself lines up under the trigger glyph inside it.
     */
    positionTarget?: HTMLElement;
    /**
     * Looks the focus target up again when the menu closes. A command can rebuild the tab the menu
     * was opened from — moving a sheet repaints the strip — and a detached node cannot take focus.
     */
    resolveFocusTarget?: () => HTMLElement | null;
    canMoveLeft: boolean;
    canMoveRight: boolean;
    canRemove: boolean;
    actions: TabMenuActions;
}
/**
 * Owns the per-tab dropdown and the all-sheets menu, both built on the shared `Menu`
 * component (auto keyboard navigation, viewport-aware positioning).
 *
 * Each menu is one `Menu` instance for the life of the plugin, refilled on every opening. The
 * shared component adds an `afterSetTheme` hook to the grid when it is built and removes it in
 * `destroy()`.
 */
export declare class SheetsBarMenus {
    #private;
    /**
     * Binds the menus to the host instance.
     */
    constructor(hot: HotInstance);
    /**
     * Opens the per-tab actions menu below the tab it belongs to.
     *
     * @param {HTMLElement} anchor The control the menu was opened from — the tab, which takes the
     *   focus back when the menu closes.
     * @param {object} options The tab's identity, its move affordances, and the action callbacks.
     */
    openTabMenu(anchor: HTMLElement, options: TabMenuOptions): void;
    /**
     * Opens the all-sheets list anchored below the `≡` control.
     */
    openAllSheetsMenu(anchor: HTMLElement, sheets: SheetDescriptor[], onSelect: (id: number) => void, selectFirstItem: boolean): void;
    /**
     * Closes the open menu, if any, and destroys both menus.
     */
    destroy(): void;
    /**
     * Whether one of the menus is open.
     *
     * @returns {boolean} `true` while a menu is open.
     */
    isOpened(): boolean;
    /**
     * Closes the menu that is open, if any.
     */
    close(): void;
}
