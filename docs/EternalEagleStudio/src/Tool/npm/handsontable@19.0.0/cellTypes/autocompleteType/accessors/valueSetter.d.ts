import type { CellProperties, ChangeSource } from '../../../settings';
/**
 * The slice of the grid instance the setter reads while resolving a value.
 */
export type SetterContext = {
    getSourceDataAtCell: (row: number, col: number) => unknown;
    toPhysicalRow: (row: number) => number;
    toPhysicalColumn: (col: number) => number;
};
/**
 * The cell meta fields the setter reads. Derived from `CellProperties` so the two cannot drift,
 * and narrowed to these three so a caller need not build a whole meta object.
 */
export type ChoiceMeta = Pick<CellProperties, 'source' | 'allowHtml' | 'sourceLabel'>;
/**
 * Defines what value is set to an autocomplete-typed cell.
 *
 * A cell whose `source` holds key/value entries stores the entry itself, not the label shown for
 * it. The editor resolves typed text into that entry, so text arriving any other way is resolved
 * here the same way - through `findChoiceByDisplayedValue()`, the one rule both paths share.
 * Without it, a label that came from a `text/plain` paste (which is what
 * <kbd>Cmd/Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>V</kbd> and any paste from another application deliver)
 * or from `setDataAtCell()` was stored as a bare string among objects, and a `strict` column then
 * marked it invalid (DEV-57).
 *
 * @param {*} newValue The value to be set.
 * @param {number} row The visual row index.
 * @param {number} column The visual column index.
 * @param {object} [cellMeta] The cell meta object.
 * @param {string} [source] The change source, so an undo or redo can be recognized.
 * @returns {*} The new value to be set.
 */
export declare function valueSetter(this: SetterContext, newValue: unknown, row: number, column: number, cellMeta?: ChoiceMeta, source?: ChangeSource): unknown;
