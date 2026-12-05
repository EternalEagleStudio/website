import { type DroppedFeatures } from './capabilities';
/**
 * The most characters (UTF-16 code units) Excel stores in one cell. A longer string reaches the
 * file through either writer, and Excel then truncates it on open or offers to repair the file.
 */
export declare const MAX_CELL_TEXT_LENGTH = 32767;
/**
 * The most cells the ExcelJS writer lets the defined names of one workbook cover together. ExcelJS
 * stores a name as one object per covered cell and walks them all again when it writes, so a
 * whole-sheet name (`Sheet1!$A$1:$XFD$1048576`, 17 billion cells) never returns. 100 000 cells is
 * about 100 columns of 1 000 rows – far above what a named range covers in practice – and costs
 * a few tens of MB at most. A name past the budget is left out and reported as unsupported.
 */
export declare const MAX_EXCELJS_DEFINED_NAME_CELLS = 100000;
/**
 * Cuts a cell string down to `MAX_CELL_TEXT_LENGTH` and records the cut. The cut never splits a
 * surrogate pair: an astral character straddling the limit is dropped whole, so no lone surrogate
 * (which `TextEncoder` turns into U+FFFD) reaches the file.
 *
 * @param {string} text The cell string.
 * @param {DroppedFeatures} dropped The write's dropped-feature report.
 * @returns {string}
 */
export declare function clampCellText(text: string, dropped: DroppedFeatures): string;
/**
 * Clamps a column width, in Excel column-width units, to `MAX_COLUMN_WIDTH_UNITS` and records the
 * clamp. Both readers bound a width the same way (the native one discards a wider value), so an
 * unclamped 1820+ px column used to come back at the default width rather than at the widest one.
 *
 * @param {number} width The width in Excel column-width units.
 * @param {DroppedFeatures} dropped The write's dropped-feature report.
 * @returns {number}
 */
export declare function clampColumnWidth(width: number, dropped: DroppedFeatures): number;
/**
 * Clamps a row height, in points, to `MAX_ROW_HEIGHT_POINTS` (Excel's own maximum) and records the
 * clamp, for the same reason as `clampColumnWidth`.
 *
 * @param {number} height The height in points.
 * @param {DroppedFeatures} dropped The write's dropped-feature report.
 * @returns {number}
 */
export declare function clampRowHeight(height: number, dropped: DroppedFeatures): number;
