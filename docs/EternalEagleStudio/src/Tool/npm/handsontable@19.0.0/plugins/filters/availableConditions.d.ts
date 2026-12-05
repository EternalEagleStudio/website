/**
 * A data type that has its own "Filter by condition" list.
 */
export type AvailableConditionsDataType = 'text' | 'numeric' | 'date' | 'intl-date' | 'intl-time' | 'intl-datetime';
/**
 * An allow-list of condition names, shown in this order. `'---------'` adds a separator.
 */
export type AvailableConditionsList = readonly string[];
/**
 * The default list for the column's data type, minus the listed condition names.
 */
export interface AvailableConditionsExclusion {
    exclude: readonly string[];
}
/**
 * One rule that applies to a single column.
 */
export type AvailableConditionsRule = AvailableConditionsList | AvailableConditionsExclusion;
/**
 * The `availableConditions` setting: one rule, or one rule per data type.
 */
export type AvailableConditions = AvailableConditionsRule | Partial<Record<AvailableConditionsDataType, AvailableConditionsRule>>;
/**
 * A problem found in an `availableConditions` setting, reported as a console warning.
 */
export type AvailableConditionsProblem = {
    kind: 'unknownName';
    name: string;
} | {
    kind: 'unknownDataType';
    dataType: string;
};
/**
 * Checks if the value is a valid `availableConditions` setting.
 *
 * An object that has an `exclude` key is read as a rule, any other object as a per-type map, so a
 * per-type map cannot carry `exclude`. A per-type entry set to `undefined` keeps that type's stock
 * list. A per-type key no condition list exists for does not make the setting invalid: it is ignored,
 * and `findAvailableConditionsProblems()` reports it.
 *
 * @param {*} value The setting value.
 * @returns {boolean}
 */
export declare function isAvailableConditionsSetting(value: unknown): boolean;
/**
 * Picks the rule that applies to a column of the given data type.
 *
 * @param {*} setting A valid `availableConditions` setting.
 * @param {string} dataType The data type of the column's condition list.
 * @returns {Array|object|undefined} The rule, or `undefined` when the stock list applies.
 */
export declare function resolveAvailableConditionsRule(setting: unknown, dataType: string): AvailableConditionsRule | undefined;
/**
 * Lists the names and per-type keys of a valid setting that match nothing.
 *
 * A name no data type offers is almost always a typo, in an allow-list and in an exclusion alike.
 * A name some other data type offers is not reported here: in an exclusion it is how one rule covers
 * columns of every type, and in an allow-list only the column it applies to can tell.
 *
 * @param {*} setting A valid `availableConditions` setting.
 * @param {object} lists The stock condition names per data type.
 * @param {string} separator The separator entry, which is not a name.
 * @returns {object[]}
 */
export declare function findAvailableConditionsProblems(setting: unknown, lists: Record<string, string[]>, separator: string): AvailableConditionsProblem[];
/**
 * Applies a rule to the default condition names of a data type.
 *
 * The first default name (the "none" condition) always stays first, because the condition select
 * resets to its first item. An allow-list can only pick names from the defaults; any other name is
 * dropped. Excluding a name the defaults do not have changes nothing, so a single grid-level
 * exclusion can cover columns of every type.
 *
 * @param {string[]} defaultNames The stock condition names for the data type, "none" first.
 * @param {Array|object} rule The rule to apply.
 * @param {string} separator The separator entry.
 * @returns {string[]}
 */
export declare function applyAvailableConditionsRule(defaultNames: string[], rule: AvailableConditionsRule, separator: string): string[];
/**
 * Lists the allow-listed names a column's rule picks that its condition list does not offer.
 *
 * @param {Array|object|undefined} rule The rule that applies to the column.
 * @param {string[]} defaultNames The stock condition names of the column's list.
 * @param {string} separator The separator entry, which is not a name.
 * @returns {string[]}
 */
export declare function findOffListNames(rule: AvailableConditionsRule | undefined, defaultNames: string[], separator: string): string[];
