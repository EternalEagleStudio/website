import type { CellSnapshot, CellStyleSnapshot } from './model';
/**
 * The formatting a writer gives a cell, the three fields a style index or an ExcelJS style is
 * built from.
 */
export interface CellFormatting {
    numFmt: string | null;
    style: CellStyleSnapshot | null;
    locked: boolean | null;
}
/**
 * The formatting a writer gives one covered (non-master) member of a merge. Both writers use it,
 * so a merged block looks the same whichever engine wrote it.
 *
 * - A covered cell with no formatting of its own takes the master's whole formatting, which is what
 *   ExcelJS's `mergeCells` always did: a merged header's border and fill reach every edge.
 * - A covered cell with formatting of its own keeps it - its lock above all, or an unlocked covered
 *   cell imports read-only once unmerged - and takes the master's fill and border on top of its
 *   own. Those are the two properties a covered cell shows: LibreOffice draws a block's right and
 *   bottom edges from its covered cells, so a covered cell in a `numeric` column (which always
 *   carries a number format and an alignment) dropped the master's box border. The border is merged
 *   side by side, the master's side winning: a border drawn around the whole block puts its right
 *   edge on the covered cell itself, which the master does not carry.
 *
 * @param {CellSnapshot|null} master The merge's master cell.
 * @param {CellSnapshot|null} covered The covered cell, `null` or `undefined` when the snapshot holds none.
 * @returns {CellFormatting}
 */
export declare function coveredCellFormatting(master: CellSnapshot | null | undefined, covered: CellSnapshot | null | undefined): CellFormatting;
