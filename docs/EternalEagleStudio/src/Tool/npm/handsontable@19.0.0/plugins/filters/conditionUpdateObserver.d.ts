import type { HotInstance } from '../../core/types';
import ConditionCollection from './conditionCollection';
import { ColumnDataMap } from './columnDataMap';
/**
 * Class which is designed for observing changes in condition collection. When condition is changed by user at specified
 * column it's necessary to update all conditions defined after this edited one.
 *
 * Object fires `update` hook for every column conditions change.
 *
 * @private
 * @class ConditionUpdateObserver
 */
declare class ConditionUpdateObserver {
    #private;
    /**
     * Handsontable instance.
     *
     * @type {Core}
     */
    hot: HotInstance;
    /**
     * Reference to the instance of {@link ConditionCollection}.
     *
     * @type {ConditionCollection}
     */
    conditionCollection: ConditionCollection;
    /**
     * Function which provide source data factory for specified column.
     *
     * @type {Function}
     */
    columnDataFactory: (physicalColumn: number, physicalRows?: number[]) => ColumnDataMap;
    /**
     * Function which turns the rows that match the conditions into the rows that survive them (the
     * Filters plugin passes them through `modifyFiltersMatchedRows` and normalizes the answer). It
     * runs once per list build, on a fresh `DataFilter` result, and gets the condition collection the
     * rows were matched with, so the blank test reads only the columns those conditions read.
     *
     * @type {Function}
     */
    matchedRowsModifier: (matchedRows: number[], conditionCollection: ConditionCollection) => number[];
    /**
     * Collected changes when grouping is enabled.
     *
     * @type {Array}
     * @default []
     */
    changes: number[];
    /**
     * Flag which determines if grouping events is enabled.
     *
     * @type {boolean}
     */
    grouping: boolean;
    /**
     * The latest known position of edited conditions at specified column index.
     *
     * @type {number}
     * @default -1
     */
    latestEditedColumnPosition: number;
    /**
     * The latest known order of conditions stack.
     *
     * @type {Array}
     */
    latestOrderStack: number[];
    /**
     * Initializes the observer with the Handsontable instance, a condition collection to watch, an optional factory for
     * column source data, and an optional function that adjusts the rows matching the conditions.
     */
    constructor(hot: HotInstance, conditionCollection: ConditionCollection, columnDataFactory?: (physicalColumn: number, physicalRows?: number[]) => ColumnDataMap, matchedRowsModifier?: (matchedRows: number[], conditionCollection: ConditionCollection) => number[]);
    /**
     * Enable grouping changes. Grouping is helpful in situations when a lot of conditions is added in one moment. Instead of
     * trigger `update` hook for every condition by adding/removing you can group this changes and call `flush` method to trigger
     * it once.
     */
    groupChanges(): void;
    /**
     * Flush all collected changes. This trigger `update` hook for every previously collected change from condition collection.
     */
    flush(): void;
    /**
     * Update all related states which should be changed after invoking changes applied to current column.
     *
     * @param {number} column The column index.
     * @param {*} [_conditionArgsChange] No longer used. A data change used to hand its value set in
     * here, which is what rewrote the column's condition behind the user's back (issue #6471). The
     * parameter is kept so the published typings keep accepting the old two-argument call.
     */
    updateStatesAtColumn(column: number, _conditionArgsChange?: unknown): void;
    /**
     * Destroy instance.
     */
    destroy(): void;
}
interface ConditionUpdateObserver {
    addLocalHook(key: string, callback: Function): this;
    removeLocalHook(key: string, callback: Function): this;
    runLocalHooks(key: string, ...args: unknown[]): void;
    clearLocalHooks(): this;
}
export default ConditionUpdateObserver;
