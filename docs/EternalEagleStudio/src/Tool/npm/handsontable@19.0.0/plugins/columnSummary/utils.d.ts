/**
 * Returns `true` if the value is an empty cell – `null`, `undefined`, or a string that is empty or holds only
 * whitespace. A non-numeric string such as `'abc'` is not blank.
 *
 * @param {*} value The value to check.
 * @returns {boolean}
 */
export declare function isBlank(value: unknown): boolean;
/**
 * Returns `true` if the value carries no number to calculate from – `null`, `undefined`, `NaN`, a
 * string that is empty or holds only whitespace, or a string that is not numeric.
 *
 * Booleans do carry a number: `true` is `1` and `false` is `0`, which is what makes a `sum` summary
 * over a `checkbox` column count the ticked boxes.
 *
 * @param {*} value The value to check.
 * @returns {boolean}
 */
export declare function holdsNoNumber(value: unknown): boolean;
/**
 * Rounds a number to a specific number of decimal places.
 *
 * @param {number} value The value to round.
 * @param {number|boolean|string|undefined} [option] Either a number of decimal places to round to, a boolean or "auto".
 * @returns {string|number} The (possibly) rounded number as a string (for displaying the correct precision).
 */
export declare function roundFloat(value: number | string | undefined, option: unknown): string | number | undefined;
