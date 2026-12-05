import type { CellProperties } from '../../settings';
export declare const VALIDATOR_TYPE: 'dropdown';
/**
 * The Dropdown cell validator.
 *
 * A dropdown is always strict, so a value must match a `source` entry whatever `strict` value the
 * cell meta carries.
 *
 * @private
 * @param {*} value Value of edited cell.
 * @param {Function} callback Callback called with validation result.
 */
export declare function dropdownValidator(this: CellProperties, value: unknown, callback: (valid: boolean) => void): void;
export declare namespace dropdownValidator {
    var VALIDATOR_TYPE: "dropdown";
}
