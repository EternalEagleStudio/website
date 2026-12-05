import { MENU_ITEM_MIXED, type MenuItemCheckedState } from '../utils';
interface CellRangeLike {
    getTopStartCorner(): {
        row: number | null;
        col: number | null;
    };
    getBottomEndCorner(): {
        row: number | null;
        col: number | null;
    };
}
export { MENU_ITEM_MIXED, type MenuItemCheckedState };
export interface MenuItemLike {
    name?: string;
    disabled?: boolean | (() => boolean);
    disableSelection?: boolean;
    submenu?: Record<string, unknown>;
    hidden?: boolean | (() => boolean);
    checkable?: boolean;
    /**
     * Marks a checkable item as one of a set the user picks exactly one of, so it is announced as
     * `menuitemradio`. Internal: the sheets bar's all-sheets menu sets it.
     */
    radio?: boolean;
    checked?: MenuItemCheckedState | (() => MenuItemCheckedState);
    [key: string]: unknown;
}
/**
 * @param {CellRange[]} selRanges An array of the cell ranges.
 * @returns {object[]}
 */
export declare function normalizeSelection(selRanges: CellRangeLike[]): {
    start: {
        row: number | null;
        col: number | null;
    };
    end: {
        row: number | null;
        col: number | null;
    };
}[];
/**
 * Check if the provided element is a submenu opener.
 *
 * @param {object} itemToTest Item element.
 * @returns {boolean}
 */
export declare function isItemSubMenu(itemToTest: MenuItemLike): boolean;
/**
 * Check if the provided element is a menu separator.
 *
 * @param {object} itemToTest Item element.
 * @returns {boolean}
 */
export declare function isItemSeparator(itemToTest: MenuItemLike): boolean;
/**
 * Check if the provided element presents the disabled menu item.
 *
 * @param {object} itemToTest Item element.
 * @param {object} hot The context for the item function.
 * @returns {boolean}
 */
export declare function isItemDisabled(itemToTest: MenuItemLike, hot: Record<string, unknown>): boolean;
/**
 * Check if the provided element presents the disabled selection menu item.
 *
 * @param {object} itemToTest Item element.
 * @returns {boolean}
 */
export declare function isItemSelectionDisabled(itemToTest: MenuItemLike): boolean;
/**
 * @param {HTMLElement} cell The HTML cell element to check.
 * @returns {boolean}
 */
export declare function isSeparator(cell: HTMLElement): boolean;
/**
 * @param {HTMLElement} cell The HTML cell element to check.
 * @returns {boolean}
 */
export declare function hasSubMenu(cell: HTMLElement): boolean;
/**
 * @param {HTMLElement} cell The HTML cell element to check.
 * @returns {boolean}
 */
export declare function isDisabled(cell: HTMLElement): boolean;
/**
 * @param {HTMLElement} cell The HTML cell element to check.
 * @returns {boolean}
 */
export declare function isSelectionDisabled(cell: HTMLElement): boolean;
/**
 * @param {object} item The object which describes the context menu item properties.
 * @param {Core} instance The Handsontable instance.
 * @returns {boolean}
 */
export declare function isItemHidden(item: MenuItemLike, instance: Record<string, unknown>): boolean;
/**
 * Removes menu separators from the context menu items collection.
 *
 * @param {object[]} items The context menu items collection.
 * @param {string} separator The string which identifies the context menu separator item.
 * @returns {object[]}
 */
export declare function filterSeparators(items: MenuItemLike[], separator?: string): MenuItemLike[];
/**
 * Check if the provided element presents the checkboxable menu item.
 *
 * Declaring `checked` is enough. An item that draws a check mark has to be announced as a
 * checkbox, or the mark is visible with nothing behind it: `aria-checked` is only valid on
 * `menuitemcheckbox`, so leaving such an item as a plain `menuitem` makes its two states
 * indistinguishable to a screen reader.
 *
 * @param {object} itemToTest Item element.
 * @returns {boolean}
 */
export declare function isItemCheckable(itemToTest: MenuItemLike): boolean;
/**
 * Check if the provided element presents the menu item that is currently checked.
 *
 * @param {object} itemToTest Item element.
 * @param {object} hot The context for the item function.
 * @returns {boolean}
 */
export declare function isItemChecked(itemToTest: MenuItemLike, hot: Record<string, unknown>): boolean;
/**
 * Resolves the check-mark state of the provided menu item.
 *
 * Three states, not two: an item whose selection is partly on reports `MENU_ITEM_MIXED`, which the
 * renderer draws as a dash and passes to `aria-checked` verbatim. Anything other than `true` or
 * that one literal is `false`, so an item written against the two-state API is unaffected.
 *
 * @param {object} itemToTest Item element.
 * @param {object} hot The context for the item function.
 * @returns {boolean|string}
 */
export declare function getItemCheckedState(itemToTest: MenuItemLike, hot: Record<string, unknown>): MenuItemCheckedState;
