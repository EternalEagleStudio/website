import type { HotInstance } from '../../core/types';
interface CellRangeLike {
    forAll(callback: (row: number, col: number) => void | boolean): void;
}
/**
 * The third state of a checkable menu item, for a selection that is only partly on. Maps to
 * `aria-checked="mixed"`. Declared here, not in `menu/utils.ts`, because that module reaches this one
 * through `predefinedItems`, so a value import the other way is a cycle. `menu/utils.ts` re-exports it.
 */
export declare const MENU_ITEM_MIXED = "mixed";
export type MenuItemCheckedState = boolean | typeof MENU_ITEM_MIXED;
/**
 * @param {string|string[]|undefined} className The full element class name to process.
 * @param {string} alignment The alignment class name to compare with.
 * @returns {string}
 */
export declare function prepareVerticalAlignClass(className: string | string[] | undefined, alignment: string): string;
/**
 * @param {string|string[]|undefined} className The full element class name to process.
 * @param {string} alignment The alignment class name to compare with.
 * @returns {string}
 */
export declare function prepareHorizontalAlignClass(className: string | string[] | undefined, alignment: string): string;
/**
 * Picks the alignment class names out of a cell `className`, leaving every other class name behind.
 *
 * The class names are compared token by token, so a custom class that merely contains an alignment
 * name (`htTopBar`) is not an alignment one. The original order is kept.
 *
 * @param {string|string[]|undefined} className The full cell class name.
 * @returns {string|undefined} The alignment class names joined by a space, or `undefined` when the cell has none.
 */
export declare function getAlignmentClassNames(className: string | string[] | undefined): string | undefined;
/**
 * @param {CellRange[]} ranges An array of the cell ranges.
 * @param {Function} callback The callback function.
 * @returns {object}
 */
export declare function getAlignmentClasses<T = string>(ranges: CellRangeLike[], callback: (row: number, col: number) => T): Record<number, T[]>;
/**
 * @param {CellRange[]} ranges An array of the cell ranges.
 * @param {Function} callback The callback function.
 * @returns {object}
 */
export declare function getReadOnlyStates(ranges: CellRangeLike[], callback: (row: number, col: number) => boolean): Record<number, boolean[]>;
/**
 * @param {CellRange[]} ranges An array of the cell ranges.
 * @param {string} type The type of the alignment axis ('horizontal' or 'vertical').
 * @param {string} alignment CSS class name to add.
 * @param {Function} cellDescriptor The function which fetches the cell meta object based in passed coordinates.
 * @param {Function} propertySetter The function which contains logic for added/removed alignment.
 */
export declare function align(ranges: CellRangeLike[], type: string, alignment: string, cellDescriptor: (row: number, col: number) => Record<string, unknown>, propertySetter: (row: number, col: number, key: string, value: string) => void): void;
/**
 * Reports whether every, no, or only some of the selected cells satisfy the comparator. Use it for a
 * check mark; `checkSelectionConsistency()` answers "at least one", which marks a partly-on
 * selection as fully on. Stops as soon as both a match and a non-match are seen.
 *
 * The comparator returns `null` for a cell that does not take part, such as a hidden cell under a
 * merged block. Only `null` skips a cell: any other falsy value, `undefined` included, is a
 * non-match, so a comparator that returns an unset `meta.readOnly` still reads a writable cell as
 * "no". A selection in which no cell takes part reports `false`.
 *
 * @param {CellRange[]} ranges An array of the cell ranges.
 * @param {Function} comparator The comparator function.
 * @returns {boolean|string}
 */
export declare function getSelectionCheckState(ranges: CellRangeLike[], comparator: (row: number, col: number) => boolean | null): MenuItemCheckedState;
/**
 * @param {CellRange[]} ranges An array of the cell ranges.
 * @param {Function} comparator The comparator function.
 * @returns {boolean}
 */
export declare function checkSelectionConsistency(ranges: CellRangeLike[], comparator: (row: number, col: number) => boolean): boolean;
/**
 * Returns document offset based on the passed element. If the document objects between element and the
 * base document are not the same the offset as top and left properties will be returned.
 *
 * @param {Element} elementToCheck The element to compare with Document object.
 * @param {Document} baseDocument The base Document object.
 * @returns {{ top: number, left: number }}
 */
export declare function getDocumentOffsetByElement(elementToCheck: HTMLElement, baseDocument: Document): {
    top: number;
    left: number;
};
/**
 * Prepares comparator function consumable by checkSelectionConsistency
 * Comparator function checks if the cell has the provided class name.
 *
 * @param  {string} htClassName The class name to check.
 * @returns {Function} Returns the comparator function.
 * Use with .bind, .call or .apply to pass the Handsontable instance.
 */
export declare function getAlignmentComparatorByClass(htClassName: string): (this: HotInstance, row: number, col: number) => boolean;
/**
 * Prefixes a label with the check mark the context menu draws for a checked item.
 *
 * Legacy, and unused by Handsontable itself: a menu item carries its state in the `checked` option
 * and the item renderer builds the mark as a DOM node, because a label built here reaches
 * `innerHTML` and throws under a CSP enforcing Trusted Types (DEV-2650). Kept, and not deprecated,
 * because this module ships with a declaration file next to it, so `moduleResolution: node`
 * resolves it whatever the package `exports` map says - a caller cannot be assumed not to exist.
 *
 * @param {string} label The label text.
 * @returns {string}
 */
export declare function markLabelAsSelected(label: string): string;
export {};
