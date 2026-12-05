import type { HotInstance } from '../../../core/types';
import { BaseComponent } from './_base';
import { MultipleSelectUI } from '../ui/multipleSelect';
import type { BaseUI } from '../ui/_base';
interface ConditionEntry {
    name: string;
    args: unknown[];
    [key: string]: unknown;
}
interface ConditionStack {
    column: number;
    conditions: ConditionEntry[];
    [key: string]: unknown;
}
interface FilteredRow {
    row: number;
    value: unknown;
    meta: {
        visualRow: number;
        visualCol: number;
        [key: string]: unknown;
    };
    [key: string]: unknown;
}
export interface StateInfo {
    editedConditionStack: ConditionStack;
    dependentConditionStacks: ConditionStack[];
    filteredRowsFactory: (physicalColumn: number, conditionsStack?: ConditionStack) => FilteredRow[];
    columnValuesFactory?: (physicalColumn: number) => FilteredRow[];
    [key: string]: unknown;
}
/**
 * @private
 * @class ValueComponent
 */
export declare class ValueComponent extends BaseComponent {
    #private;
    /**
     * Narrowed element list — ValueComponent only ever holds MultipleSelectUI instances.
     */
    elements: BaseUI[];
    /**
     * The name of the component.
     *
     * @type {string}
     */
    name: string | (() => string);
    /**
     * Whether to uncheck filtered queries.
     *
     * @type {string}
     */
    searchMode: unknown;
    /**
     * Initializes the value component with the given ID, display name, search mode, and optional visibility predicate.
     */
    constructor(hotInstance: HotInstance, options: {
        id: string;
        name: string | (() => string);
        searchMode: unknown;
        hiddenWhen?: (() => boolean);
    });
    /**
     * Register all necessary hooks.
     *
     * @private
     */
    registerHooks(): void;
    /**
     * Destroy the component and take its `modifyFiltersMultiSelectValue` listener off the grid.
     *
     * The plugin builds a new component on every enable, so a listener left behind would run
     * the formatter once more on the label the next one already formatted.
     */
    destroy(): void;
    /**
     * Gets the list of elements from which the component is built.
     *
     * @returns {BaseUI[]}
     */
    getElements(): (import("../ui/input").InputUI | import("../ui/link").LinkUI | MultipleSelectUI | null)[];
    /**
     * Set state of the component.
     *
     * @param {object} value The component value.
     */
    setState(value?: {
        command: {
            key: string;
        };
        args: unknown[];
        itemsSnapshot: Record<string, unknown>[];
    }): void;
    /**
     * Export state of the component (get selected filter and filter arguments).
     *
     * @returns {object} Returns object where `command` key keeps used condition filter and `args` key its arguments.
     */
    getState(): {
        command: {
            key: string;
        };
        args: unknown[];
        itemsSnapshot: unknown[];
    };
    /**
     * Update state of component.
     *
     * @param {object} stateInfo Information about state containing stack of edited column,
     * stack of dependent conditions and the data factory. It's described by object containing keys:
     * `editedConditionStack`, `dependentConditionStacks` and `filteredRowsFactory`.
     */
    updateState(stateInfo: StateInfo): void;
    /**
     * Get multiple select element.
     *
     * @returns {MultipleSelectUI}
     */
    getMultipleSelectElement(): MultipleSelectUI;
    /**
     * Get object descriptor for menu item entry.
     *
     * @returns {object}
     */
    getMenuItemDescriptor(): {
        key: string;
        name: string | (() => string);
        isCommand: boolean;
        disableSelection: boolean;
        hidden: () => boolean;
        renderer: (hot: HotInstance, wrapper: HTMLTableCellElement, row: number, col: number, prop: string | number, value: string) => HTMLTableCellElement;
    };
    /**
     * Reset elements to their initial state.
     */
    reset(): void;
    /**
     * Gets the values the list is built from for the currently selected column. The plugin decides
     * which rows those are - a filtered column skips its own conditions (issue #12226).
     *
     * @returns {Array} Array of objects with `value` and `meta`, one per row.
     * @private
     */
    _getColumnVisibleValues(): Record<string, unknown>[];
}
export {};
