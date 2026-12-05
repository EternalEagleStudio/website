import type { HotInstance } from '../../../core/types';
export declare const SELECTED_ITEM_CLASS = "ht-multi-select-editor-item-selected";
/**
 * Applies visual selection state and checks the checkbox.
 *
 * @param {HTMLLIElement} itemElement Dropdown row element.
 */
export declare function selectItem(itemElement: HTMLLIElement): void;
/**
 * Clears selection classes and unchecks the checkbox.
 *
 * @param {HTMLLIElement} itemElement Dropdown row element.
 */
export declare function deselectItem(itemElement: HTMLLIElement): void;
/**
 * Creates the wrapper div for the search input.
 */
export declare function createSearchInputWrapper({ root }: {
    root: Document;
}): HTMLDivElement;
/**
 * The class the search icon carried before icons became elements, when it was a `<div>` painted by an `iconsMap`
 * rule. Kept on the new `<i class="ht-icon ht-icon-search">` as a legacy hook for custom
 * stylesheets (`.ai/BREAKING-CHANGES.md`: a class Handsontable produces stays in the DOM); nothing
 * in the shipped CSS targets it any more.
 */
export declare const LEGACY_SEARCH_ICON_CLASS = "ht-multi-select-editor-search-icon";
/**
 * Creates the search icon element: a real `<i class="ht-icon ht-icon-search">` (`createIcon()`),
 * styled by the generic `.ht-icon-search` rule the theme engine generates for every icon slot, and
 * still carrying the legacy class name.
 */
export declare function createSearchIcon({ hotInstance }: {
    hotInstance: Pick<HotInstance, 'rootDocument' | 'themeManager'>;
}): HTMLElement;
/**
 * Re-applies the theme's current icon mapping to the search icon inside a dropdown's search-input
 * wrapper. The dropdown is built once per editor and reused, so without this a runtime `icons` remap
 * or theme switch would never reach the slot. A no-op unless the theme's icons revision moved.
 */
export declare function refreshSearchIcon({ hotInstance, wrapper }: {
    hotInstance: Pick<HotInstance, 'rootDocument' | 'themeManager'>;
    wrapper: HTMLElement;
}): void;
/**
 * Creates the search input element.
 */
export declare function createSearchInputElement({ root }: {
    root: Document;
}): HTMLInputElement;
/**
 * Creates the separator line element.
 */
export declare function createSeparatorElement({ root }: {
    root: Document;
}): HTMLElement;
/**
 * Creates the list element that holds dropdown items.
 */
export declare function createListElement({ root }: {
    root: Document;
}): HTMLUListElement;
/**
 * Gets the width of the dropdown.
 */
export declare function getDropdownWidth({ dropdownListElement }: {
    dropdownListElement: HTMLUListElement;
}): number;
/**
 * Deselects all items in the dropdown.
 */
export declare function deselectAllItems({ dropdownListElement }: {
    dropdownListElement: HTMLUListElement;
}): void;
/**
 * Defocuses the item at the given index.
 */
export declare function defocusItem({ dropdownListElement, index, }: {
    dropdownListElement: HTMLUListElement;
    index: number;
}): void;
/**
 * Focuses the item at the given index.
 */
export declare function focusItemAt({ dropdownListElement, index, }: {
    dropdownListElement: HTMLUListElement;
    index: number;
}): void;
/**
 * Disables the unchecked checkboxes in the dropdown.
 */
export declare function disableUncheckedCheckboxes({ dropdownListElement, }: {
    dropdownListElement: HTMLUListElement;
}): void;
/**
 * Enables all checkboxes in the dropdown.
 */
export declare function enableAllCheckboxes({ dropdownListElement, }: {
    dropdownListElement: HTMLUListElement;
}): void;
export interface CreateListItemElementOptions {
    rootDocument: Document;
    instanceId: string;
    itemKey?: string;
    itemValue: string;
    indexWithinList: number;
    checked?: boolean;
    disabled?: boolean;
    hotInstance: Pick<HotInstance, 'rootDocument' | 'themeManager'>;
}
/**
 * Creates a single dropdown row with a checkbox and label.
 */
export declare function createListItemElement({ rootDocument, instanceId, itemKey, itemValue, indexWithinList, checked, disabled, hotInstance, }: CreateListItemElementOptions): HTMLLIElement;
