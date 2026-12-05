import type { HotInstance } from '../core/types';
import type { default as CellRange } from '../3rdparty/walkontable/src/cell/range';
/**
 * One cell to write, as `setDataAtCell()` takes it.
 */
type CellChange = [number, number, unknown];
/**
 * Collects the changes that fill every cell of every selection layer with one value.
 *
 * Both `Ctrl`/`Cmd`+`Enter` paths use this - the grid's own fill, and the one an open editor performs
 * when it saves. They shared nothing before, and answered the same keystroke differently: the editor
 * read only the layer holding the focus, so every other layer was left untouched (DEV-103).
 *
 * The returned list is meant for a single `setDataAtCell()` call. That matters beyond tidiness:
 * `UndoRedo` records one action per `afterChange`, and it has no batching, so committing per layer
 * would cost the user an undo step per layer for one keystroke.
 *
 * Skipped, as on every other populate path: `readOnly` cells, header-only layers, coordinates outside
 * the grid, a cell two layers both cover (written once), and a value the cell's schema refuses.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {*} value The value to write into every selected cell.
 * @param {CellRange[]} selectedRanges The selection layers to fill.
 * @param {number} [skipRow] Visual row of a cell to leave out - the cell the value came from.
 * @param {number} [skipColumn] Visual column of that cell.
 * @returns {Array[]} Changes in the `[row, column, value]` form `setDataAtCell()` takes.
 */
export declare function collectSelectionFillChanges(hot: HotInstance, value: unknown, selectedRanges: CellRange[], skipRow?: number | null, skipColumn?: number | null): CellChange[];
/**
 * Answers whether `Ctrl`/`Cmd`+`Enter` over this selection would write to any cell other than the one
 * named by `row`/`column`.
 *
 * Three callers need this exact question, and each used to answer it from the active layer alone, so
 * a selection whose focused layer held a single cell read as "nothing else to fill" however many
 * other layers it had. The editor then did nothing at all: the text editor inserted a line break, and
 * the unchanged-edit guard treated the keystroke as a plain `Enter`.
 *
 * The answer is derived from the cells themselves rather than from a layer count, so a layer that
 * contributes nothing - all `readOnly`, a header, or a repeat of the same cell - correctly reads as
 * nothing to fill. The walk stops at the first cell that would be written, so a gate asking this on
 * every keystroke does not pay for the rest of the selection.
 *
 * The value matters, because whether a cell accepts it is part of the answer: a plain value cannot
 * land on a cell holding an object. So the caller passes what it would actually write.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {*} value The value that would be written.
 * @param {number} row Visual row of the cell the value comes from.
 * @param {number} column Visual column of that cell.
 * @returns {boolean}
 */
export declare function selectionFillsOtherCells(hot: HotInstance, value: unknown, row: number | null, column: number | null): boolean;
export {};
