import type { HotInstance } from '../../../core/types';
import type { BaseUIOptions } from './_base';
import { BaseUI } from './_base';
import { InputUI } from './input';
import { LinkUI } from './link';
interface SelectItem {
    checked: boolean;
    value: unknown;
    visualValue?: string;
    [key: string]: unknown;
}
/**
 * @private
 * @class MultipleSelectUI
 */
export declare class MultipleSelectUI extends BaseUI {
    #private;
    /**
     * Returns the default configuration options for the multiple select UI component.
     */
    static get DEFAULTS(): BaseUIOptions;
    /**
     * Initializes the multiple select UI component, creates child input and link components, and registers event hooks.
     */
    constructor(hotInstance: HotInstance, options: Record<string, unknown>);
    /**
     * Gets the instance of the internal Handsontable that acts here as a listbox component.
     *
     * @returns {Handsontable}
     */
    getItemsBox(): HotInstance | null;
    /**
     * Register all necessary hooks.
     */
    registerHooks(): void;
    /**
     * Set available options.
     *
     * @param {Array} items Array of objects with `checked` and `label` property.
     */
    setItems(items: Record<string, unknown>[]): void;
    /**
     * Set element value. Recorded whole, so the values the item list cannot show are not lost.
     *
     * @param {*} value The selected values.
     */
    setValue(value: unknown): void;
    /**
     * Record whether an empty selection is the user's own doing.
     *
     * An empty box with an empty list reads the same whether the column filters nothing or excludes
     * everything, and only the caller knows which. `setItems()` and `setValue()` reset the answer to
     * "filters nothing", so this runs after them - see `ValueComponent.setState()`, the one place
     * that can tell the two apart.
     *
     * @param {boolean} cleared `true` when the empty selection means "exclude everything".
     */
    setCleared(cleared: boolean): void;
    /**
     * Set a locale for the component.
     *
     * @param {string} locale Locale used for filter actions performed on data, ie. `en-US`.
     */
    setLocale(locale: string): void;
    /**
     * Get a locale for the component.
     *
     * @returns {string}
     */
    getLocale(): string;
    /**
     * Get all available options.
     *
     * @returns {Array}
     */
    getItems(): SelectItem[];
    /**
     * Get element value.
     *
     * The list only ever holds the values present in the rows that pass the other columns' filters,
     * so a selected value whose rows are currently filtered out has no checkbox to read. Those values
     * are carried through untouched instead of being dropped - otherwise confirming the menu would
     * silently shrink the column's condition to whatever happens to be on screen.
     *
     * @returns {Array} Array of selected values.
     */
    getValue(): unknown[];
    /**
     * Gets the instance of the search input element.
     *
     * @returns {InputUI}
     */
    getSearchInputElement(): InputUI | null;
    /**
     * Gets the instance of the "select all" link element.
     *
     * @returns {LinkUI}
     */
    getSelectAllElement(): LinkUI | null;
    /**
     * Gets the instance of the "clear" link element.
     *
     * @returns {LinkUI}
     */
    getClearAllElement(): LinkUI | null;
    /**
     * Check if all values listed in element are selected.
     *
     * @returns {boolean}
     */
    isSelectedAllValues(): boolean;
    /**
     * Build DOM structure.
     */
    build(): void;
    /**
     * Focus element.
     */
    focus(): void;
    /**
     * Clears the list's cell selection, so a reopened menu shows no focus ring on the item the user
     * left focused earlier. The checked values are untouched - only the highlight goes. Tabbing out of
     * the list already does this; the menu closing is the other way the list stops being focused.
     */
    deselect(): void;
    /**
     * Reset DOM structure.
     */
    reset(): void;
    /**
     * Update DOM structure.
     */
    update(): void;
    /**
     * Destroy instance.
     */
    destroy(): void;
}
export default MultipleSelectUI;
