import type { CellProperties } from '../../settings';
export declare const VALIDATOR_TYPE: 'checkbox';
/**
 * The Checkbox cell validator. A value is valid when it matches the cell's `checkedTemplate` or
 * `uncheckedTemplate` (the same case-insensitive match the checkbox renderer uses), or when it is
 * empty and `allowEmpty` is not `false`.
 *
 * The `checkbox` cell type does not apply it on its own – set `validator: 'checkbox'` to opt in, and
 * add `allowInvalid: false` to reject a value such as `'Ted'` pasted or autofilled into the cell
 * instead of storing it and marking the cell invalid (DEV-355). The cell type does not register it
 * either: `registerAllModules()` and `registerAllValidators()` do, and a modular build that registers
 * only `CheckboxCellType` also calls `registerValidator(checkboxValidator)`.
 *
 * @private
 * @param {*} value Value of edited cell.
 * @param {Function} callback Callback called with validation result.
 */
export declare function checkboxValidator(this: CellProperties, value: unknown, callback: (valid: boolean) => void): void;
export declare namespace checkboxValidator {
    var VALIDATOR_TYPE: "checkbox";
}
