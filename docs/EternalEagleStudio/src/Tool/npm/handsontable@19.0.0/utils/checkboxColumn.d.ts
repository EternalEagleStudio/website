import type { HotInstance } from '../core/types';
/**
 * The cell meta keys the checkbox helpers read.
 */
export interface CheckboxMeta {
    type?: unknown;
    readOnly?: unknown;
    checkedTemplate?: unknown;
    uncheckedTemplate?: unknown;
    locale?: unknown;
}
/**
 * Tells whether the cell meta describes a checkbox cell.
 *
 * @param {object} meta The cell meta.
 * @returns {boolean}
 */
export declare function isCheckboxMeta(meta: CheckboxMeta): boolean;
/**
 * Returns the values a checkbox cell stores, with the checkbox renderer's defaults.
 *
 * @param {object} meta The cell meta.
 * @returns {{ checked: *, unchecked: * }}
 */
export declare function getCheckboxTemplates(meta: CheckboxMeta): {
    checked: unknown;
    unchecked: unknown;
};
/**
 * Which of a checkbox cell's two templates a value stands for.
 */
export type CheckboxState = 'checked' | 'unchecked';
/**
 * Tells which template a value matches: the value is the template itself, or reads the same as it,
 * ignoring case – so `'TRUE'` and `'False'` stand for `true` and `false`, and `'YES'` for a `'yes'`
 * template. An exact match on either template wins over a case-insensitive one, so two templates that
 * differ only in letter case keep both states. The checkbox renderer and its Space/Enter toggle, the
 * checkbox value setter, the `checkbox` validator, the XLSX export, and the checkbox column helpers
 * below all match through this function, so they read a value the same way (DEV-355). The checkbox
 * column sort uses it too, but maps a case variant only onto a template the column defines; with the
 * default templates it keeps sorting by the default comparator. A new surface that reads checkbox
 * state calls it too.
 *
 * @param {*} value The cell value.
 * @param {object} meta The cell meta.
 * @returns {string|null} `'checked'`, `'unchecked'`, or `null` when the value matches neither template.
 */
export declare function matchCheckboxTemplate(value: unknown, meta: CheckboxMeta): CheckboxState | null;
/**
 * Tells whether a value renders as a checked checkbox (see `matchCheckboxTemplate()`).
 *
 * @param {*} value The cell value.
 * @param {object} meta The cell meta.
 * @returns {boolean}
 */
export declare function isCheckedValue(value: unknown, meta: CheckboxMeta): boolean;
/**
 * Returns the cell meta of a checkbox column's cell in a physical row, with the dynamic extension
 * applied (the `cells` function, `setCellMeta()` values, the `beforeGetCellMeta` and
 * `afterGetCellMeta` hooks). It resolves the row by its physical index, so a row the Filters plugin
 * filtered out (it has no visual index) still gets its own meta, not the column's: a read-only cell
 * stays read-only while it is filtered out. Nothing is stored for a cell that has no meta of its own.
 *
 * For a row without a visual index the hooks get the physical row index in the `visualRow` slot, the
 * way the Filters plugin stamps the cells it reads.
 *
 * @param {Core} hot The Handsontable instance.
 * @param {number} physicalRow Physical row index.
 * @param {number} column Visual column index.
 * @returns {object}
 */
export declare function getCheckboxCellMeta(hot: HotInstance, physicalRow: number, column: number): CheckboxMeta;
/**
 * Writes the checked or unchecked template into a checkbox column, for the given physical rows.
 * Rows with a visual index go through `setDataAtCell()` (validated, one `afterChange`); rows the
 * Filters plugin filtered out have no visual index and go through `setSourceDataAtCell()`. Cells that
 * are read-only, are not checkboxes, or already hold the value are skipped; each row's own cell meta
 * decides that, filtered-out rows included (see {@link getCheckboxCellMeta}).
 *
 * Run it inside one operation (`runOperation()` or `batch()`) so it is one undo step.
 *
 * @param {Core} hot The Handsontable instance.
 * @param {number} column Visual column index.
 * @param {number[]} physicalRows Physical row indexes.
 * @param {boolean} checked `true` to check, `false` to uncheck.
 * @param {string} source The change source.
 * @returns {number} The number of cells written.
 */
export declare function writeCheckboxColumn(hot: HotInstance, column: number, physicalRows: number[], checked: boolean, source: string): number;
