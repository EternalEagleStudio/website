import type { CellProperties } from '../../settings';
export declare const VALIDATOR_TYPE: 'autocomplete';
/**
 * The Autocomplete cell validator.
 *
 * @private
 * @param {*} value Value of edited cell.
 * @param {Function} callback Callback called with validation result.
 */
export declare function autocompleteValidator(this: CellProperties, value: unknown, callback: (valid: boolean) => void): void;
export declare namespace autocompleteValidator {
    var VALIDATOR_TYPE: "autocomplete";
}
/**
 * Validates a value against the cell's `source`. An empty value is checked against `allowEmpty`.
 * Any other value must match a source entry in strict mode, and is always valid otherwise.
 *
 * Strict mode is passed in rather than read from the cell meta, because the dropdown cell type is
 * strict whatever its meta says (DEV-2911).
 *
 * @private
 * @param {object} cellProperties The cell meta object. A function `source` is called on it.
 * @param {*} value Value of edited cell.
 * @param {Function} callback Callback called with validation result.
 * @param {boolean} strict Whether the value must match a source entry.
 */
export declare function validateAgainstSource(cellProperties: CellProperties, value: unknown, callback: (valid: boolean) => void, strict: boolean): void;
