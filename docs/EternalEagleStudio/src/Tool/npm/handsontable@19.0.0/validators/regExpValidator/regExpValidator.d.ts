/**
 * Wraps a regular expression in a validator function.
 *
 * @private
 * @param {RegExp} expression The regular expression that a valid value must match.
 * @returns {Function} The validator function.
 */
export declare function regExpValidator(expression: RegExp): (cellValue: unknown, validatorCallback: (valid: boolean) => void) => void;
